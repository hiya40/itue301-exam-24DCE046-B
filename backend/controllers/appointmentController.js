const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');

const midnightUtc = (value) => {
  const d = new Date(value);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

exports.createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot } = req.body;
    const visitType = req.body.visitType || 'in-person';
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(400).json({ success:false, message:'Doctor does not exist' });
    if (!doctor.isAvailable) return res.status(400).json({ success:false, message:'Doctor is not available' });
    const appointmentDate = midnightUtc(date);
    const clash = await Appointment.findOne({
      doctorId, date:appointmentDate, timeSlot, status:{ $ne:'cancelled' }
    });
    if (clash) return res.status(409).json({ success:false, message:'This slot is already booked' });
    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointment = await Appointment.create({
      appointmentNo:`MS${Date.now()}${Math.floor(100 + Math.random()*900)}`,
      patientId:req.user.id, doctorId, date:appointmentDate, timeSlot, visitType, fee,
      status:'booked'
    });
    await appointment.populate('doctorId', 'name specialization');
    appointmentEvents.emit('appointment-booked', {
      appointmentNo:appointment.appointmentNo, doctorName:doctor.name, date:appointmentDate, timeSlot
    });
    res.status(201).json({ success:true, data:appointment });
  } catch (err) { next(err); }
};

exports.myAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId:req.user.id })
      .populate('doctorId','name specialization').sort({ date:-1 });
    res.json({ success:true, data:appointments });
  } catch (err) { next(err); }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success:false, message:'Appointment not found' });
    if (appointment.patientId.toString() !== req.user.id) return res.status(403).json({ success:false, message:'You cannot cancel another patient\'s appointment' });
    if (appointment.status !== 'booked') return res.status(400).json({ success:false, message:'Only booked appointments can be cancelled' });
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId','name specialization');
    res.json({ success:true, data:appointment });
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success:false, message:'Appointment not found' });
    const order = ['booked','checked-in','in-consultation','completed'];
    const current = order.indexOf(appointment.status);
    const nextIndex = current + 1;
    if (current === -1 || current === order.length - 1 || req.body.status !== order[nextIndex]) {
      return res.status(400).json({ success:false, message:'Status must move forward one step in sequence' });
    }
    appointment.status = req.body.status;
    await appointment.save();
    res.json({ success:true, data:appointment });
  } catch (err) { next(err); }
};
