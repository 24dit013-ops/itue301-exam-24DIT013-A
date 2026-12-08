const { isValidObjectId } = require('mongoose');
const { SLOTS, TYPES } = require('../models');
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body || {};
  const day = new Date(`${date}T00:00:00Z`);
  const today = new Date().setUTCHours(0, 0, 0, 0);
  const errors = [];
  if (!doctorId || !isValidObjectId(doctorId)) errors.push('Invalid doctorId');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(day) || !day.toISOString().startsWith(date) || day < today)
    errors.push('Date must be valid (YYYY-MM-DD) and not in the past');
  if (!SLOTS.includes(timeSlot)) errors.push('Invalid time slot');
  if (!TYPES.includes(visitType)) errors.push('Invalid visit type');
  if (errors.length) return res.status(400).json({ success: false, message: errors.join(', ') });
  next();
};
