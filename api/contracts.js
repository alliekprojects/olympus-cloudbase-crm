'use strict';
const { loadContract } = require('../lib/contracts');

// GET /api/contracts?account_id=...&company=...[&start=&end=&seats=&tier=]
// start/end/seats/tier are optional CRM values used only where the contract file still has template stubs.
module.exports = async (req, res) => {
  const q = req.query || {};
  if (!q.account_id && !q.company) return res.status(400).json({ error: 'account_id or company is required' });
  try {
    const c = await loadContract({
      id: q.account_id, name: q.company,
      fallback: { id: q.account_id, name: q.company, tier: q.tier, start: q.start, end: q.end, seats: q.seats ? Number(q.seats) : undefined }
    });
    res.setHeader('Cache-Control', 'private, max-age=60');
    res.status(200).json(c);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};
