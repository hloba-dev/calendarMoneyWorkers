const express = require('express');
const WorkDay = require('../models/WorkDay');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();
router.use(requireAuth);

const WORKERS = ['sergey', 'nikita', 'anton'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function pad(n) {
  return String(n).padStart(2, '0');
}

router.get('/month', async (req, res) => {
  const year = parseInt(req.query.year, 10);
  const month = parseInt(req.query.month, 10);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return res.status(400).json({ error: 'invalid_year_or_month' });
  }
  const from = `${year}-${pad(month)}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const to = `${year}-${pad(month)}-${pad(lastDay)}`;

  const days = await WorkDay.find({ date: { $gte: from, $lte: to } }).lean();
  const byDate = {};
  for (const d of days) {
    byDate[d.date] = { sergey: !!d.sergey, nikita: !!d.nikita, anton: !!d.anton };
  }
  res.json({ year, month, days: byDate });
});

router.post('/toggle', async (req, res) => {
  const { date, worker, value } = req.body || {};
  if (!DATE_RE.test(date)) return res.status(400).json({ error: 'invalid_date' });
  if (!WORKERS.includes(worker)) return res.status(400).json({ error: 'invalid_worker' });
  const newValue = !!value;

  const updated = await WorkDay.findOneAndUpdate(
    { date },
    { $set: { [worker]: newValue } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();

  res.json({
    date: updated.date,
    sergey: !!updated.sergey,
    nikita: !!updated.nikita,
    anton: !!updated.anton,
  });
});

module.exports = router;
