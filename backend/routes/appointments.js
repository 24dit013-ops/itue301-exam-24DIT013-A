const router = require('express').Router();
const { Appointment, Doctor, STATUSES } = require('../models');
const authGuard = require('../middleware/authGuard'), authorize = require('../middleware/authorize');
const validate = require('../middleware/validateAppointment');
const events = require('../events/appointmentEvents');
const bad = (res, code, message) => res.status(code).json({ success: false, message });
const FLOW = STATUSES.slice(0, 4);

router.post('/', authGuard, authorize('patient'), validate, async (req, res) => {
  const { doctorId, timeSlot, visitType = 'in-person' } = req.body;
  const date = new Date(`${req.body.date}T00:00:00Z`);
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) return bad(res, 400, 'Doctor not found or not available');
  if (await Appointment.findOne({ doctorId, date, timeSlot, active: true }))
    return bad(res, 409, 'This slot is already booked');
  const fee = Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1));
  const appointmentNo = `MS${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
  const appointment = await Appointment.create(
    { appointmentNo, patientId: req.user.id, doctorId, date, timeSlot, visitType, fee, active: true });
  events.emit('appointment-booked', { appointmentNo, doctorName: doctor.name, date: req.body.date, timeSlot });
  res.status(201).json({ success: true, appointment });
});

router.get('/my', authGuard, authorize('patient'), async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 }).populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
});

router.patch('/:id/cancel', authGuard, async (req, res) => {
  const a = await Appointment.findById(req.params.id);
  if (!a) return bad(res, 404, 'Appointment not found');
  if (String(a.patientId) !== req.user.id) return bad(res, 403, 'You can cancel only your own appointment');
  if (a.status !== 'booked') return bad(res, 400, 'Only booked appointments can be cancelled');
  a.status = 'cancelled';
  a.active = false;
  await a.save();
  await a.populate('doctorId', 'name specialization');
  res.json({ success: true, appointment: a });
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user.id });
  if (!doctor) return bad(res, 403, 'Doctor account is not linked to a doctor profile');
  const a = await Appointment.findById(req.params.id);
  if (!a) return bad(res, 404, 'Appointment not found');
  if (String(a.doctorId) !== String(doctor._id)) {
    return bad(res, 403, 'You can update only your own appointments');
  }
  const next = FLOW[FLOW.indexOf(a.status) + 1];
  if (a.status === 'cancelled' || !next || req.body?.status !== next)
    return bad(res, 400, 'Status can only move one step forward');
  a.status = next;
  await a.save();
  res.json({ success: true, appointment: a });
});
module.exports = router;
