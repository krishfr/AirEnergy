import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import api from '../api/client';

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#111128', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, padding:'8px 12px' }}>
      <p style={{ fontSize:11, color:'var(--text2)', marginBottom:4 }}>{label}</p>
      {payload.map(p => <p key={p.name} style={{ fontSize:12, color:p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  );
};

const BILL_COLORS = { paid:'#10b981', unpaid:'#f59e0b', overdue:'#ef4444' };

// SOCIETIES
export function Societies() {
  const [societies, setSocieties] = useState([]);
  useEffect(() => { api.get('/societies').then(r => setSocieties(r.data.societies)); }, []);
  return (
    <div className="fade">
      <div style={{ marginBottom:24 }}><h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>Societies</h1><p style={{ fontSize:13, color:'var(--text2)' }}>Registered housing societies</p></div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:14 }}>
        {societies.map(s => (
          <div key={s.id} className="card" style={{ padding:20 }}>
            <div style={{ fontSize:24, marginBottom:10 }}>🏘️</div>
            <div style={{ fontSize:15, fontWeight:700, marginBottom:4 }}>{s.name}</div>
            <div style={{ fontSize:12, color:'var(--text2)', marginBottom:14 }}>{s.address} · {s.city}</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
              {[
                ['🏠 Flats', s.flat_count],
                ['⚡ Tariff', `₹${s.tariff_per_kwh}/kWh`],
                ['💰 Pending', `₹${parseFloat(s.pending_amount||0).toLocaleString('en-IN')}`],
                ['📋 Total', `${s.total_flats} registered`],
              ].map(([k,v]) => (
                <div key={k} style={{ padding:'8px 10px', borderRadius:6, background:'var(--hover)', fontSize:11 }}>
                  <div style={{ color:'var(--text2)' }}>{k}</div>
                  <div style={{ fontWeight:600, marginTop:2 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// FLATS
export function Flats() {
  const [flats, setFlats] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  useEffect(() => { api.get('/flats').then(r => setFlats(r.data.flats)); }, []);
  const filtered = flats.filter(f => !search || f.flat_number.toLowerCase().includes(search.toLowerCase()) || f.owner_name?.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="fade">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 }}>
        <div><h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>Flats</h1><p style={{ fontSize:13, color:'var(--text2)' }}>{filtered.length} flats</p></div>
        <input placeholder="Search flat / owner..." value={search} onChange={e=>setSearch(e.target.value)} style={{ width:220 }} />
      </div>
      <div className="card" style={{ overflow:'hidden' }}>
        <table>
          <thead><tr><th>Flat</th><th>Owner</th><th>Building</th><th>Society</th><th>Month kWh</th><th>Bill Status</th><th>Amount</th></tr></thead>
          <tbody>
            {filtered.map(f => (
              <tr key={f.id} style={{ cursor:'pointer' }} onClick={() => navigate(`/flats/${f.id}`)}>
                <td style={{ fontWeight:600, color:'var(--accent)' }}>{f.flat_number}</td>
                <td>{f.owner_name || '—'}</td>
                <td style={{ color:'var(--text2)', fontSize:12 }}>{f.building_name}</td>
                <td style={{ color:'var(--text2)', fontSize:12 }}>{f.society_name}</td>
                <td style={{ fontWeight:600 }}>{parseFloat(f.month_kwh||0).toFixed(1)} kWh</td>
                <td>
                  {f.latest_bill_status
                    ? <span className="badge" style={{ background:`${BILL_COLORS[f.latest_bill_status]}20`, color:BILL_COLORS[f.latest_bill_status] }}>{f.latest_bill_status}</span>
                    : <span style={{ color:'var(--text3)', fontSize:12 }}>No bill</span>}
                </td>
                <td style={{ fontWeight:600 }}>{f.latest_bill_amount ? `₹${parseFloat(f.latest_bill_amount).toLocaleString('en-IN')}` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// FLAT DETAIL
export function FlatDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => { api.get(`/flats/${id}`).then(r => setData(r.data)); }, [id]);

  const toggleDevice = async (deviceId) => {
    await api.put(`/devices/${deviceId}/toggle`);
    const r = await api.get(`/flats/${id}`);
    setData(r.data);
  };

  if (!data) return <div style={{ textAlign:'center', padding:60, color:'var(--text2)' }}>Loading...</div>;
  const { flat, devices, bills, energy, alerts, society_avg_kwh } = data;
  const monthKwh = energy.reduce((a,e) => a + parseFloat(e.kwh), 0);
  const vsAvg = society_avg_kwh > 0 ? ((monthKwh - society_avg_kwh) / society_avg_kwh * 100).toFixed(1) : 0;

  return (
    <div className="fade">
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
        <button onClick={() => navigate('/flats')} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text2)', fontSize:14 }}>← Back</button>
        <span style={{ color:'var(--text3)' }}>/</span>
        <h1 style={{ fontSize:18, fontWeight:700 }}>Flat {flat.flat_number}</h1>
      </div>

      {/* Info bar */}
      <div className="card" style={{ padding:'14px 20px', marginBottom:20, display:'flex', gap:24, flexWrap:'wrap' }}>
        {[['Owner',flat.owner_name||'—'],['Phone',flat.owner_phone||'—'],['Building',flat.building_name],['Society',flat.society_name],['Area',`${flat.area_sqft} sqft`],['Tariff',`₹${flat.tariff_per_kwh}/kWh`]].map(([k,v]) => (
          <div key={k}><div style={{ fontSize:10, color:'var(--text2)', marginBottom:2 }}>{k}</div><div style={{ fontSize:13, fontWeight:600 }}>{v}</div></div>
        ))}
        <div style={{ marginLeft:'auto', textAlign:'right' }}>
          <div style={{ fontSize:11, color:'var(--text2)' }}>vs Society Avg</div>
          <div style={{ fontSize:16, fontWeight:700, color: vsAvg > 0 ? 'var(--red)' : 'var(--green)' }}>{vsAvg > 0 ? '+' : ''}{vsAvg}%</div>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        {/* Energy chart */}
        <div className="card" style={{ padding:20 }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:4 }}>Daily Consumption (30 days)</div>
          <div style={{ fontSize:12, color:'var(--text2)', marginBottom:14 }}>Total: <strong style={{ color:'var(--accent)' }}>{monthKwh.toFixed(2)} kWh</strong> · ₹{(monthKwh * flat.tariff_per_kwh).toFixed(2)}</div>
          <div style={{ height:180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={energy.map(e => ({ day: new Date(e.day).toLocaleDateString('en-IN',{day:'numeric',month:'short'}), kwh: parseFloat(e.kwh) }))}>
                <defs><linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="day" tick={{ fontSize:9, fill:'#55557a' }} />
                <YAxis tick={{ fontSize:9, fill:'#55557a' }} />
                <Tooltip content={<TT />} />
                <Area type="monotone" dataKey="kwh" name="kWh" stroke="#f59e0b" strokeWidth={2} fill="url(#eg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Devices */}
        <div className="card" style={{ padding:20 }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:14 }}>💡 Devices ({devices.length})</div>
          <div style={{ display:'flex', flexDirection:'column', gap:8, maxHeight:200, overflowY:'auto' }}>
            {devices.map(d => (
              <div key={d.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 12px', borderRadius:8, background:'var(--hover)', border:`1px solid ${d.is_on ? 'rgba(245,158,11,0.2)' : 'var(--border)'}` }}>
                <span style={{ fontSize:16 }}>{d.type === 'ac' ? '❄️' : d.type === 'light' ? '💡' : d.type === 'fan' ? '🌀' : d.type === 'geyser' ? '🚿' : '🔌'}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:500 }}>{d.name}</div>
                  <div style={{ fontSize:10, color:'var(--text2)' }}>{d.wattage}W · {d.model}</div>
                </div>
                <div onClick={() => toggleDevice(d.id)} style={{ width:36, height:20, borderRadius:10, background:d.is_on ? 'var(--accent)' : 'rgba(255,255,255,0.1)', cursor:'pointer', position:'relative', transition:'background 0.2s' }}>
                  <div style={{ position:'absolute', top:2, left:d.is_on ? 18:2, width:16, height:16, borderRadius:'50%', background:'white', transition:'left 0.2s' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bills */}
      <div className="card" style={{ padding:20, marginBottom:20 }}>
        <div style={{ fontSize:14, fontWeight:600, marginBottom:14 }}>🧾 Bill History</div>
        <table>
          <thead><tr><th>Month</th><th>Year</th><th>kWh</th><th>Amount</th><th>Due Date</th><th>Status</th></tr></thead>
          <tbody>
            {bills.map(b => (
              <tr key={b.id}>
                <td>{new Date(2024,b.month-1).toLocaleString('en-IN',{month:'long'})}</td>
                <td>{b.year}</td>
                <td style={{ fontWeight:500 }}>{b.total_kwh} kWh</td>
                <td style={{ fontWeight:700, color:'var(--accent)' }}>₹{parseFloat(b.amount_due).toLocaleString('en-IN')}</td>
                <td style={{ color:'var(--text2)', fontSize:12 }}>{b.due_date ? new Date(b.due_date).toLocaleDateString('en-IN') : '—'}</td>
                <td><span className="badge" style={{ background:`${BILL_COLORS[b.status]}20`, color:BILL_COLORS[b.status] }}>{b.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// BILLS
export function Bills() {
  const [bills, setBills] = useState([]);
  const [societies, setSocieties] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showGen, setShowGen] = useState(false);
  const [genForm, setGenForm] = useState({ society_id:'', month: new Date().getMonth()+1, year:2026, tariff:8.5 });
  const [genMsg, setGenMsg] = useState('');

  useEffect(() => {
    api.get('/bills').then(r => setBills(r.data.bills));
    api.get('/societies').then(r => setSocieties(r.data.societies));
  }, []);

  const filtered = statusFilter === 'all' ? bills : bills.filter(b => b.status === statusFilter);

  const updateStatus = async (id, status) => {
    await api.put(`/bills/${id}/status`, { status });
    setBills(b => b.map(x => x.id === id ? { ...x, status } : x));
  };

  const generateBills = async (e) => {
    e.preventDefault();
    const r = await api.post('/bills/generate', genForm);
    setGenMsg(r.data.message);
    const fresh = await api.get('/bills');
    setBills(fresh.data.bills);
    setTimeout(() => { setGenMsg(''); setShowGen(false); }, 3000);
  };

  const totalDue = filtered.filter(b => b.status !== 'paid').reduce((a,b) => a + parseFloat(b.amount_due), 0);

  return (
    <div className="fade">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 }}>
        <div><h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>Bills</h1><p style={{ fontSize:13, color:'var(--text2)' }}>Total outstanding: <strong style={{ color:'var(--red)' }}>₹{totalDue.toLocaleString('en-IN')}</strong></p></div>
        <button className="btn btn-primary" onClick={() => setShowGen(!showGen)}>⚡ Generate Bills</button>
      </div>

      {showGen && (
        <div className="card fade" style={{ padding:20, marginBottom:20 }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:14 }}>Generate Monthly Bills</div>
          {genMsg && <div style={{ padding:'8px 12px', borderRadius:8, background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.3)', color:'var(--green)', fontSize:13, marginBottom:12 }}>{genMsg}</div>}
          <form onSubmit={generateBills}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:12, marginBottom:12 }}>
              <div><label>Society</label>
                <select required value={genForm.society_id} onChange={e=>setGenForm(f=>({...f,society_id:e.target.value}))}>
                  <option value="">Select Society</option>
                  {societies.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div><label>Month</label>
                <select value={genForm.month} onChange={e=>setGenForm(f=>({...f,month:parseInt(e.target.value)}))}>
                  {Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{new Date(2024,i).toLocaleString('en-IN',{month:'long'})}</option>)}
                </select>
              </div>
              <div><label>Year</label><input type="number" value={genForm.year} onChange={e=>setGenForm(f=>({...f,year:parseInt(e.target.value)}))} /></div>
              <div><label>Tariff (₹/kWh)</label><input type="number" step="0.1" value={genForm.tariff} onChange={e=>setGenForm(f=>({...f,tariff:parseFloat(e.target.value)}))} /></div>
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button type="submit" className="btn btn-primary">Generate</button>
              <button type="button" className="btn" style={{ background:'var(--hover)', color:'var(--text2)' }} onClick={()=>setShowGen(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display:'flex', gap:6, marginBottom:14 }}>
        {['all','unpaid','paid','overdue'].map(s => (
          <button key={s} onClick={()=>setStatusFilter(s)} className="btn btn-sm"
            style={{ background:statusFilter===s ? BILL_COLORS[s]||'var(--accent)':' var(--card)', color:statusFilter===s?'white':'var(--text2)', border:`1px solid ${statusFilter===s ? BILL_COLORS[s]||'var(--accent)':'var(--border)'}` }}>
            {s}
          </button>
        ))}
      </div>

      <div className="card" style={{ overflow:'hidden' }}>
        <table>
          <thead><tr><th>Flat</th><th>Owner</th><th>Building</th><th>Month</th><th>kWh</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {filtered.map(b => (
              <tr key={b.id}>
                <td style={{ fontWeight:600, color:'var(--accent)' }}>{b.flat_number}</td>
                <td style={{ color:'var(--text2)' }}>{b.owner_name}</td>
                <td style={{ color:'var(--text2)', fontSize:12 }}>{b.building_name}</td>
                <td style={{ fontSize:12 }}>{new Date(2024,b.month-1).toLocaleString('en-IN',{month:'short'})} {b.year}</td>
                <td>{b.total_kwh} kWh</td>
                <td style={{ fontWeight:700 }}>₹{parseFloat(b.amount_due).toLocaleString('en-IN')}</td>
                <td><span className="badge" style={{ background:`${BILL_COLORS[b.status]}20`, color:BILL_COLORS[b.status] }}>{b.status}</span></td>
                <td>
                  {b.status !== 'paid' && (
                    <button onClick={() => updateStatus(b.id,'paid')} className="btn btn-sm" style={{ background:'rgba(16,185,129,0.15)', color:'var(--green)', border:'1px solid rgba(16,185,129,0.3)' }}>
                      Mark Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ANALYTICS
export function Analytics() {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);
  const COLORS = ['#f59e0b','#3b82f6','#10b981','#8b5cf6','#ef4444','#06b6d4'];

  useEffect(() => {
    api.get(`/analytics/energy?days=${days}`).then(r => setData(r.data));
  }, [days]);

  return (
    <div className="fade">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div><h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>Analytics</h1><p style={{ fontSize:13, color:'var(--text2)' }}>Society-wide energy consumption trends</p></div>
        <div style={{ display:'flex', gap:6 }}>
          {[7,14,30].map(d => (
            <button key={d} onClick={()=>setDays(d)} className="btn btn-sm"
              style={{ background:days===d?'var(--accent)':'var(--card)', color:days===d?'#000':'var(--text2)', border:`1px solid ${days===d?'var(--accent)':'var(--border)'}` }}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      {!data ? <div style={{ textAlign:'center', padding:60, color:'var(--text2)' }}>Loading...</div> : <>
        {/* Daily trend */}
        <div className="card" style={{ padding:20, marginBottom:20 }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>Daily Energy Consumption (kWh)</div>
          <div style={{ height:220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.daily.map(d => ({ ...d, day: new Date(d.day).toLocaleDateString('en-IN',{day:'numeric',month:'short'}), kwh: parseFloat(d.kwh), cost: parseFloat(d.cost) }))}>
                <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="day" tick={{ fontSize:9, fill:'#55557a' }} />
                <YAxis tick={{ fontSize:9, fill:'#55557a' }} />
                <Tooltip content={<TT />} />
                <Area type="monotone" dataKey="kwh" name="kWh" stroke="#f59e0b" strokeWidth={2} fill="url(#ag)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
          {/* By building */}
          <div className="card" style={{ padding:20 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>By Building</div>
            <div style={{ height:200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.byBuilding.map(d => ({ ...d, kwh: parseFloat(d.kwh) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="building" tick={{ fontSize:10, fill:'#55557a' }} />
                  <YAxis tick={{ fontSize:9, fill:'#55557a' }} />
                  <Tooltip content={<TT />} />
                  <Bar dataKey="kwh" name="kWh" radius={[4,4,0,0]}>
                    {data.byBuilding.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Hourly heatmap */}
          <div className="card" style={{ padding:20 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>Hourly Usage Pattern</div>
            <div style={{ height:200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.hourly.map(h => ({ hour:`${h.hour}:00`, kwh: parseFloat(h.avg_kwh) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="hour" tick={{ fontSize:9, fill:'#55557a' }} />
                  <YAxis tick={{ fontSize:9, fill:'#55557a' }} />
                  <Tooltip content={<TT />} />
                  <Line type="monotone" dataKey="kwh" name="Avg kWh" stroke="#ef4444" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Top consumers table */}
        <div className="card" style={{ padding:20 }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:14 }}>Top Consuming Flats</div>
          <table>
            <thead><tr><th>Flat</th><th>Owner</th><th>Consumption</th><th>Cost</th><th>Bar</th></tr></thead>
            <tbody>
              {data.byFlat.map((f,i) => {
                const max = parseFloat(data.byFlat[0]?.kwh||1);
                const pct = Math.round(parseFloat(f.kwh)/max*100);
                return (
                  <tr key={i}>
                    <td style={{ fontWeight:600, color:'var(--accent)' }}>{f.flat_number}</td>
                    <td style={{ color:'var(--text2)' }}>{f.owner_name}</td>
                    <td style={{ fontWeight:700 }}>{f.kwh} kWh</td>
                    <td style={{ color:'var(--accent)' }}>₹{parseFloat(f.cost).toLocaleString('en-IN')}</td>
                    <td style={{ width:120 }}>
                      <div style={{ height:6, background:'var(--hover)', borderRadius:4 }}>
                        <div style={{ width:`${pct}%`, height:'100%', background: pct > 70 ? 'var(--red)' : 'var(--accent)', borderRadius:4 }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </>}
    </div>
  );
}
