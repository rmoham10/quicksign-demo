import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { BASE_CSS } from '../components/styles';

export default function AdminDashboard() {
  const [user, setUser]             = useState(null);
  const [view, setView]             = useState('overview');
  const [users, setUsers]           = useState([]);
  const [usersLoading, setUL]       = useState(false);
  const [msg, setMsg]               = useState({ text:'', type:'' });
  const [form, setForm]             = useState({ full_name:'', email:'', password:'', phone:'', role:'Employee' });
  const [formError, setFormError]   = useState('');
  const [formLoading, setFormLoad]  = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/auth/me')
      .then(r => setUser(r.data))
      .catch(() => { localStorage.clear(); navigate('/signin'); });
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setUL(true);
    try { const r = await api.get('/auth/admin/users'); setUsers(r.data); }
    catch { flash('Failed to load users', 'error'); }
    finally { setUL(false); }
  };

  const flash = (text, type='success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text:'', type:'' }), 4000);
  };

  const handleNav = v => { setView(v); setSidebarOpen(false); if (v==='users') loadUsers(); };

  const handleCreate = async e => {
    e.preventDefault(); setFormError('');
    if (!form.full_name||!form.email||!form.password||!form.phone) return setFormError('All fields required');
    if (form.password.length < 8) return setFormError('Password must be at least 8 characters');
    setFormLoad(true);
    try {
      await api.post('/auth/admin/create-account', form);
      flash(`${form.role} account created!`);
      setForm({ full_name:'', email:'', password:'', phone:'', role:'Employee' });
    } catch (err) { setFormError(err.response?.data?.error || 'Failed'); }
    finally { setFormLoad(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/auth/admin/users/${id}`);
      setUsers(u => u.filter(x => x.id !== id)); flash('User deleted');
    } catch (err) { flash(err.response?.data?.error || 'Delete failed', 'error'); }
  };

  const handleSignout = () => { localStorage.clear(); navigate('/signin'); };

  if (!user) return <div style={S.loading}>Loading…</div>;

  const roleCounts = users.reduce((a,u) => { a[u.role]=(a[u.role]||0)+1; return a; }, {});

  const navItems = [
    { id:'overview', icon:'📊', label:'Overview' },
    { id:'users',    icon:'👥', label:'All Users' },
    { id:'create',   icon:'➕', label:'Create Account' },
  ];

  return (
    <>
      {/* Mobile top bar */}
      <div style={S.mobileBar}>
        <button style={S.mobileMenuBtn} onClick={() => setSidebarOpen(o=>!o)}>☰</button>
        <span style={S.mobileLogo}>QuickSign</span>
        <button style={S.mobileSignout} onClick={handleSignout}>Out</button>
      </div>

      {/* Sidebar overlay on mobile */}
      {sidebarOpen && <div style={S.overlay} onClick={() => setSidebarOpen(false)} />}

      <div style={S.layout}>
        {/* Sidebar */}
        <aside className={`admin-sidebar${sidebarOpen ? ' open' : ''}`} style={{ ...S.sidebar }}>
          <div style={S.sidebarHead}>
            <div style={S.logo}>QuickSign</div>
            <div style={S.badge}>ADMIN</div>
          </div>
          <nav style={S.nav}>
            {navItems.map(item => (
              <button key={item.id}
                style={{ ...S.navItem, ...(view===item.id ? S.navActive : {}) }}
                onClick={() => handleNav(item.id)}>
                <span>{item.icon}</span><span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div style={S.sidebarFoot}>
            <div style={S.adminInfo}>
              <div style={S.adminAv}>{user.full_name?.[0]?.toUpperCase()}</div>
              <div>
                <div style={{fontSize:13,fontWeight:600,color:'#fff'}}>{user.full_name}</div>
                <div style={{fontSize:11,color:'rgba(255,255,255,0.55)'}}>{user.email}</div>
              </div>
            </div>
            <button style={S.signoutBtn} onClick={handleSignout}>Sign out</button>
          </div>
        </aside>

        {/* Main */}
        <main className="admin-main" style={S.main}>
          {msg.text && (
            <div style={{ ...S.toast,
              background: msg.type==='error' ? '#fef2f2' : '#f0fdf4',
              borderColor: msg.type==='error' ? '#fca5a5' : '#86efac',
              color: msg.type==='error' ? '#dc2626' : '#16a34a' }}>
              {msg.text}
            </div>
          )}

          {/* OVERVIEW */}
          {view==='overview' && (
            <div>
              <h1 style={S.pageTitle}>Admin Overview</h1>
              <p style={S.pageSub}>Welcome back, {user.full_name}</p>
              <div style={S.statsGrid}>
                {[
                  { label:'Total Users', val:users.length, icon:'👥', color:'#534AB7' },
                  { label:'Employees',   val:roleCounts['Employee']??0, icon:'👔', color:'#0ea573' },
                  { label:'Admins',      val:roleCounts['Admin']??0,    icon:'🛡️', color:'#f59e0b' },
                  { label:'Members',     val:roleCounts['User']??0,     icon:'🧑', color:'#3b82f6' },
                ].map(s => (
                  <div style={S.statCard} key={s.label}>
                    <div style={{fontSize:28,marginBottom:6}}>{s.icon}</div>
                    <div style={{...S.statVal,color:s.color}}>{s.val}</div>
                    <div style={S.statLabel}>{s.label}</div>
                  </div>
                ))}
              </div>
              <div style={S.actionGrid}>
                <div style={S.actionCard} onClick={() => handleNav('create')}>
                  <div style={{fontSize:28}}>➕</div>
                  <div><div style={S.actionTitle}>Create Account</div><div style={S.actionDesc}>Add Employee or Admin</div></div>
                </div>
                <div style={S.actionCard} onClick={() => handleNav('users')}>
                  <div style={{fontSize:28}}>👥</div>
                  <div><div style={S.actionTitle}>Manage Users</div><div style={S.actionDesc}>View and manage accounts</div></div>
                </div>
              </div>
            </div>
          )}

          {/* CREATE */}
          {view==='create' && (
            <div>
              <h1 style={S.pageTitle}>Create Account</h1>
              <p style={S.pageSub}>Create Employee or Admin — pre-verified, no OTP needed</p>
              <div style={S.formCard}>
                <form onSubmit={handleCreate}>
                  <div style={S.formGrid}>
                    {[
                      { label:'Full Name', key:'full_name', placeholder:'Jane Smith' },
                      { label:'Email',     key:'email',     placeholder:'jane@quicksign.com', type:'email' },
                      { label:'Phone',     key:'phone',     placeholder:'+15550001111' },
                      { label:'Password',  key:'password',  placeholder:'Min. 8 characters', type:'password' },
                    ].map(f => (
                      <div style={{marginBottom:14}} key={f.key}>
                        <label style={S.fLabel}>{f.label}</label>
                        <input style={S.fInput} type={f.type||'text'} placeholder={f.placeholder}
                          value={form[f.key]}
                          onChange={e => setForm(p=>({...p,[f.key]:e.target.value}))} />
                      </div>
                    ))}
                  </div>
                  <div style={{marginBottom:14}}>
                    <label style={S.fLabel}>Role</label>
                    <div style={S.roleGrid}>
                      {['Employee','Admin'].map(r => (
                        <label key={r} style={{...S.roleOpt,...(form.role===r?S.roleOptActive:{})}}>
                          <input type="radio" name="role" value={r} checked={form.role===r}
                            onChange={() => setForm(p=>({...p,role:r}))} style={{display:'none'}} />
                          <span style={{fontSize:18}}>{r==='Employee'?'👔':'🛡️'}</span>
                          <span style={{fontWeight:600}}>{r}</span>
                          <span style={{fontSize:11,color:'#888'}}>{r==='Employee'?'Staff access':'Full admin access'}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {formError && <p style={{color:'#dc2626',fontSize:13,marginBottom:12}}>{formError}</p>}
                  <button style={S.submitBtn} type="submit" disabled={formLoading}>
                    {formLoading ? 'Creating…' : `Create ${form.role} Account`}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* USERS */}
          {view==='users' && (
            <div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20,flexWrap:'wrap',gap:12}}>
                <div>
                  <h1 style={S.pageTitle}>All Users</h1>
                  <p style={S.pageSub}>{users.length} accounts total</p>
                </div>
                <button style={S.refreshBtn} onClick={loadUsers}>↻ Refresh</button>
              </div>
              {usersLoading ? (
                <div style={S.empty}>Loading users…</div>
              ) : users.length===0 ? (
                <div style={S.empty}>No users found</div>
              ) : (
                <>
                  {/* Desktop table */}
                  <div style={S.tableWrap} className="admin-table-wrap">
                    <table style={S.table}>
                      <thead>
                        <tr style={S.thead}>
                          {['Name','Email','Phone','Role','Email ✓','Phone ✓','Joined',''].map(h => (
                            <th key={h} style={S.th}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u,i) => (
                          <tr key={u.id} style={{...S.tr,background:i%2===0?'#fff':'#fafafa'}}>
                            <td style={S.td}>
                              <div style={{display:'flex',alignItems:'center',gap:8}}>
                                <div style={{...S.miniAv,background:u.role==='Admin'?'#f59e0b':u.role==='Employee'?'#0ea573':'#534AB7'}}>
                                  {u.full_name?.[0]?.toUpperCase()}
                                </div>
                                <span style={{fontSize:13,fontWeight:500}}>{u.full_name}</span>
                              </div>
                            </td>
                            <td style={S.td}>{u.email}</td>
                            <td style={S.td}>{u.phone}</td>
                            <td style={S.td}>
                              <span style={{...S.pill,background:u.role==='Admin'?'#fef3c7':u.role==='Employee'?'#d1fae5':'#ede9fe',color:u.role==='Admin'?'#b45309':u.role==='Employee'?'#065f46':'#4c1d95'}}>
                                {u.role}
                              </span>
                            </td>
                            <td style={S.td}><span style={{color:u.email_verified?'#16a34a':'#dc2626',fontSize:12}}>{u.email_verified?'✓':'✗'}</span></td>
                            <td style={S.td}><span style={{color:u.phone_verified?'#16a34a':'#dc2626',fontSize:12}}>{u.phone_verified?'✓':'✗'}</span></td>
                            <td style={S.td}>{new Date(u.created_at).toLocaleDateString()}</td>
                            <td style={S.td}>
                              {u.id!==user.id && (
                                <button style={S.delBtn} onClick={()=>handleDelete(u.id,u.full_name)}>Delete</button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="admin-cards">
                    {users.map(u => (
                      <div style={S.userCard} key={u.id}>
                        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                          <div style={{display:'flex',alignItems:'center',gap:10}}>
                            <div style={{...S.miniAv,width:36,height:36,fontSize:15,background:u.role==='Admin'?'#f59e0b':u.role==='Employee'?'#0ea573':'#534AB7'}}>
                              {u.full_name?.[0]?.toUpperCase()}
                            </div>
                            <div>
                              <div style={{fontWeight:600,fontSize:14}}>{u.full_name}</div>
                              <span style={{...S.pill,background:u.role==='Admin'?'#fef3c7':u.role==='Employee'?'#d1fae5':'#ede9fe',color:u.role==='Admin'?'#b45309':u.role==='Employee'?'#065f46':'#4c1d95'}}>{u.role}</span>
                            </div>
                          </div>
                          {u.id!==user.id && <button style={S.delBtn} onClick={()=>handleDelete(u.id,u.full_name)}>Delete</button>}
                        </div>
                        <div style={{fontSize:12,color:'#555',display:'flex',flexDirection:'column',gap:3}}>
                          <span>📧 {u.email} {u.email_verified?'✓':''}</span>
                          <span>📱 {u.phone} {u.phone_verified?'✓':''}</span>
                          <span>📅 {new Date(u.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>

      <style>{`
        ${BASE_CSS}
        * { box-sizing: border-box; }
        .admin-table-wrap { display: block; }
        .admin-cards      { display: none; }
        @media (max-width: 768px) {
          .admin-sidebar { position: fixed; top:54px; left:0; height: calc(100vh - 54px); z-index:1060; transform: translateX(-110%); transition: transform 0.3s; }
          .admin-sidebar.open { transform: translateX(0); }
          .admin-main { padding: 80px 16px 24px !important; }
        }
        @media (max-width: 700px) {
          .admin-table-wrap { display: none; }
          .admin-cards      { display: flex; flex-direction: column; gap: 12px; }
        }
      `}</style>
    </>
  );
}

function FormField({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display:'block', fontSize:11, fontWeight:600, color:'#555', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.04em' }}>{label}</label>
      {children}
    </div>
  );
}

const S = {
  loading:     { display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', fontFamily:'system-ui' },
  mobileBar:   { display:'flex', position:'fixed', top:0, left:0, width:'100%', height:54, background:'#1e1b4b', zIndex:1100, alignItems:'center', justifyContent:'space-between', padding:'0 16px' },
  mobileMenuBtn:{ background:'none', border:'none', color:'#fff', fontSize:22, cursor:'pointer' },
  mobileLogo:  { color:'#fff', fontWeight:700, fontSize:18, fontFamily:'system-ui' },
  mobileSignout:{ background:'none', border:'1px solid rgba(255,255,255,0.3)', color:'#fff', fontSize:12, borderRadius:6, padding:'4px 10px', cursor:'pointer' },
  overlay:     { position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:1050 },
  layout:      { display:'flex', minHeight:'100vh', fontFamily:'system-ui,sans-serif' },
  sidebar:     { width:240, background:'#1e1b4b', display:'flex', flexDirection:'column', flexShrink:0, transition:'transform 0.3s' },
  sidebarOpen: { transform:'translateX(0) !important' },
  sidebarHead: { padding:'24px 20px 16px', borderBottom:'1px solid rgba(255,255,255,0.1)' },
  logo:        { fontSize:20, fontWeight:800, color:'#fff' },
  badge:       { marginTop:4, display:'inline-block', background:'#f59e0b', color:'#1a1a1a', fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:10 },
  nav:         { flex:1, padding:'14px 10px', display:'flex', flexDirection:'column', gap:4 },
  navItem:     { display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, border:'none', background:'none', color:'rgba(255,255,255,0.65)', fontSize:14, cursor:'pointer', textAlign:'left', width:'100%' },
  navActive:   { background:'rgba(255,255,255,0.12)', color:'#fff' },
  sidebarFoot: { padding:'14px 18px', borderTop:'1px solid rgba(255,255,255,0.1)' },
  adminInfo:   { display:'flex', alignItems:'center', gap:10, marginBottom:10 },
  adminAv:     { width:34, height:34, borderRadius:'50%', background:'#534AB7', color:'#fff', fontSize:15, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 },
  signoutBtn:  { width:'100%', padding:8, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.15)', color:'rgba(255,255,255,0.7)', borderRadius:8, fontSize:12, cursor:'pointer' },
  main:        { flex:1, background:'#f5f5f3', padding:'32px 28px', overflowY:'auto' },
  pageTitle:   { fontSize:22, fontWeight:700, color:'#1a1a1a', margin:'0 0 4px' },
  pageSub:     { fontSize:13, color:'#888', margin:'0 0 24px' },
  toast:       { padding:'12px 16px', borderRadius:10, border:'1px solid', fontSize:13, marginBottom:18 },
  statsGrid:   { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:14, marginBottom:24 },
  statCard:    { background:'#fff', borderRadius:14, padding:'18px', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' },
  statVal:     { fontSize:26, fontWeight:700, lineHeight:1 },
  statLabel:   { fontSize:11, color:'#888', marginTop:4 },
  actionGrid:  { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:14 },
  actionCard:  { background:'#fff', borderRadius:14, padding:'18px', cursor:'pointer', display:'flex', gap:14, alignItems:'center', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' },
  actionTitle: { fontSize:14, fontWeight:600, color:'#1a1a1a' },
  actionDesc:  { fontSize:12, color:'#888', marginTop:2 },
  formCard:    { background:'#fff', borderRadius:16, padding:'24px', maxWidth:640, boxShadow:'0 1px 6px rgba(0,0,0,0.06)' },
  formGrid:    { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:'0 16px' },
  fLabel:      { display:'block', fontSize:11, fontWeight:600, color:'#555', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.04em' },
  fInput:      { width:'100%', padding:'10px 12px', borderRadius:8, border:'1px solid #ddd', fontSize:14, outline:'none', fontFamily:'system-ui' },
  roleGrid:    { display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 },
  roleOpt:     { display:'flex', flexDirection:'column', gap:4, padding:'12px', borderRadius:10, border:'2px solid #eee', cursor:'pointer', alignItems:'center', textAlign:'center' },
  roleOptActive:{ border:'2px solid #534AB7', background:'#f5f3ff' },
  submitBtn:   { width:'100%', padding:12, background:'#534AB7', color:'#fff', border:'none', borderRadius:10, fontSize:14, fontWeight:600, cursor:'pointer', marginTop:6 },
  tableWrap:   { background:'#fff', borderRadius:14, overflow:'auto', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' },
  table:       { width:'100%', borderCollapse:'collapse', minWidth:640 },
  thead:       { background:'#f8f8f8' },
  th:          { padding:'11px 13px', textAlign:'left', fontSize:11, fontWeight:600, color:'#888', textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap' },
  tr:          { borderBottom:'1px solid #f0f0f0' },
  td:          { padding:'11px 13px', fontSize:13 },
  empty:       { textAlign:'center', padding:40, color:'#888', background:'#fff', borderRadius:14 },
  miniAv:      { width:28, height:28, borderRadius:'50%', color:'#fff', fontSize:12, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 },
  pill:        { padding:'3px 9px', borderRadius:12, fontSize:11, fontWeight:600 },
  delBtn:      { padding:'4px 10px', background:'none', border:'1px solid #fca5a5', color:'#dc2626', borderRadius:6, fontSize:11, cursor:'pointer' },
  refreshBtn:  { padding:'8px 16px', background:'#fff', border:'1px solid #ddd', borderRadius:8, fontSize:13, cursor:'pointer', color:'#555' },
  userCard:    { background:'#fff', borderRadius:14, padding:'16px', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' },
};
