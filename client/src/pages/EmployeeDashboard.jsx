import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { BASE_CSS } from '../components/styles';

export default function EmployeeDashboard() {
  const [user, setUser]       = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName]       = useState('');
  const [msg, setMsg]         = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/auth/me')
      .then(r => { setUser(r.data); setName(r.data.full_name); })
      .catch(() => { localStorage.clear(); navigate('/signin'); });
  }, []);

  const handleUpdate = async () => {
    try {
      await api.put('/auth/profile', { full_name: name });
      setUser(u => ({ ...u, full_name: name }));
      setEditing(false); setMsg('Profile updated!');
      setTimeout(() => setMsg(''), 3000);
    } catch { setMsg('Update failed'); }
  };

  const handleSignout = () => { localStorage.clear(); navigate('/signin'); };

  if (!user) return <div style={S.loading}>Loading…</div>;

  return (
    <>
      <div style={S.page}>
        <div style={S.card}>
          <div style={S.topRow}>
            <div>
              <h2 style={S.title}>Employee Portal</h2>
              <p style={S.sub}>QuickSign Staff Dashboard</p>
            </div>
            <button style={S.signoutBtn} onClick={handleSignout}>Sign out</button>
          </div>

          <span style={S.badge}>👔 EMPLOYEE</span>

          <section style={S.section}>
            <h3 style={S.secTitle}>My Profile</h3>
            {[
              { label:'Full name', val: editing
                  ? <input style={S.input} value={name} onChange={e=>setName(e.target.value)} />
                  : user.full_name },
              { label:'Email',  val: user.email },
              { label:'Phone',  val: user.phone },
              { label:'Role',   val: <span style={{color:'#0ea573',fontWeight:600}}>{user.role}</span> },
              { label:'Member since', val: new Date(user.created_at).toLocaleDateString() },
            ].map(f => (
              <div style={S.field} key={f.label}>
                <span style={S.label}>{f.label}</span>
                <span style={S.value}>{f.val}</span>
              </div>
            ))}
            {msg && <p style={{color:'#16a34a',fontSize:13,marginTop:6}}>{msg}</p>}
            <div style={S.actions}>
              {editing ? (
                <>
                  <button style={S.btnGreen} onClick={handleUpdate}>Save changes</button>
                  <button style={S.btnGhost} onClick={()=>setEditing(false)}>Cancel</button>
                </>
              ) : (
                <button style={S.btnGreen} onClick={()=>setEditing(true)}>Edit profile</button>
              )}
            </div>
          </section>

          <section style={S.section}>
            <h3 style={S.secTitle}>Quick Access</h3>
            <div style={S.quickGrid}>
              {['📅 Schedule','👥 Members','📊 Reports','💪 Classes'].map(item => (
                <div style={S.quickCard} key={item}>{item}</div>
              ))}
            </div>
          </section>
        </div>
      </div>
      <style>{`${BASE_CSS} *{box-sizing:border-box;}`}</style>
    </>
  );
}

const C = { green:'#0ea573', purple:'#534AB7', bg:'#f5f5f3' };
const S = {
  loading:    { display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', fontFamily:'system-ui' },
  page:       { minHeight:'100vh', background:C.bg, display:'flex', justifyContent:'center', padding:'32px 16px', fontFamily:'system-ui,sans-serif' },
  card:       { background:'#fff', borderRadius:20, padding:'32px', width:'100%', maxWidth:620, boxShadow:'0 4px 24px rgba(0,0,0,0.09)', alignSelf:'flex-start' },
  topRow:     { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 },
  title:      { margin:0, fontSize:22, fontWeight:700, color:'#1a1a1a' },
  sub:        { margin:'4px 0 0', fontSize:13, color:'#888' },
  signoutBtn: { background:'none', border:'1px solid #ddd', color:'#888', fontSize:12, cursor:'pointer', borderRadius:8, padding:'6px 12px' },
  badge:      { display:'inline-flex', alignItems:'center', gap:6, background:'#d1fae5', color:C.green, fontSize:12, fontWeight:700, padding:'5px 14px', borderRadius:20, marginBottom:20 },
  section:    { borderTop:'1px solid #f0f0f0', paddingTop:20, marginTop:20 },
  secTitle:   { fontSize:14, fontWeight:600, color:'#1a1a1a', marginBottom:14 },
  field:      { display:'flex', flexDirection:'column', marginBottom:14 },
  label:      { fontSize:11, fontWeight:600, color:'#aaa', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:3 },
  value:      { fontSize:14, color:'#1a1a1a' },
  input:      { fontSize:14, padding:'8px 10px', borderRadius:8, border:'1px solid #ddd', outline:'none', fontFamily:'system-ui' },
  actions:    { display:'flex', gap:10, marginTop:14, flexWrap:'wrap' },
  btnGreen:   { padding:'10px 20px', background:C.green, color:'#fff', border:'none', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer' },
  btnGhost:   { padding:'10px 20px', background:'none', color:C.green, border:`1px solid ${C.green}`, borderRadius:8, fontSize:13, cursor:'pointer' },
  quickGrid:  { display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 },
  quickCard:  { background:'#f9f9fb', borderRadius:12, padding:'16px', fontSize:14, fontWeight:500, color:'#333', border:'1px solid #eee', cursor:'pointer' },
};
