const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  console.error(err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // MySQL error handling
  if (err.errno) {
    let message = 'Database error occurred';
    
    switch (err.errno) {
      case 1062: // ER_DUP_ENTRY
        message = 'Duplicate entry found';
        error.statusCode = 400;
        break;
      case 1452: // ER_NO_REFERENCED_ROW_2
        message = 'Referenced record does not exist';
        error.statusCode = 400;
        break;
      case 1451: // ER_ROW_IS_REFERENCED_2
        message = 'Record is referenced by another table and cannot be deleted';
        error.statusCode = 400;
        break;
      default:
        message = err.sqlMessage || 'Database error occurred';
        error.statusCode = 500;
    }
    
    error.message = message;
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;