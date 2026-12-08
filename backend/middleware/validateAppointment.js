const mongoose = require('mongoose');

const allowedSlots = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30'
];

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctorId'
    });
  }

  const parsedDate = new Date(date);

  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid date'
    });
  }

  const today = new Date();
  const todayUtc = new Date(Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  ));

  if (parsedDate < todayUtc) {
    return res.status(400).json({
      success: false,
      message: 'Date cannot be in the past'
    });
  }

  if (!allowedSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid timeSlot'
    });
  }

  if (visitType !== undefined &&
      !['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid visitType'
    });
  }

  next();
};