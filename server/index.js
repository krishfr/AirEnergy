require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const pool = require('./db/pool');
const routes = require('./routes/index');
const { startSimulator } = require('./services/simulator');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.set('io', io);
app.use('/api', routes);
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'AirEnergy API' }));

io.on('connection', (socket) => {
  console.log(`[Socket] Connected: ${socket.id}`);
  socket.on('disconnect', () => console.log(`[Socket] Disconnected: ${socket.id}`));
});

async function init() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'db/schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('[DB] Schema ready');
  } catch (e) { console.error('[DB] Init error:', e.message); }
}

const PORT = process.env.PORT || 5002;
server.listen(PORT, async () => {
  console.log(`\n⚡ AirEnergy API on port ${PORT}`);
  await init();
  startSimulator(io);
});
