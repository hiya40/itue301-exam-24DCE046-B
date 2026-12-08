const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', (payload) => {
  console.log(`[REMINDER] start ${new Date().toISOString()} ${payload.appointmentNo}`);
  setTimeout(() => {
    try {
      console.log(`[REMINDER] done ${new Date().toISOString()} ${payload.appointmentNo}`);
    } catch (err) {
      console.error('[REMINDER] error', err);
    }
  }, 2000);
});
