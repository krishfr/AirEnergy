const pool = require('../db/pool');

let interval = null;

async function simulate(io) {
  try {
    const devices = await pool.query('SELECT * FROM devices WHERE is_on = true');
    for (const d of devices.rows) {
      const hours = 10 / 3600;
      const kwh = parseFloat((d.wattage / 1000 * hours * (0.8 + Math.random() * 0.4)).toFixed(6));
      await pool.query(
        'INSERT INTO energy_readings (device_id,flat_id,kwh) VALUES ($1,$2,$3)',
        [d.id, d.flat_id, kwh]
      );
    }

    // Peak hour alert (6PM-10PM)
    const hour = new Date().getHours();
    if (hour >= 18 && hour <= 22) {
      const highFlats = await pool.query(`
        SELECT flat_id, SUM(kwh) as total FROM energy_readings
        WHERE recorded_at > NOW() - INTERVAL '1 hour'
        GROUP BY flat_id HAVING SUM(kwh) > 0.5
      `);
      for (const f of highFlats.rows) {
        await pool.query(
          `INSERT INTO alerts (flat_id,society_id,type,message,severity)
           SELECT $1, f.society_id, 'PEAK_HOUR', 'High usage during peak hours', 'warning'
           FROM flats f WHERE f.id=$1`,
          [f.flat_id]
        );
        if (io) io.emit('alert:new', { flat_id: f.flat_id, type: 'PEAK_HOUR' });
      }
    }

    if (io) io.emit('energy:tick', { timestamp: new Date() });
  } catch (e) {
    console.error('[Simulator] Error:', e.message);
  }
}

function startSimulator(io) {
  console.log('[Simulator] Energy simulation started');
  simulate(io);
  interval = setInterval(() => simulate(io), 10000);
}

function stopSimulator() {
  if (interval) clearInterval(interval);
}

module.exports = { startSimulator, stopSimulator };
