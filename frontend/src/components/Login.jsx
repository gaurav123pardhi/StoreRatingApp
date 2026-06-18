import React, { useState } from 'react';
import axios from 'axios';

export default function Login({ setToken, setRole, switchToSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      setToken(res.data.token);
      setRole(res.data.role);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '90vh',
      background: '#f4f6f9',
      fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    }}>
      {/* Premium Login Card */}
      <div style={{
        width: '100%',
        maxWidth: '420px',
        background: '#ffffff',
        padding: '35px',
        borderRadius: '12px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
        border: '1px solid #e1e4e8'
      }}>
        
        {/* Main Heading Requested */}
        <h1 style={{
          textAlign: 'center',
          color: '#212529',
          fontSize: '28px',
          fontWeight: '600',
          margin: '0 0 8px 0'
        }}>
          Login Page
        </h1>
        
        <p style={{
          textAlign: 'center',
          color: '#6c757d',
          fontSize: '14px',
          margin: '0 0 25px 0'
        }}>
          Sign in to access your dashboard
        </p>

        {error && (
          <div style={{
            background: '#fff5f5',
            color: '#e53e3e',
            padding: '12px',
            borderRadius: '6px',
            fontSize: '14px',
            marginBottom: '20px',
            border: '1px solid #fed7d7',
            textAlign: 'center',
            fontWeight: '500'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          {/* Email Input Field */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#495057'
            }}>
              Email Address
            </label>
            <input 
              type="email" 
              placeholder="Enter your email"
              style={{
                width: '100%',
                padding: '11px 14px',
                fontSize: '15px',
                borderRadius: '6px',
                border: '1px solid #ced4da',
                backgroundColor: '#fff',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s'
              }} 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
          </div>

          {/* Password Input Field */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#495057'
            }}>
              Password
            </label>
            <input 
              type="password" 
              placeholder="Enter your password"
              style={{
                width: '100%',
                padding: '11px 14px',
                fontSize: '15px',
                borderRadius: '6px',
                border: '1px solid #ced4da',
                backgroundColor: '#fff',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s'
              }} 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '16px',
              fontWeight: '600',
              background: '#007bff',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0, 123, 255, 0.15)',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.target.style.background = '#0069d9'}
            onMouseOut={(e) => e.target.style.background = '#007bff'}
          >
            Sign In
          </button>
        </form>

        {/* Signup Redirect Footer */}
        <div style={{
          marginTop: '25px',
          paddingTop: '20px',
          borderTop: '1px solid #eee',
          textAlign: 'center',
          fontSize: '14px',
          color: '#6c757d'
        }}>
          New User?{' '}
          <button 
            onClick={switchToSignup} 
            style={{
              background: 'none',
              border: 'none',
              color: '#007bff',
              fontWeight: '600',
              cursor: 'pointer',
              padding: '0',
              textDecoration: 'none'
            }}
            onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
            onMouseOut={(e) => e.target.style.textDecoration = 'none'}
          >
            Sign Up Here
          </button>
        </div>

      </div>
    </div>
  );
}