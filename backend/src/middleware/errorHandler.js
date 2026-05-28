function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-unused-vars
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  // Basic error shape for the frontend to consume.
  res.status(statusCode).json({
    success: false,
    error: message,
  });
}

module.exports = { errorHandler };

