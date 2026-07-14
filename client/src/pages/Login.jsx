import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('admin@airenergy.io');
  const [password, setPassword] = useState('Admin@1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try { await login(email, password); navigate('/'); }
    catch (err) { setError(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)', backgroundImage:'radial-gradient(ellipse at 40% 40%, rgba(245,158,11,0.07) 0%, transparent 60%)' }}>
      <div style={{ width:380, padding:'0 16px' }}>
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <div style={{ fontSize:52, marginBottom:10 }}>⚡</div>
          <h1 style={{ fontSize:26, fontWeight:700, letterSpacing:'-0.5px' }}>AirEnergy</h1>
          <p style={{ fontSize:13, color:'var(--text2)', marginTop:4 }}>Smart Energy Billing Platform for Housing Societies</p>
        </div>
        <div className="card" style={{ padding:28 }}>
          <h2 style={{ fontSize:17, fontWeight:600, marginBottom:20 }}>Sign In</h2>
          <form onSubmit={submit}>
            <div style={{ marginBottom:14 }}><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
            <div style={{ marginBottom:20 }}><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></div>
            {error && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, padding:'9px 12px', marginBottom:14, fontSize:12, color:'var(--red)' }}>{error}</div>}
            <button type="submit" disabled={loading} style={{ width:'100%', padding:11, borderRadius:10, background:'var(--accent)', color:'#000', border:'none', fontSize:14, fontWeight:700, cursor:'pointer', opacity:loading?0.7:1, fontFamily:'inherit' }}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>
          <div style={{ marginTop:16, padding:'10px 12px', borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', fontSize:11, color:'var(--text2)' }}>
            <strong style={{ color:'var(--text1)' }}>Demo:</strong> admin@airenergy.io / Admin@1234
          </div>
        </div>
      </div>
    </div>
  );
}
