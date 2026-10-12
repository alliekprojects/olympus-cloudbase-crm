'use strict';
const crypto = require('crypto');
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
const { StreamableHTTPServerTransport } = require('@modelcontextprotocol/sdk/server/streamableHttp.js');
const { z } = require('zod');
const { loadContract, loadAll, getField, searchContracts } = require('../lib/contracts');

const text = obj => ({ content: [{ type: 'text', text: typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2) }] });
const fail = err => ({ isError: true, content: [{ type: 'text', text: err.message }] });
const guard = fn => async args => { try { return await fn(args); } catch (e) { return fail(e); } };

function buildServer() {
  const server = new McpServer({ name: 'olympus-contracts', version: '1.0.0' });

  server.registerTool('list_contracts', {
    description: 'List every customer contract with tier, term dates, seats, cadence and annual value.'
  }, guard(async () => text((await loadAll()).map(c => ({
    account_id: c.account_id, company_name: c.company_name, tier: c.fields.account_tier,
    start: c.fields.contract_start_date, end: c.fields.contract_end_date, seats: c.fields.allocated_seats,
    payment_cadence: c.fields.payment_cadence, annual_contract_value: c.fields.annual_contract_value,
    missing_fields: c.missing
  })))));

  server.registerTool('get_contract', {
    description: 'Get one customer\'s full contract with every {{property}} filled in. Unknown values show as [MISSING: name].',
    inputSchema: { account: z.string().describe('Account ID or company name') }
  }, guard(async ({ account }) => {
    const c = await loadContract({ account });
    const note = c.missing.length ? `\n\n---\nUnfilled fields: ${c.missing.join(', ')}` : '';
    return text(`# ${c.company_name || c.account_id}\n\n${c.markdown}${note}`);
  }));

  server.registerTool('get_contract_field', {
    description: 'Look up one contract term for a customer, e.g. renewal/end date, seats, payment cadence, SLA hours, jurisdiction, signatory, annual contract value.',
    inputSchema: { account: z.string().describe('Account ID or company name'), field: z.string().describe('Property name, e.g. contract_end_date or "sla hours"') }
  }, guard(async ({ account, field }) => {
    const c = await loadContract({ account });
    const r = getField(c, field);
    if (!r.found && r.ambiguous) return fail(new Error(`"${field}" matches several fields: ${r.ambiguous.join(', ')}. Ask again with one of these.`));
    if (!r.found) return fail(new Error(`No field matching "${field}". Available: ${r.available.join(', ')}`));
    return text({ company_name: c.company_name, field: r.key, value: r.display, filled_in: !r.unfilled });
  }));

  server.registerTool('search_contracts', {
    description: 'Search the filled-in text of all contracts (clauses and terms) and return matching sections.',
    inputSchema: { query: z.string().describe('Words that must all appear, e.g. "liability cap"'), limit: z.number().int().min(1).max(25).optional() }
  }, guard(async ({ query, limit }) => text(await searchContracts(query, limit || 10))));

  return server;
}

function authorized(req) {
  const expected = process.env.MCP_AUTH_TOKEN;
  if (!expected) return false;
  const got = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const a = Buffer.from(got), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Stateless streamable-HTTP MCP endpoint: POST /api/mcp
module.exports = async (req, res) => {
  if (!process.env.MCP_AUTH_TOKEN) return res.status(500).json({ error: 'MCP_AUTH_TOKEN is not set on the server.' });
  if (!authorized(req)) return res.status(401).json({ error: 'Unauthorized' });
  if (req.method !== 'POST') return res.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed.' }, id: null });

  const server = buildServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on('close', () => { transport.close(); server.close(); });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal server error' }, id: null });
  }
};
