import React, { useState } from 'react';
import Login from './components/Login';
import Signup from './components/Signup';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import OwnerDashboard from './components/OwnerDashboard';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [role, setRole] = useState(localStorage.getItem('role') || null);
  const [isSignup, setIsSignup] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setRole(null);
  };

  if (!token) {
    return isSignup ? (
      <Signup switchToLogin={() => setIsSignup(false)} />
    ) : (
      <Login setToken={setToken} setRole={setRole} switchToSignup={() => setIsSignup(true)} />
    );
  }

  return (
    <div>
      {/* Top Navbar Header */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', background: '#343a40', color: '#fff' }}>
        <h2 style={{ margin: 0 }}>Store Rating Web Application</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span>Role Assigned: <strong>{role}</strong></span>
          <button onClick={handleLogout} style={{ padding: '6px 12px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
        </div>
      </nav>

      {/* Role Based Rendering */}
      {role === 'System Administrator' && <AdminDashboard token={token} />}
      {role === 'Normal User' && <UserDashboard token={token} />}
      {role === 'Store Owner' && <OwnerDashboard token={token} />}
    </div>
  );
}

export default App;
