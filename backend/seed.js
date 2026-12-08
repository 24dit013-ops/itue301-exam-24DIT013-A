require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { User, Doctor } = require('./models');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // Upsert demo doctor user without disturbing existing users
  const demoDoctor = await User.findOneAndUpdate(
    { email: 'doctor@medislot.test' },
    {
      $set: {
        name: 'Demo Doctor',
        password: await bcrypt.hash('doctor123', 10),
        role: 'doctor'
      }
    },
    { upsert: true, new: true }
  );

  // Safe upserts for doctors: preserves existing records and appointments
  const doctors = [
    {
      name: 'Dr. Asha Mehta',
      specialization: 'General Medicine',
      consultationFee: 500,
      isAvailable: true,
      userId: demoDoctor._id
    },
    {
      name: 'Dr. Ravi Shah',
      specialization: 'Cardiology',
      consultationFee: 900,
      isAvailable: true
    },
    {
      name: 'Dr. Neel Joshi',
      specialization: 'Dermatology',
      consultationFee: 700,
      isAvailable: false
    }
  ];

  for (const doc of doctors) {
    const { isAvailable, userId, ...baseFields } = doc;
    const update = {
      $set: { ...baseFields, ...(userId ? { userId } : {}) },
      $setOnInsert: { isAvailable }
    };
    await Doctor.updateOne({ name: doc.name }, update, { upsert: true });
  }

  console.log('Seeded safely (demo doctor linked to Dr. Asha Mehta)');
  await mongoose.disconnect();
})();
