import dotenv from 'dotenv';
dotenv.config();

const jwtConfig = {
  secret: process.env.JWT_SECRET || 'YourSuperSecretKey_AtLeast32Chars_EMS2025!',
  issuer: process.env.JWT_ISSUER || 'EMS.API',
  audience: process.env.JWT_AUDIENCE || 'EMS.Client',
  expiryMinutes: parseInt(process.env.JWT_EXPIRY_MINUTES) || 480,
};

export default jwtConfig;
