import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function OwnerDashboard({ token }) {
  const [data, setData] = useState({ averageRating: '0.0', users: [] });
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [sortConfig, setSortConfig] = useState({ field: 'name', order: 'asc' });

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/owner/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Sorting Logic for User List (As per Additional Notes in Instructions)
      let usersList = Array.isArray(res.data.users) ? res.data.users : [];
      
      setData({ averageRating: res.data.averageRating, users: usersList });
    } catch (err) {
      setError(err.response?.data?.error || 'Dashboard load failed');
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  // Sorting function for the table
  const handleSort = (field) => {
    let order = 'asc';
    if (sortConfig.field === field && sortConfig.order === 'asc') {
      order = 'desc';
    }
    setSortConfig({ field, order });

    const sortedUsers = [...data.users].sort((a, b) => {
      if (a[field] < b[field]) return order === 'asc' ? -1 : 1;
      if (a[field] > b[field]) return order === 'asc' ? 1 : -1;
      return 0;
    });
    setData({ ...data, users: sortedUsers });
  };

  const handlePasswordUpdate = async () => {
    // Exact Validation as per Instructions
    const passRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;
    if (!passRegex.test(newPassword)) {
      alert("Validation Error: Password 8-16 chars ka ho, 1 Uppercase aur 1 Special character hona chahiye.");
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

  // Modern UI Styles
  const s = {
    page: { padding: '30px', background: '#f8fafc', minHeight: '100vh', fontFamily: '"Inter", sans-serif' },
    card: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', marginBottom: '25px' },
    header: { fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '20px' },
    ratingBox: { 
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
      padding: '30px', borderRadius: '12px', color: '#fff', textAlign: 'center', 
      display: 'inline-block', minWidth: '250px', marginBottom: '30px', boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.2)' 
    },
    input: { width: '300px', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', marginRight: '10px', fontSize: '14px' },
    btn: { padding: '12px 24px', borderRadius: '8px', border: 'none', color: '#fff', fontWeight: '600', cursor: 'pointer', background: '#ef4444' },
    table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: '12px', overflow: 'hidden' },
    th: { background: '#f8fafc', padding: '15px', textAlign: 'left', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', cursor: 'pointer', borderBottom: '2px solid #e2e8f0' },
    td: { padding: '15px', borderBottom: '1px solid #f1f5f9', color: '#1e293b', fontSize: '14px' }
  };

  return (
    <div style={s.page}>
      <h1 style={s.header}>Store Owner Insights</h1>

      {error && <p style={{ color: '#dc2626', fontWeight: '500' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        
        {/* AVERAGE RATING DISPLAY */}
        <div style={s.ratingBox}>
            <p style={{ margin: 0, opacity: 0.9, fontSize: '14px', textTransform: 'uppercase' }}>Store Average Rating</p>
            <h2 style={{ fontSize: '48px', margin: '10px 0' }}>{data.averageRating} <span style={{fontSize: '24px'}}>⭐</span></h2>
            <p style={{ margin: 0, fontSize: '13px' }}>Based on recent user submissions</p>
        </div>

        {/* PASSWORD UPDATE SECTION */}
        <div style={{ ...s.card, flex: 1, minWidth: '400px' }}>
          <h3 style={{ marginTop: 0, color: '#334155', fontSize: '18px' }}>Security Settings</h3>
          <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '15px' }}>Update your account password regularly to stay secure.</p>
          <div style={{ display: 'flex' }}>
            <input 
              type="password" 
              placeholder="Enter New Password" 
              style={s.input} 
              value={newPassword} 
              onChange={e => setNewPassword(e.target.value)} 
            />
            <button onClick={handlePasswordUpdate} style={s.btn}>Update Password</button>
          </div>
        </div>
      </div>

      {/* RATED USERS TABLE */}
      <div style={s.card}>
        <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#334155' }}>Users Feedback List</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th} onClick={() => handleSort('name')}>
                  User Name {sortConfig.field === 'name' ? (sortConfig.order === 'asc' ? '↑' : '↓') : '↕'}
                </th>
                <th style={s.th} onClick={() => handleSort('email')}>
                  User Email {sortConfig.field === 'email' ? (sortConfig.order === 'asc' ? '↑' : '↓') : '↕'}
                </th>
                <th style={s.th} onClick={() => handleSort('rating_value')}>
                  Submitted Rating {sortConfig.field === 'rating_value' ? (sortConfig.order === 'asc' ? '↑' : '↓') : '↕'}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.users.length === 0 ? (
                <tr><td colSpan="3" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>No ratings submitted for your store yet.</td></tr>
              ) : (
                data.users.map((u, idx) => (
                  <tr key={idx}>
                    <td style={s.td}>{u.name}</td>
                    <td style={s.td}>{u.email}</td>
                    <td style={s.td}>
                        <div style={{
                            display: 'inline-block', padding: '4px 12px', background: '#fef3c7', 
                            color: '#92400e', borderRadius: '20px', fontWeight: '700'
                        }}>
                            {u.rating_value} ⭐
                        </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}