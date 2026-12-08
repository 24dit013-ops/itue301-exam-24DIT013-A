exports.notFound = (req, res) => res.status(404).json({ success: false, message: 'Route not found' });
exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500, message = status < 500 ? 'Bad request' : 'Server error', errors;
  if (err.name === 'ValidationError') {
    status = 400; message = 'Validation failed';
    errors = Object.values(err.errors).map(e => e.message);
  } else if (err.code === 11000) {
    status = 409;
    const keys = Object.keys(err.keyValue || {});
    if (keys.includes('doctorId') && keys.includes('timeSlot')) {
      message = 'This slot is already booked';
    } else {
      message = `${keys[0] || 'Value'} already exists`;
    }
  } else if (err.name === 'CastError') {
    status = 400; message = `Invalid ${err.path}`;
  }
  if (status === 500) console.error(err.message);
  res.status(status).json({ success: false, message, errors });
};
