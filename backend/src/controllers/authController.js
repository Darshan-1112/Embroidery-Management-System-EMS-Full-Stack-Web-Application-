import authService from '../services/authService.js';

/**
 * AuthController — mirrors AuthController.cs
 * Route: /api/auth
 */
const authController = {
  /**
   * POST /api/auth/login
   * Mirrors: Login([FromBody] LoginRequest request)
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const result = await authService.login(email, password);

      if (!result) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      return res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/hash-password
   * Mirrors: HashPassword([FromBody] string password)
   */
  async hashPassword(req, res, next) {
    try {
      const password = typeof req.body === 'string' ? req.body : req.body.password;
      const hash = await authService.hashPassword(password);
      return res.status(200).json({ password, hash });
    } catch (err) {
      next(err);
    }
  },
};

export default authController;
