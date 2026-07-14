import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const StatCard = ({ icon, label, value, sub, color='#f59e0b' }) => (
  <div className="card" style={{ padding:20, borderColor:`${color}22`, background:`linear-gradient(135deg,var(--card),${color}08)` }}>
    <div style={{ fontSize:24, marginBottom:10 }}>{icon}</div>
    <div style={{ fontSize:26, fontWeight:700, letterSpacing:'-1px' }}>{value}</div>
    <div style={{ fontSize:12, color:'var(--text2)', marginTop:4 }}>{label}</div>
    {sub && <div style={{ fontSize:11, color:'var(--text3)', marginTop:2 }}>{sub}</div>}
  </div>
);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setData(r.data));
    api.get('/alerts').then(r => setAlerts(r.data.alerts));
  }, []);

  const resolveAlert = async (id) => {
    await api.put(`/alerts/${id}/resolve`);
    setAlerts(a => a.filter(x => x.id !== id));
  };

  const SEV = { critical:'var(--red)', warning:'var(--accent)', info:'var(--blue)' };

  return (
    <div className="fade">
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>Dashboard</h1>
        <p style={{ fontSize:13, color:'var(--text2)' }}>Society energy billing overview — Whitelion AirEnergy Platform</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:24 }}>
        <StatCard icon="🏘️" label="Societies" value={data?.stats?.total_societies ?? '—'} color="#8b5cf6" />
        <StatCard icon="🏠" label="Total Flats" value={data?.stats?.total_flats ?? '—'} color="#3b82f6" />
        <StatCard icon="🧾" label="Unpaid Bills" value={data?.stats?.unpaid_bills ?? '—'} color="#ef4444" />
        <StatCard icon="💰" label="Amount Due" value={data?.stats?.total_due ? `₹${parseFloat(data.stats.total_due).toLocaleString('en-IN')}` : '—'} color="#ef4444" />
        <StatCard icon="⚡" label="Today's kWh" value={data?.stats?.today_kwh ?? '—'} color="#f59e0b" />
        <StatCard icon="🔔" label="Active Alerts" value={data?.stats?.active_alerts ?? '—'} color="#f59e0b" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:20 }}>
        {/* Top consumers */}
        <div className="card" style={{ padding:20 }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>🔥 Top Energy Consumers (7 days)</div>
          <table>
            <thead><tr><th>Flat</th><th>Owner</th><th>Building</th><th>Consumption</th></tr></thead>
            <tbody>
              {data?.top_consumers?.map((c,i) => (
                <tr key={i} style={{ cursor:'pointer' }} onClick={() => navigate('/flats')}>
                  <td style={{ fontWeight:600, color:'var(--accent)' }}>{c.flat_number}</td>
                  <td style={{ color:'var(--text2)' }}>{c.owner_name}</td>
                  <td style={{ color:'var(--text2)', fontSize:12 }}>{c.building}</td>
                  <td>
                    <span style={{ fontWeight:700, color: parseFloat(c.total_kwh) > 100 ? 'var(--red)' : 'var(--green)' }}>
                      {c.total_kwh} kWh
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Alerts */}
        <div className="card" style={{ padding:20 }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:14 }}>🔔 Active Alerts</div>
          {alerts.length === 0
            ? <div style={{ color:'var(--text2)', fontSize:13, padding:20, textAlign:'center' }}>No active alerts 🎉</div>
            : <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {alerts.map(a => (
                <div key={a.id} style={{ padding:'10px 12px', borderRadius:8, background:'var(--hover)', border:`1px solid ${SEV[a.severity]}33` }}>
                  <div style={{ display:'flex', justifyContent:'space-between' }}>
                    <div>
                      <div style={{ fontSize:11, fontWeight:600, color:SEV[a.severity], marginBottom:2 }}>{a.type}</div>
                      <div style={{ fontSize:11, color:'var(--text2)' }}>{a.message}</div>
                      {a.flat_number && <div style={{ fontSize:10, color:'var(--text3)', marginTop:2 }}>Flat {a.flat_number} · {a.owner_name}</div>}
                    </div>
                    <button onClick={() => resolveAlert(a.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text2)', fontSize:14 }}>✓</button>
                  </div>
                </div>
              ))}
            </div>
          }
        </div>
      </div>
    </div>
  );
}
