const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

if (!name || !email || !password || !phone) {
  return res.status(400).json({
    success: false,
    message: 'All fields are required'
  });
}

const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, phone, role: 'patient' });
    res.status(201).json({ success:true, data:{ id:user._id, name:user.name, email:user.email, role:user.role } });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success:false, message:'Email and password are required' });
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success:false, message:'Invalid email or password' });
    }
    const token = jwt.sign({ id:user._id.toString(), role:user.role }, process.env.JWT_SECRET, { expiresIn:'1h' });
    res.json({ success:true, data:{ token, user:{ id:user._id, name:user.name, email:user.email, role:user.role } } });
  } catch (err) { next(err); }
};
