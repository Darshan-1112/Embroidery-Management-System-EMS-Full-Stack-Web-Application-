import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import jwtConfig from '../config/jwt.js';

/**
 * AuthService — mirrors AuthService.cs
 * Handles login, JWT generation, password hashing/verification.
 */
const authService = {
  /**
   * Validates credentials and returns a LoginResponse or null.
   * Mirrors: LoginAsync(email, password)
   */
  async login(email, password) {
    const [rows] = await pool.query(
      "SELECT * FROM employees WHERE email = ? AND status = 'active' LIMIT 1",
      [email]
    );
    const employee = rows[0];

    if (!employee) return null;

    const valid = await bcrypt.compare(password, employee.password_hash);
    if (!valid) return null;

    const token = authService.generateJwtToken(employee);

    return {
      token,
      employeeId: employee.id,
      name: employee.name,
      email: employee.email,
      role: employee.role,
      shift: employee.shift,
    };
  },

  /**
   * Generates a signed JWT token for the given employee.
   * Mirrors: GenerateJwtToken(Employee employee)
   */
  generateJwtToken(employee) {
    return jwt.sign(
      {
        sub: String(employee.id),
        email: employee.email,
        name: employee.name,
        role: employee.role,
      },
      jwtConfig.secret,
      {
        expiresIn: jwtConfig.expiryMinutes * 60,
        issuer: jwtConfig.issuer,
        audience: jwtConfig.audience,
      }
    );
  },

  /**
   * Hashes a plain-text password using bcrypt.
   * Mirrors: HashPassword(string password)
   */
  async hashPassword(password) {
    return bcrypt.hash(password, 11);
  },

  /**
   * Verifies a plain-text password against a bcrypt hash.
   * Mirrors: VerifyPassword(string password, string hash)
   */
  async verifyPassword(password, hash) {
    return bcrypt.compare(password, hash);
  },
};

export default authService;
