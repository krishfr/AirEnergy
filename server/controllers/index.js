const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');

// AUTH
const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const r = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = r.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
};

// DASHBOARD
const getDashboardStats = async (req, res) => {
  try {
    const [societies, flats, unpaidBills, alerts, todayEnergy] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM societies'),
      pool.query('SELECT COUNT(*) FROM flats'),
      pool.query("SELECT COUNT(*), COALESCE(SUM(amount_due),0) AS total_due FROM bills WHERE status IN ('unpaid','overdue')"),
      pool.query('SELECT COUNT(*) FROM alerts WHERE resolved=false'),
      pool.query(`SELECT COALESCE(SUM(kwh),0) AS kwh, COALESCE(SUM(kwh*8.5),0) AS cost FROM energy_readings WHERE recorded_at > NOW() - INTERVAL '24 hours'`),
    ]);
    const topFlats = await pool.query(`
      SELECT f.flat_number, f.owner_name, b.name AS building, ROUND(SUM(er.kwh)::numeric,2) AS total_kwh
      FROM energy_readings er JOIN flats f ON er.flat_id=f.id JOIN buildings b ON f.building_id=b.id
      WHERE er.recorded_at > NOW() - INTERVAL '7 days'
      GROUP BY f.id, f.flat_number, f.owner_name, b.name
      ORDER BY total_kwh DESC LIMIT 5
    `);
    res.json({
      success: true,
      stats: {
        total_societies: societies.rows[0].count,
        total_flats: flats.rows[0].count,
        unpaid_bills: unpaidBills.rows[0].count,
        total_due: parseFloat(unpaidBills.rows[0].total_due).toFixed(2),
        active_alerts: alerts.rows[0].count,
        today_kwh: parseFloat(todayEnergy.rows[0].kwh).toFixed(3),
        today_cost: parseFloat(todayEnergy.rows[0].cost).toFixed(2),
      },
      top_consumers: topFlats.rows,
    });
  } catch (e) { console.error(e); res.status(500).json({ success: false, message: 'Server error' }); }
};

// SOCIETIES
const getSocieties = async (req, res) => {
  try {
    const r = await pool.query(`
      SELECT s.*, COUNT(DISTINCT f.id) AS flat_count,
        COALESCE(SUM(b2.amount_due) FILTER (WHERE b2.status IN ('unpaid','overdue')),0) AS pending_amount
      FROM societies s
      LEFT JOIN flats f ON f.society_id=s.id
      LEFT JOIN bills b2 ON b2.society_id=s.id AND b2.status IN ('unpaid','overdue')
      GROUP BY s.id ORDER BY s.name`);
    res.json({ success: true, societies: r.rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
};

// FLATS
const getFlats = async (req, res) => {
  const { society_id } = req.query;
  try {
    let q = `
      SELECT f.*, b.name AS building_name, s.name AS society_name,
        COALESCE((SELECT SUM(kwh) FROM energy_readings er WHERE er.flat_id=f.id AND er.recorded_at > NOW()-INTERVAL '30 days'),0) AS month_kwh,
        (SELECT status FROM bills WHERE flat_id=f.id ORDER BY created_at DESC LIMIT 1) AS latest_bill_status,
        (SELECT amount_due FROM bills WHERE flat_id=f.id ORDER BY created_at DESC LIMIT 1) AS latest_bill_amount
      FROM flats f
      JOIN buildings b ON f.building_id=b.id
      JOIN societies s ON f.society_id=s.id
    `;
    const vals = [];
    if (society_id) { q += ' WHERE f.society_id=$1'; vals.push(society_id); }
    q += ' ORDER BY b.name, f.floor, f.flat_number';
    const r = await pool.query(q, vals);
    res.json({ success: true, flats: r.rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
};

const getFlatDetail = async (req, res) => {
  const { id } = req.params;
  try {
    const [flat, devices, bills, energy, alerts] = await Promise.all([
      pool.query(`SELECT f.*, b.name AS building_name, s.name AS society_name, s.tariff_per_kwh FROM flats f JOIN buildings b ON f.building_id=b.id JOIN societies s ON f.society_id=s.id WHERE f.id=$1`, [id]),
      pool.query('SELECT * FROM devices WHERE flat_id=$1', [id]),
      pool.query('SELECT * FROM bills WHERE flat_id=$1 ORDER BY year DESC, month DESC LIMIT 6', [id]),
      pool.query(`SELECT DATE(recorded_at) AS day, ROUND(SUM(kwh)::numeric,4) AS kwh FROM energy_readings WHERE flat_id=$1 AND recorded_at > NOW()-INTERVAL '30 days' GROUP BY day ORDER BY day`, [id]),
      pool.query('SELECT * FROM alerts WHERE flat_id=$1 ORDER BY created_at DESC LIMIT 5', [id]),
    ]);
    if (!flat.rows[0]) return res.status(404).json({ success: false, message: 'Flat not found' });

    // Compare with society average
    const avg = await pool.query(`
      SELECT ROUND(AVG(monthly_kwh)::numeric,2) AS avg_kwh FROM (
        SELECT flat_id, SUM(kwh) AS monthly_kwh FROM energy_readings
        WHERE recorded_at > NOW()-INTERVAL '30 days'
        GROUP BY flat_id
      ) t`);

    res.json({ success: true, flat: flat.rows[0], devices: devices.rows, bills: bills.rows, energy: energy.rows, alerts: alerts.rows, society_avg_kwh: avg.rows[0]?.avg_kwh || 0 });
  } catch (e) { console.error(e); res.status(500).json({ success: false, message: 'Server error' }); }
};

// BILLS
const getBills = async (req, res) => {
  const { society_id, status, month, year } = req.query;
  try {
    let q = `SELECT b.*, f.flat_number, f.owner_name, bu.name AS building_name FROM bills b JOIN flats f ON b.flat_id=f.id JOIN buildings bu ON f.building_id=bu.id WHERE 1=1`;
    const vals = [];
    let i = 1;
    if (society_id) { q += ` AND b.society_id=$${i++}`; vals.push(society_id); }
    if (status) { q += ` AND b.status=$${i++}`; vals.push(status); }
    if (month) { q += ` AND b.month=$${i++}`; vals.push(month); }
    if (year) { q += ` AND b.year=$${i++}`; vals.push(year); }
    q += ' ORDER BY b.year DESC, b.month DESC, b.created_at DESC';
    const r = await pool.query(q, vals);
    res.json({ success: true, bills: r.rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
};

const generateBills = async (req, res) => {
  const { society_id, month, year, tariff } = req.body;
  const io = req.app.get('io');
  try {
    const flats = await pool.query('SELECT id FROM flats WHERE society_id=$1', [society_id]);
    let generated = 0;
    for (const flat of flats.rows) {
      const energy = await pool.query(`
        SELECT COALESCE(SUM(kwh),0) AS total FROM energy_readings
        WHERE flat_id=$1 AND EXTRACT(MONTH FROM recorded_at)=$2 AND EXTRACT(YEAR FROM recorded_at)=$3`,
        [flat.id, month, year]);
      const kwh = parseFloat(energy.rows[0].total);
      const amount = parseFloat((kwh * (tariff || 8.5)).toFixed(2));
      const due_date = new Date(year, month, 10);
      await pool.query(`
        INSERT INTO bills (flat_id,society_id,month,year,total_kwh,amount_due,tariff_used,due_date)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        ON CONFLICT DO NOTHING`,
        [flat.id, society_id, month, year, kwh, amount, tariff || 8.5, due_date]);
      generated++;
    }
    if (io) io.emit('bills:generated', { society_id, month, year, count: generated });
    res.json({ success: true, message: `Generated ${generated} bills`, generated });
  } catch (e) { console.error(e); res.status(500).json({ success: false, message: 'Server error' }); }
};

const updateBillStatus = async (req, res) => {
  const { status } = req.body;
  try {
    const paid_at = status === 'paid' ? 'NOW()' : 'NULL';
    const r = await pool.query(
      `UPDATE bills SET status=$1, paid_at=${paid_at === 'NOW()' ? 'NOW()' : 'NULL'} WHERE id=$2 RETURNING *`,
      [status, req.params.id]
    );
    res.json({ success: true, bill: r.rows[0] });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
};

// ANALYTICS
const getEnergyAnalytics = async (req, res) => {
  const { society_id, days = 30 } = req.query;
  try {
    const daily = await pool.query(`
      SELECT DATE(er.recorded_at) AS day, ROUND(SUM(er.kwh)::numeric,3) AS kwh, ROUND(SUM(er.kwh*8.5)::numeric,2) AS cost
      FROM energy_readings er JOIN flats f ON er.flat_id=f.id
      WHERE f.society_id=$1 AND er.recorded_at > NOW()-($2 || ' days')::interval
      GROUP BY day ORDER BY day`, [society_id || 'b1000001-0000-0000-0000-000000000001', days]);

    const byBuilding = await pool.query(`
      SELECT b.name AS building, ROUND(SUM(er.kwh)::numeric,2) AS kwh
      FROM energy_readings er JOIN flats f ON er.flat_id=f.id JOIN buildings b ON f.building_id=b.id
      WHERE f.society_id=$1 AND er.recorded_at > NOW()-($2 || ' days')::interval
      GROUP BY b.name ORDER BY kwh DESC`, [society_id || 'b1000001-0000-0000-0000-000000000001', days]);

    const byFlat = await pool.query(`
      SELECT f.flat_number, f.owner_name, ROUND(SUM(er.kwh)::numeric,2) AS kwh, ROUND(SUM(er.kwh*8.5)::numeric,2) AS cost
      FROM energy_readings er JOIN flats f ON er.flat_id=f.id
      WHERE f.society_id=$1 AND er.recorded_at > NOW()-($2 || ' days')::interval
      GROUP BY f.id, f.flat_number, f.owner_name ORDER BY kwh DESC LIMIT 10`, [society_id || 'b1000001-0000-0000-0000-000000000001', days]);

    const hourly = await pool.query(`
      SELECT EXTRACT(HOUR FROM er.recorded_at) AS hour, ROUND(AVG(er.kwh)::numeric,4) AS avg_kwh
      FROM energy_readings er JOIN flats f ON er.flat_id=f.id
      WHERE f.society_id=$1 AND er.recorded_at > NOW()-INTERVAL '7 days'
      GROUP BY hour ORDER BY hour`, [society_id || 'b1000001-0000-0000-0000-000000000001']);

    res.json({ success: true, daily: daily.rows, byBuilding: byBuilding.rows, byFlat: byFlat.rows, hourly: hourly.rows });
  } catch (e) { console.error(e); res.status(500).json({ success: false, message: 'Server error' }); }
};

// ALERTS
const getAlerts = async (req, res) => {
  try {
    const r = await pool.query(`
      SELECT a.*, f.flat_number, f.owner_name FROM alerts a
      LEFT JOIN flats f ON a.flat_id=f.id
      WHERE a.resolved=false ORDER BY a.created_at DESC LIMIT 20`);
    res.json({ success: true, alerts: r.rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
};

const resolveAlert = async (req, res) => {
  try {
    await pool.query('UPDATE alerts SET resolved=true WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
};

// TOGGLE DEVICE
const toggleDevice = async (req, res) => {
  try {
    const r = await pool.query('UPDATE devices SET is_on=NOT is_on WHERE id=$1 RETURNING *', [req.params.id]);
    res.json({ success: true, device: r.rows[0] });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
};

module.exports = {
  login, getDashboardStats, getSocieties, getFlats, getFlatDetail,
  getBills, generateBills, updateBillStatus, getEnergyAnalytics,
  getAlerts, resolveAlert, toggleDevice
};
