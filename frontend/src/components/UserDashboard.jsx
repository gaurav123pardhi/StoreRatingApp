import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function UserDashboard({ token }) {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [sortConfig, setSortConfig] = useState({ field: 'name', order: 'asc' });

  // Fetch stores with search filter
  const fetchStores = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/user/stores?search=${search}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let data = res.data;
      
      // Sorting Logic (As per Additional Notes in Instructions)
      data.sort((a, b) => {
        let valA = a[sortConfig.field];
        let valB = b[sortConfig.field];
        if (sortConfig.field === 'overall_rating') {
            valA = Number(valA);
            valB = Number(valB);
        }
        if (valA < valB) return sortConfig.order === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.order === 'asc' ? 1 : -1;
        return 0;
      });

      setStores(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchStores(); }, [search, sortConfig]);

  const handleRate = async (storeId, val) => {
    try {
      await axios.post('http://localhost:5000/api/user/rate', 
        { store_id: storeId, rating_value: val },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchStores(); // Refresh to show modified rating
    } catch (err) { alert(err.response?.data?.error); }
  };

  const handlePasswordUpdate = async () => {
    // Strict Validation as per Instructions
    const passRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;
    if (!passRegex.test(newPassword)) {
      alert("Validation Error: Password 8-16 chars ka ho, aur usme kam se kam 1 Uppercase aur 1 Special character hona chahiye.");
      return;
    }
    try {
      const res = await axios.put('http://localhost:5000/api/auth/update-password', { newPassword }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(res.data.message);
      setNewPassword('');
    } catch (err) { alert(err.response?.data?.error); }
  };

  const toggleSort = (field) => {
    setSortConfig({ field, order: sortConfig.field === field && sortConfig.order === 'asc' ? 'desc' : 'asc' });
  };

  // Modern UI Inline Styles
  const s = {
    page: { padding: '30px', background: '#f8fafc', minHeight: '100vh', fontFamily: '"Inter", sans-serif' },
    header: { fontSize: '26px', fontWeight: '700', color: '#1e293b', marginBottom: '25px' },
    card: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', marginBottom: '30px' },
    searchBar: { width: '100%', padding: '14px 45px 14px 15px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', marginBottom: '25px', boxSizing: 'border-box', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)' },
    table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' },
    th: { background: '#f1f5f9', padding: '15px', textAlign: 'left', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', borderBottom: '2px solid #e2e8f0' },
    td: { padding: '15px', borderBottom: '1px solid #f1f5f9', color: '#1e293b', fontSize: '14px' },
    starBtn: (active) => ({ padding: '6px 10px', margin: '0 3px', borderRadius: '6px', border: '1px solid #e2e8f0', background: active ? '#4f46e5' : '#fff', color: active ? '#fff' : '#64748b', cursor: 'pointer', fontWeight: '600', transition: '0.2s' }),
    input: { padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', marginRight: '10px', width: '250px' },
    btn: { padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#4f46e5', color: '#fff', fontWeight: '600', cursor: 'pointer' }
  };

  return (
    <div style={s.page}>
      <h1 style={s.header}>Welcome to Store Ratings</h1>

      {/* PASSWORD UPDATE SECTION */}
      <div style={s.card}>
        <h3 style={{ marginTop: 0, fontSize: '18px', color: '#334155' }}>Account Security</h3>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '15px' }}>Change your password below if needed (8-16 chars, 1 Upper, 1 Special character).</p>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <input 
            type="password" 
            placeholder="New Password" 
            style={s.input} 
            value={newPassword} 
            onChange={e => setNewPassword(e.target.value)} 
          />
          <button onClick={handlePasswordUpdate} style={s.btn}>Update Password</button>
        </div>
      </div>

      {/* SEARCH SECTION */}
      <div style={{ position: 'relative' }}>
        <input 
          type="text" 
          placeholder="🔍 Search stores by Name or Physical Address..." 
          style={s.searchBar} 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
        />
      </div>

      {/* STORES TABLE */}
      <div style={{ ...s.card, padding: 0 }}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th} onClick={() => toggleSort('name')}>Store Name {sortConfig.field === 'name' ? (sortConfig.order === 'asc' ? '↑' : '↓') : '↕'}</th>
              <th style={s.th} onClick={() => toggleSort('address')}>Physical Address {sortConfig.field === 'address' ? (sortConfig.order === 'asc' ? '↑' : '↓') : '↕'}</th>
              <th style={s.th} onClick={() => toggleSort('overall_rating')}>Overall Rating {sortConfig.field === 'overall_rating' ? (sortConfig.order === 'asc' ? '↑' : '↓') : '↕'}</th>
              <th style={s.th}>Your Status</th>
              <th style={{ ...s.th, textAlign: 'center' }}>Submit / Modify Rating</th>
            </tr>
          </thead>
          <tbody>
            {stores.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>No stores found matching your search.</td></tr>
            ) : (
              stores.map(store => (
                <tr key={store.id}>
                  <td style={s.td}><strong>{store.name}</strong></td>
                  <td style={s.td}>{store.address}</td>
                  <td style={s.td}>
                    <span style={{ color: '#f59e0b', fontWeight: '700' }}>{Number(store.overall_rating).toFixed(1)} ⭐</span>
                  </td>
                  <td style={s.td}>
                    {store.user_submitted_rating ? (
                      <span style={{ padding: '4px 10px', background: '#dcfce7', color: '#15803d', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                        Rated: {store.user_submitted_rating} ⭐
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: '12px' }}>Not Rated Yet</span>
                    )}
                  </td>
                  <td style={{ ...s.td, textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      {[1, 2, 3, 4, 5].map(num => (
                        <button 
                          key={num} 
                          onClick={() => handleRate(store.id, num)} 
                          style={s.starBtn(store.user_submitted_rating === num)}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}