module.exports = function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(err.errors).map(e => e.message)
    });
  }

  if (err.code === 11000) {
    let message = 'Duplicate value';

    if (err.keyPattern?.email) {
      message = 'Email already registered';
    }

    if (err.keyPattern?.doctorId) {
      message = 'This slot is already booked';
    }

    return res.status(409).json({
      success: false,
      message
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ObjectId'
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON body'
    });
  }

  console.error(err);

  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
};