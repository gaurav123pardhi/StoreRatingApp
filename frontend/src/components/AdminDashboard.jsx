import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function AdminDashboard({ token }) {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);
  
  // Filters & Sorting States
  const [searchStore, setSearchStore] = useState('');
  const [sortStore, setSortStore] = useState({ field: 'name', order: 'asc' });
  const [searchUser, setSearchUser] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortUser, setSortUser] = useState({ field: 'name', order: 'asc' });

  // Form States
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', address: '', role: 'Normal User' });
  const [storeForm, setStoreForm] = useState({ name: '', email: '', address: '', owner_id: '' });

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/dashboard', { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setStats(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchStores = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/stores?search=${searchStore}&sortBy=${sortStore.field}&order=${sortStore.order}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStores(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/users?search=${searchUser}&role=${roleFilter}&sortBy=${sortUser.field}&order=${sortUser.order}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchStats(); }, []);
  useEffect(() => { fetchStores(); }, [searchStore, sortStore]);
  useEffect(() => { fetchUsers(); }, [searchUser, roleFilter, sortUser]);

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (userForm.name.length < 20 || userForm.name.length > 60) {
      alert("Validation Error: Name strictly 20-60 characters hona chahiye!"); return;
    }
    try {
      await axios.post('http://localhost:5000/api/admin/add-user', userForm, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      alert('User Added Successfully');
      fetchUsers(); fetchStats();
    } catch (err) { alert(err.response?.data?.error); }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    if (storeForm.name.length < 20 || storeForm.name.length > 60) {
      alert("Validation Error: Store Name strictly 20-60 characters hona chahiye!"); return;
    }
    try {
      await axios.post('http://localhost:5000/api/admin/add-store', storeForm, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      alert('Store Added Successfully');
      fetchStores(); fetchStats();
    } catch (err) { alert(err.response?.data?.error); }
  };

  const toggleSortStore = (field) => {
    setSortStore({ field, order: sortStore.field === field && sortStore.order === 'asc' ? 'desc' : 'asc' });
  };

  const toggleSortUser = (field) => {
    setSortUser({ field, order: sortUser.field === field && sortUser.order === 'asc' ? 'desc' : 'asc' });
  };

  // Modern UI Inline Styles
  const s = {
    page: { padding: '30px', background: '#f1f5f9', minHeight: '100vh', fontFamily: '"Inter", sans-serif' },
    card: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', marginBottom: '30px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' },
    statCard: { background: '#fff', padding: '20px', borderRadius: '12px', borderLeft: '5px solid #4f46e5', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
    formWrapper: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '30px' },
    input: { width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontSize: '14px' },
    btn: { padding: '12px 24px', borderRadius: '8px', border: 'none', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '14px', transition: '0.3s' },
    table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
    th: { textAlign: 'left', padding: '15px', background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', borderBottom: '2px solid #e2e8f0' },
    td: { padding: '15px', borderBottom: '1px solid #f1f5f9', color: '#1e293b', fontSize: '14px' },
    badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }
  };

  return (
    <div style={s.page}>
      <h1 style={{ fontSize: '26px', color: '#0f172a', marginBottom: '25px', fontWeight: '700' }}>Admin Dashboard Overview</h1>

      {/* STATS SECTION */}
      <div style={s.grid}>
        <div style={s.statCard}>
          <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>Total Platform Users</p>
          <h2 style={{ fontSize: '28px', margin: '5px 0 0 0', color: '#1e293b' }}>{stats.totalUsers}</h2>
        </div>
        <div style={{ ...s.statCard, borderLeftColor: '#10b981' }}>
          <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>Registered Stores</p>
          <h2 style={{ fontSize: '28px', margin: '5px 0 0 0', color: '#1e293b' }}>{stats.totalStores}</h2>
        </div>
        <div style={{ ...s.statCard, borderLeftColor: '#f59e0b' }}>
          <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>Total Ratings Submitted</p>
          <h2 style={{ fontSize: '28px', margin: '5px 0 0 0', color: '#1e293b' }}>{stats.totalRatings}</h2>
        </div>
      </div>

      {/* FORMS SECTION */}
      <div style={s.formWrapper}>
        <div style={s.card}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '18px' }}>Add System User</h3>
          <form onSubmit={handleAddUser}>
            <input style={s.input} type="text" placeholder="Full Name (20-60 chars)" onChange={e => setUserForm({...userForm, name: e.target.value})} required />
            <input style={s.input} type="email" placeholder="Email Address" onChange={e => setUserForm({...userForm, email: e.target.value})} required />
            <input style={s.input} type="password" placeholder="Password (8-16 chars, 1 Upper, 1 Special)" onChange={e => setUserForm({...userForm, password: e.target.value})} required />
            <input style={s.input} type="text" placeholder="Address (Max 400 chars)" onChange={e => setUserForm({...userForm, address: e.target.value})} required />
            <select style={s.input} onChange={e => setUserForm({...userForm, role: e.target.value})}>
              <option value="Normal User">Normal User</option>
              <option value="System Administrator">System Administrator</option>
              <option value="Store Owner">Store Owner</option>
            </select>
            <button style={{ ...s.btn, background: '#4f46e5', width: '100%' }}>Create Account</button>
          </form>
        </div>

        <div style={s.card}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '18px' }}>Register New Store</h3>
          <form onSubmit={handleAddStore}>
            <input style={s.input} type="text" placeholder="Store Name (20-60 chars)" onChange={e => setStoreForm({...storeForm, name: e.target.value})} required />
            <input style={s.input} type="email" placeholder="Store Email" onChange={e => setStoreForm({...storeForm, email: e.target.value})} required />
            <input style={s.input} type="text" placeholder="Store Address" onChange={e => setStoreForm({...storeForm, address: e.target.value})} required />
            <input style={s.input} type="number" placeholder="Owner User ID (Optional)" onChange={e => setStoreForm({...storeForm, owner_id: e.target.value})} />
            <button style={{ ...s.btn, background: '#10b981', width: '100%' }}>Register Store</button>
          </form>
        </div>
      </div>

      {/* STORE LISTINGS */}
      <div style={s.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ margin: 0 }}>Store Listings</h3>
          <input 
            type="text" 
            placeholder="Search stores..." 
            style={{ ...s.input, width: '300px', marginBottom: 0 }} 
            onChange={e => setSearchStore(e.target.value)} 
          />
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th} onClick={() => toggleSortStore('name')}>Store Name {sortStore.field === 'name' ? (sortStore.order === 'asc' ? '↑' : '↓') : '↕'}</th>
                <th style={s.th} onClick={() => toggleSortStore('email')}>Email Address {sortStore.field === 'email' ? (sortStore.order === 'asc' ? '↑' : '↓') : '↕'}</th>
                <th style={s.th} onClick={() => toggleSortStore('address')}>Address {sortStore.field === 'address' ? (sortStore.order === 'asc' ? '↑' : '↓') : '↕'}</th>
                <th style={s.th} onClick={() => toggleSortStore('rating')}>Overall Rating {sortStore.field === 'rating' ? (sortStore.order === 'asc' ? '↑' : '↓') : '↕'}</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((st, i) => (
                <tr key={i}>
                  <td style={s.td}>{st.name}</td>
                  <td style={s.td}>{st.email}</td>
                  <td style={s.td}>{st.address}</td>
                  <td style={{ ...s.td, fontWeight: '700', color: '#f59e0b' }}>{Number(st.rating).toFixed(1)} ⭐</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* USER LISTINGS */}
<div style={s.card}>
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
    <h3 style={{ margin: 0 }}>User & Staff Directory</h3>
    <div style={{ display: 'flex', gap: '10px' }}>
      <input 
        type="text" 
        placeholder="Search users..." 
        style={{ ...s.input, width: '250px', marginBottom: 0 }} 
        onChange={e => setSearchUser(e.target.value)} 
      />
      <select 
        style={{ ...s.input, width: '150px', marginBottom: 0 }}
        onChange={e => setRoleFilter(e.target.value)}
      >
        <option value="">All Roles</option>
        <option value="System Administrator">Admin</option>
        <option value="Normal User">Normal User</option>
        <option value="Store Owner">Store Owner</option>
      </select>
    </div>
  </div>
  <div style={{ overflowX: 'auto' }}>
    <table style={s.table}>
      <thead>
        <tr>
          {/* Naya ID Header */}
          <th style={s.th} onClick={() => toggleSortUser('id')}>ID {sortUser.field === 'id' ? (sortUser.order === 'asc' ? '↑' : '↓') : '↕'}</th>
          <th style={s.th} onClick={() => toggleSortUser('name')}>Name {sortUser.field === 'name' ? (sortUser.order === 'asc' ? '↑' : '↓') : '↕'}</th>
          <th style={s.th} onClick={() => toggleSortUser('email')}>Email Address {sortUser.field === 'email' ? (sortUser.order === 'asc' ? '↑' : '↓') : '↕'}</th>
          <th style={s.th} onClick={() => toggleSortUser('address')}>Physical Address {sortUser.field === 'address' ? (sortUser.order === 'asc' ? '↑' : '↓') : '↕'}</th>
          <th style={s.th} onClick={() => toggleSortUser('role')}>User Role {sortUser.field === 'role' ? (sortUser.order === 'asc' ? '↑' : '↓') : '↕'}</th>
          <th style={s.th}>Rating (If Owner)</th>
        </tr>
      </thead>
      <tbody>
        {users.map((u, i) => (
          <tr key={i}>
            {/* Naya ID Data Column */}
            <td style={{ ...s.td, fontWeight: 'bold', color: '#64748b' }}>{u.id}</td>
            <td style={s.td}>{u.name}</td>
            <td style={s.td}>{u.email}</td>
            <td style={s.td}>{u.address}</td>
            <td style={s.td}>
              <span style={{ 
                ...s.badge, 
                background: u.role === 'System Administrator' ? '#fee2e2' : u.role === 'Store Owner' ? '#fef3c7' : '#dcfce7',
                color: u.role === 'System Administrator' ? '#991b1b' : u.role === 'Store Owner' ? '#92400e' : '#15803d'
              }}>
                {u.role}
              </span>
            </td>
            <td style={s.td}>{u.role === 'Store Owner' ? <strong>{Number(u.owner_store_rating).toFixed(1)} ⭐</strong> : <span style={{color:'#cbd5e1'}}>N/A</span>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>
    </div>
  );
}