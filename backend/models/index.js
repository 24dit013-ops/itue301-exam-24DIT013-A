const { Schema, model } = require('mongoose');
const opts = { timestamps: true };
const SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];
const TYPES = ['in-person','video'];
const STATUSES = ['booked','checked-in','in-consultation','completed','cancelled'];
const ref = name => ({ type: Schema.Types.ObjectId, ref: name, required: true });

const user = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  phone: { type: String, match: [/^\d{10}$/, 'Phone must be 10 digits'] },
  role: { type: String, enum: ['patient','doctor','admin'], default: 'patient' }
}, opts);
const doctor = new Schema({
  name: { type: String, required: true },
  specialization: { type: String, required: true },
  consultationFee: { type: Number, required: true, min: 100, max: 5000 },
  isAvailable: { type: Boolean, default: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true, select: false }
}, opts);
const appt = new Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: ref('User'),
  doctorId: ref('Doctor'),
  date: { type: Date, required: true },
  timeSlot: { type: String, enum: SLOTS, required: true },
  visitType: { type: String, enum: TYPES, default: 'in-person' },
  fee: { type: Number, min: 0 },
  status: { type: String, enum: STATUSES, default: 'booked' },
  active: { type: Boolean, default: true }
}, opts);
// Unique partial index prevents simultaneous double-booking for active (non-cancelled) slots
appt.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  { unique: true, partialFilterExpression: { active: true } }
);
appt.index({ patientId: 1, date: -1 });

module.exports = { User: model('User', user), Doctor: model('Doctor', doctor),
  Appointment: model('Appointment', appt), SLOTS, TYPES, STATUSES };
