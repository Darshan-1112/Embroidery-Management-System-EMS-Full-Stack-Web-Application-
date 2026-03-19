import dotenv from 'dotenv';
dotenv.config();

import app from './src/app.js';

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`✅ EMS API running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use.`);
    console.error(`   Run this to fix it:  npx kill-port ${PORT}`);
    console.error(`   Or change PORT in backend/.env`);
    process.exit(1);
  } else {
    throw err;
  }
});
