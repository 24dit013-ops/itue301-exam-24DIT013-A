const router = require('express').Router();
const NodeCache = require('node-cache');
const { Doctor } = require('../models');
const authGuard = require('../middleware/authGuard'), authorize = require('../middleware/authorize');
const cache = new NodeCache({ stdTTL: 60 }), KEY = 'doctors:all';

router.get('/', async (req, res) => {
  let doctors = cache.get(KEY);
  res.set('X-Cache', doctors ? 'HIT' : 'MISS');
  if (!doctors) { doctors = await Doctor.find().select('-userId').lean(); cache.set(KEY, doctors); }
  res.json({ success: true, doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const doctorProfile = await Doctor.findOne({ userId: req.user.id });
  if (!doctorProfile) {
    return res.status(403).json({ success: false, message: 'Doctor account is not linked to a doctor profile' });
  }
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
  if (String(doctor._id) !== String(doctorProfile._id)) {
    return res.status(403).json({ success: false, message: 'You can update only your own availability' });
  }
  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del(KEY);
  res.json({ success: true, doctor });
});
module.exports = router;
