const errorHandler = (err, req, res, next) => {
  console.error("Unhandled Error:", err);

  // Check for database constraint errors
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ 
      error: 'Duplicate entry error. A record with this unique registration or license number already exists.' 
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
    return res.status(400).json({ 
      error: 'Invalid reference. The selected vehicle or driver does not exist.' 
    });
  }

  const statusCode = err.status || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({ error: message });
};

module.exports = errorHandler;
