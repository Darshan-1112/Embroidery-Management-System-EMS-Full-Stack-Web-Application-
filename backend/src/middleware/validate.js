/**
 * Simple request body validation middleware factory.
 * Usage: validate(['email', 'password'])
 */
const validate = (requiredFields) => (req, res, next) => {
  const missing = requiredFields.filter((f) => !req.body[f]);
  if (missing.length > 0) {
    return res.status(400).json({
      message: `Missing required fields: ${missing.join(', ')}`,
    });
  }
  next();
};

export default validate;
