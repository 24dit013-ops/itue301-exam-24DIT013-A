require('dotenv').config();
const mongoose = require('mongoose');
const { Appointment } = require('./models');

(async () => {
  // Disable autoIndex during migration so we can backfill and validate before creating the unique index
  await mongoose.connect(process.env.MONGO_URI, { autoIndex: false });
  console.log('Connected to MongoDB for appointment migration...');

  const total = await Appointment.countDocuments();
  console.log(`Existing appointment documents: ${total}`);

  // 1. Backfill active=false for cancelled appointments, active=true for all others
  const cancelledRes = await Appointment.updateMany(
    { status: 'cancelled', active: { $ne: false } },
    { $set: { active: false } }
  );
  const activeRes = await Appointment.updateMany(
    { status: { $ne: 'cancelled' }, active: { $ne: true } },
    { $set: { active: true } }
  );
  console.log(`Backfilled active=false on ${cancelledRes.modifiedCount} cancelled appointments.`);
  console.log(`Backfilled active=true on ${activeRes.modifiedCount} non-cancelled appointments.`);

  // 2. Detect any existing duplicate active slots before building the unique index
  const duplicates = await Appointment.aggregate([
    { $match: { active: true } },
    {
      $group: {
        _id: { doctorId: '$doctorId', date: '$date', timeSlot: '$timeSlot' },
        count: { $sum: 1 },
        appointmentNos: { $push: '$appointmentNo' }
      }
    },
    { $match: { count: { $gt: 1 } } }
  ]);

  if (duplicates.length > 0) {
    console.error('Migration aborted: duplicate active slots detected. Resolve these manually without data loss:');
    duplicates.forEach(d => {
      console.error(` - Doctor ${d._id.doctorId}, Date ${d._id.date?.toISOString().slice(0, 10)}, Slot ${d._id.timeSlot}: ${d.appointmentNos.join(', ')}`);
    });
    await mongoose.disconnect();
    process.exit(1);
  }

  // 3. Safely drop old non-unique index if it exists
  const indexes = await Appointment.collection.indexes();
  const slotIdx = indexes.find(idx => idx.name === 'doctorId_1_date_1_timeSlot_1');
  if (slotIdx && (!slotIdx.unique || !slotIdx.partialFilterExpression)) {
    console.log('Dropping old non-unique index doctorId_1_date_1_timeSlot_1...');
    await Appointment.collection.dropIndex('doctorId_1_date_1_timeSlot_1');
  }

  // 4. Create the unique partial compound index
  await Appointment.collection.createIndex(
    { doctorId: 1, date: 1, timeSlot: 1 },
    { unique: true, partialFilterExpression: { active: true } }
  );
  console.log('Unique partial index { doctorId: 1, date: 1, timeSlot: 1 } (active: true) verified.');

  await mongoose.disconnect();
  console.log('Migration completed successfully.');
})();
