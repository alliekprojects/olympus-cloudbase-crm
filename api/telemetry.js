// GET /api/telemetry?count=50
// Proxies Mockaroo so the API key stays server-side (Vercel env var).
module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!process.env.MOCKAROO_API_KEY) {
    return res.status(500).json({ error: 'MOCKAROO_API_KEY is not set' });
  }

  const count = Math.min(Math.max(parseInt(req.query.count, 10) || 50, 1), 1000);
  const url =
    'https://api.mockaroo.com/api/generate.json' +
    `?key=${encodeURIComponent(process.env.MOCKAROO_API_KEY)}` +
    `&schema=mythic_telemetry&count=${count}`;

  try {
    const upstream = await fetch(url);
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: 'Mockaroo request failed' });
    }
    const data = await upstream.json();
    // Cache at the edge so repeat visits don't burn Mockaroo's daily limit
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
};
