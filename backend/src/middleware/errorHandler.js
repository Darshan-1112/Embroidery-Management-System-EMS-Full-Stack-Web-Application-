/**
 * Global error handling middleware.
 * Mirrors ExceptionMiddleware.cs — catches all unhandled errors
 * and returns a consistent JSON error response.
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[ErrorHandler] ${err.message}`);
  if (err.stack) console.error(err.stack);

  res.status(500).json({
    statusCode: 500,
    message: 'Internal Server Error',
    detailed: err.message,
  });
};

export default errorHandler;
