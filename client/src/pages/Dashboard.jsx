import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { BASE_CSS } from '../components/styles';

export default function Dashboard() {
  const [user,    setUser]    = useState(null);
  const [editing, setEditing] = useState(false);
  const [name,    setName]    = useState('');
  const [msg,     setMsg]     = useState('');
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
      setEditing(false); flash('Profile updated!');
    } catch { flash('Update failed', true); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete your account? This cannot be undone.')) return;
    await api.delete('/auth/account');
    localStorage.clear(); navigate('/signup');
  };

  const handleSignout = () => { localStorage.clear(); navigate('/signin'); };
  const flash = (t, err) => { setMsg(err ? `❌ ${t}` : `✅ ${t}`); setTimeout(() => setMsg(''), 3000); };

  if (!user) return <div style={S.loading}>Loading…</div>;

  return (
    <>
      <div style={S.page}>
        <div style={S.card}>
          {/* Header row */}
          <div style={S.topRow}>
            <div>
              <h2 style={S.pageTitle}>My Profile</h2>
              <p style={S.pageSub}>QuickSign User Dashboard</p>
            </div>
            <button style={S.signoutBtn} onClick={handleSignout}>Sign out</button>
          </div>

          {/* Avatar + role */}
          <div style={S.avatarWrap}>
            <div style={S.avatar}>{user.full_name?.[0]?.toUpperCase()}</div>
            <span style={S.roleBadge}>👤 USER</span>
          </div>

          {/* Fields */}
          {[
            { label: 'Full name', content: editing
                ? <input style={S.input} value={name} onChange={e => setName(e.target.value)} />
                : user.full_name },
            { label: 'Email',  content: `${user.email} ${user.email_verified ? '✓ verified' : '⚠ unverified'}` },
            { label: 'Phone',  content: `${user.phone} ${user.phone_verified  ? '✓ verified' : '⚠ unverified'}` },
            { label: 'Role',   content: user.role },
            { label: 'Member since', content: new Date(user.created_at).toLocaleDateString() },
          ].map(f => (
            <div style={S.field} key={f.label}>
              <span style={S.label}>{f.label}</span>
              <span style={S.value}>{f.content}</span>
            </div>
          ))}

          {msg && <p style={{ color: msg.startsWith('✅') ? '#16a34a' : '#dc2626', fontSize:13, marginBottom:12 }}>{msg}</p>}

          <div style={S.actions}>
            {editing ? (
              <>
                <button style={S.btnPrimary} onClick={handleUpdate}>Save changes</button>
                <button style={S.btnGhost}   onClick={() => setEditing(false)}>Cancel</button>
              </>
            ) : (
              <button style={S.btnPrimary} onClick={() => setEditing(true)}>Edit profile</button>
            )}
            <button style={S.btnDanger}  onClick={handleDelete}>Delete account</button>
          </div>
        </div>
      </div>
      <style>{`${BASE_CSS} * { box-sizing:border-box; }`}</style>
    </>
  );
}

const S = {
  loading:    { display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', fontFamily:'system-ui' },
  page:       { minHeight:'100vh', background:'#f5f5f3', display:'flex', justifyContent:'center', alignItems:'flex-start', padding:'32px 16px', fontFamily:'system-ui,sans-serif' },
  card:       { background:'#fff', borderRadius:20, padding:'32px', width:'100%', maxWidth:480, boxShadow:'0 4px 24px rgba(0,0,0,0.09)' },
  topRow:     { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 },
  pageTitle:  { margin:0, fontSize:22, fontWeight:700, color:'#1a1a1a' },
  pageSub:    { margin:'4px 0 0', fontSize:13, color:'#888' },
  signoutBtn: { background:'none', border:'1px solid #ddd', color:'#888', fontSize:12, cursor:'pointer', borderRadius:8, padding:'6px 12px' },
  avatarWrap: { display:'flex', flexDirection:'column', alignItems:'center', marginBottom:24, gap:8 },
  avatar:     { width:64, height:64, borderRadius:'50%', background:'#534AB7', color:'#fff', fontSize:26, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' },
  roleBadge:  { background:'#ede9fe', color:'#5b21b6', fontSize:11, fontWeight:700, padding:'4px 12px', borderRadius:20, letterSpacing:'0.06em' },
  field:      { display:'flex', flexDirection:'column', marginBottom:16 },
  label:      { fontSize:11, fontWeight:600, color:'#aaa', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:4 },
  value:      { fontSize:14, color:'#1a1a1a' },
  input:      { fontSize:14, padding:'8px 10px', borderRadius:8, border:'1px solid #ddd', outline:'none', fontFamily:'system-ui' },
  actions:    { display:'flex', flexDirection:'column', gap:10, marginTop:24 },
  btnPrimary: { padding:'11px', background:'#534AB7', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor:'pointer' },
  btnGhost:   { padding:'11px', background:'none', color:'#534AB7', border:'1px solid #534AB7', borderRadius:8, fontSize:14, cursor:'pointer' },
  btnDanger:  { padding:'11px', background:'none', color:'#e24b4a', border:'1px solid #e24b4a', borderRadius:8, fontSize:14, cursor:'pointer' },
};
