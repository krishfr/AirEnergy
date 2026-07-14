import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/', icon: '📊', label: 'Dashboard', exact: true },
  { to: '/societies', icon: '🏘️', label: 'Societies' },
  { to: '/flats', icon: '🏠', label: 'Flats' },
  { to: '/bills', icon: '🧾', label: 'Bills' },
  { to: '/analytics', icon: '⚡', label: 'Analytics' },
];

export default function Layout() {
  const [open, setOpen] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const S = (active) => ({ display:'flex', alignItems:'center', gap:10, padding:'9px 14px', margin:'2px 8px', borderRadius:8, textDecoration:'none', fontSize:13, fontWeight:500, color: active ? 'var(--accent)' : 'var(--text2)', background: active ? 'var(--accent2)' : 'transparent', border:`1px solid ${active ? 'rgba(245,158,11,0.3)' : 'transparent'}`, transition:'all 0.15s', whiteSpace:'nowrap', overflow:'hidden' });
  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
      <aside style={{ width: open?220:60, minWidth: open?220:60, background:'var(--bg2)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', transition:'all 0.2s', overflow:'hidden' }}>
        <div style={{ padding:'18px 14px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:8, background:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>⚡</div>
          {open && <div><div style={{ fontSize:14, fontWeight:700, color:'#000', background:'var(--accent)', padding:'1px 8px', borderRadius:4 }}>AirEnergy</div><div style={{ fontSize:10, color:'var(--text2)', marginTop:2 }}>BILLING PLATFORM</div></div>}
        </div>
        <nav style={{ flex:1, padding:'8px 0' }}>
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.exact} style={({ isActive }) => S(isActive)}>
              <span style={{ fontSize:16, flexShrink:0 }}>{n.icon}</span>
              {open && n.label}
            </NavLink>
          ))}
        </nav>
        <div style={{ borderTop:'1px solid var(--border)', padding:'12px 14px' }}>
          {open ? (
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:20 }}>{user?.avatar}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:12, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</div>
                <div style={{ fontSize:10, color:'var(--text2)', textTransform:'capitalize' }}>{user?.role}</div>
              </div>
              <button onClick={() => { logout(); navigate('/login'); }} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text2)', fontSize:16 }}>↩</button>
            </div>
          ) : <button onClick={() => { logout(); navigate('/login'); }} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text2)', fontSize:18, width:'100%' }}>↩</button>}
        </div>
      </aside>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <header style={{ background:'var(--bg2)', borderBottom:'1px solid var(--border)', height:52, display:'flex', alignItems:'center', padding:'0 20px', gap:12, flexShrink:0 }}>
          <button onClick={() => setOpen(!open)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text2)', fontSize:18 }}>☰</button>
          <span style={{ fontSize:12, color:'var(--text2)', marginLeft:'auto' }}>{new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'short', year:'numeric' })}</span>
        </header>
        <main style={{ flex:1, overflowY:'auto', padding:24 }}><Outlet /></main>
      </div>
    </div>
  );
}
