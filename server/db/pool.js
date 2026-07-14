const { Pool } = require('pg');
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'airenergy',
  user: process.env.DB_USER || 'airenergy_user',
  password: process.env.DB_PASSWORD || 'airenergy_pass',
});
pool.on('connect', () => console.log('[DB] PostgreSQL connected'));
module.exports = pool;
