'use strict';
/*
 * Contract layer: fetches per-company .md contracts from a private GitHub repo,
 * fills every {{placeholder}} from the file's own front-matter (falling back to
 * CRM telemetry when a value is still a template stub), and exposes lookups.
 *
 * Env vars:
 *   GITHUB_TOKEN          fine-grained token, read-only "Contents" on the repo
 *   GITHUB_REPO           "owner/repo"
 *   GITHUB_CONTRACTS_PATH folder inside the repo (default "contracts")
 *   GITHUB_BRANCH         optional, defaults to the repo's default branch
 */

const API = 'https://api.github.com';
const TTL_MS = 5 * 60 * 1000;
const cache = new Map();

const MONEY_KEYS = new Set(['base_seat_price_per_year', 'custom_engineering_fee', 'annual_contract_value']);

function httpError(status, message) { const e = new Error(message); e.status = status; return e; }

async function cached(key, loader) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const value = await loader();
  cache.set(key, { at: Date.now(), value });
  return value;
}

function config() {
  const { GITHUB_REPO: repo, GITHUB_TOKEN: token } = process.env;
  if (!repo || !token) throw httpError(500, 'GITHUB_REPO and GITHUB_TOKEN must be set on the server.');
  return {
    repo, token,
    dir: (process.env.GITHUB_CONTRACTS_PATH || 'contracts').replace(/^\/+|\/+$/g, ''),
    ref: process.env.GITHUB_BRANCH || ''
  };
}

async function ghContents(path, raw) {
  const { repo, token, ref } = config();
  const url = `${API}/repos/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}${ref ? `?ref=${encodeURIComponent(ref)}` : ''}`;
  const res = await fetch(url, { headers: {
    Authorization: `Bearer ${token}`,
    Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'olympus-cloudbase-crm'
  }});
  if (res.status === 404) throw httpError(404, `Not found in GitHub repo: ${path}`);
  if (!res.ok) throw httpError(502, `GitHub returned ${res.status} for ${path}`);
  return raw ? res.text() : res.json();
}

/* ---------- Parsing ---------- */
function coerce(v) {
  if (/^(["']).*\1$/.test(v)) return v.slice(1, -1);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

function parseContract(text) {
  const m = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { fm: {}, body: text };
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*?)\s*$/);
    if (kv) fm[kv[1]] = coerce(kv[2]);
  }
  return { fm, body: m[2] };
}

// Template stubs such as SUBSCRIPTION_ID_HERE or YYYY-MM-DD count as not filled in
const isUnfilled = v => v == null || v === '' || (typeof v === 'string' && (/_HERE$/.test(v) || v === 'YYYY-MM-DD'));

function display(key, value) {
  if (MONEY_KEYS.has(key) && typeof value === 'number') return `$${value.toLocaleString('en-US')}`;
  return String(value);
}

/* ---------- Building a filled contract ---------- */
function buildContract(text, path, fallback = {}) {
  const { fm, body } = parseContract(text);
  const fields = { ...fm };
  const fromTelemetry = [], derived = [];

  const fill = (key, val) => {
    if (isUnfilled(fields[key]) && !isUnfilled(val)) { fields[key] = val; fromTelemetry.push(key); }
  };
  fill('account_id', fallback.id);
  fill('company_name', fallback.name);
  fill('account_tier', fallback.tier);
  fill('contract_start_date', fallback.start);
  fill('contract_end_date', fallback.end);
  fill('allocated_seats', fallback.seats);

  // Annual contract value: recurring subscription only (seats x price, less the upfront
  // discount when billed Annual). The one-time engineering fee is not included.
  if (!(Number(fields.annual_contract_value) > 0)) {
    const seats = Number(fields.allocated_seats), price = Number(fields.base_seat_price_per_year);
    const disc = String(fields.payment_cadence).toLowerCase() === 'annual' ? Number(fields.upfront_discount_percentage) || 0 : 0;
    if (seats > 0 && price > 0) { fields.annual_contract_value = Math.round(seats * price * (1 - disc / 100)); derived.push('annual_contract_value'); }
  }

  const missing = new Set(Object.keys(fields).filter(k => isUnfilled(fields[k])));
  const markdown = body.replace(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g, (_, key) => {
    if (!(key in fields) || isUnfilled(fields[key])) { missing.add(key); return `**[MISSING: ${key}]**`; }
    return display(key, fields[key]);
  });

  return {
    path,
    account_id: isUnfilled(fields.account_id) ? null : String(fields.account_id),
    company_name: isUnfilled(fields.company_name) ? null : String(fields.company_name),
    fields, markdown: markdown.trim(),
    missing: [...missing], derived, from_telemetry: fromTelemetry
  };
}

/* ---------- GitHub lookups ---------- */
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const listFiles = () => cached('list', async () => {
  const items = await ghContents(config().dir, false);
  return items.filter(i => i.type === 'file' && /\.md$/i.test(i.name) && !/master[\s_-]*tos|template/i.test(i.name))
    .map(i => ({ name: i.name, path: i.path }));
});

const readFile = path => cached(`file:${path}`, () => ghContents(path, true));

async function resolveFile({ account, id, name }) {
  const files = await listFiles();
  const keys = [account, id, name].filter(Boolean).map(slug).filter(Boolean);
  for (const f of files) {
    const base = slug(f.name.replace(/\.md$/i, ''));
    if (keys.some(k => base === k || base.includes(k) || (base.length >= 4 && k.includes(base)))) return f;
  }
  // Filenames didn't match: look inside the files for the account id / company name
  for (const f of files) {
    const { fm } = parseContract(await readFile(f.path));
    const have = [fm.account_id, fm.company_name].filter(v => !isUnfilled(v)).map(slug);
    if (keys.some(k => have.some(h => h === k || h.includes(k) || (k.length >= 4 && k.includes(h))))) return f;
  }
  throw httpError(404, `No contract file found for "${account || id || name}".`);
}

async function loadContract(ref) {
  const file = await resolveFile(ref);
  return buildContract(await readFile(file.path), file.path, ref.fallback);
}

async function loadAll() {
  const files = await listFiles();
  const all = await Promise.all(files.map(async f => buildContract(await readFile(f.path), f.path)));
  return all.filter(c => c.account_id || c.company_name);   // skips untouched template stubs
}

/* ---------- Field lookup and search ---------- */
function getField(contract, field) {
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const want = norm(field), keys = Object.keys(contract.fields);
  const ALIASES = { renewal: 'contract_end_date', renewal_date: 'contract_end_date', expiry: 'contract_end_date', expiry_date: 'contract_end_date',
    expiration: 'contract_end_date', expires: 'contract_end_date', start: 'contract_start_date', start_date: 'contract_start_date',
    acv: 'annual_contract_value', value: 'annual_contract_value', contract_value: 'annual_contract_value',
    seats: 'allocated_seats', sla: 'custom_sla_response_hours', tier: 'account_tier', discount: 'upfront_discount_percentage' };
  const words = want.split('_').filter(Boolean);
  let key = keys.find(k => k === want) || (ALIASES[want] && keys.find(k => k === ALIASES[want]));
  if (!key) {
    const subs = keys.filter(k => k.includes(want) || want.includes(k));
    if (subs.length > 1) return { found: false, ambiguous: subs, available: keys };
    key = subs[0];
  }
  if (!key && words.length) {
    const hits = keys.filter(k => words.every(w => k.includes(w)));
    if (hits.length > 1) return { found: false, ambiguous: hits, available: keys };
    key = hits[0];
  }
  if (!key) return { found: false, available: keys };
  return { found: true, key, value: contract.fields[key], display: display(key, contract.fields[key]), unfilled: isUnfilled(contract.fields[key]) };
}

async function searchContracts(query, limit = 10) {
  const terms = String(query).toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const out = [];
  for (const c of await loadAll()) {
    const terms_block = '## Contract terms\n' + Object.entries(c.fields).map(([k, v]) => `${k}: ${display(k, v)}`).join('\n');
    for (const part of [terms_block, ...c.markdown.split(/\n(?=#{1,3} )/)]) {
      if (terms.every(t => part.toLowerCase().includes(t))) {
        out.push({ account_id: c.account_id, company_name: c.company_name,
          section: part.split('\n')[0].replace(/^#+\s*/, ''), excerpt: part.trim().slice(0, 600) });
        if (out.length >= limit) return out;
      }
    }
  }
  return out;
}

module.exports = { parseContract, buildContract, loadContract, loadAll, getField, searchContracts, isUnfilled };
