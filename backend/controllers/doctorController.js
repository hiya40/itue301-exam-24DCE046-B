const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const cache = new NodeCache({ stdTTL:60, checkperiod:120 });
const cacheKey = 'doctors:all';

exports.listDoctors = async (req, res, next) => {
  try {
    const cached = cache.get(cacheKey);
    if (cached) { res.set('X-Cache','HIT'); return res.json({ success:true, data:cached }); }
    const doctors = await Doctor.find();
    cache.set(cacheKey, doctors);
    res.set('X-Cache','MISS');
    res.json({ success:true, data:doctors });
  } catch (err) { next(err); }
};

exports.toggleAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success:false, message:'Doctor not found' });
    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del(cacheKey);
    res.json({ success:true, data:doctor });
  } catch (err) { next(err); }
};
