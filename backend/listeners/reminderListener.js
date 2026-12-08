const events = require('../events/appointmentEvents');
events.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} ${appointmentNo}`);
    await new Promise(r => setTimeout(r, 2000));
    console.log(`[REMINDER] done ${new Date().toISOString()} SMS: ${doctorName}, ${date} ${timeSlot}`);
  } catch (e) {
    console.error('[REMINDER] error', e.message);
  }
});
