import React, { useState } from 'react';
import axios from 'axios';

export default function Signup({ switchToLogin }) {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', address: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const validate = () => {
    // Exact same rules as per instructions
    if (formData.name.length < 20 || formData.name.length > 60) {
      return "Validation Error: Name strictly 20 se 60 characters ka hona chahiye.";
    }
    if (formData.address.length > 400) {
      return "Validation Error: Address maximum 400 characters ka hona chahiye.";
    }
    const passRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;
    if (!passRegex.test(formData.password)) {
      return "Validation Error: Password 8-16 characters ka ho, aur kam se kam ek Uppercase letter aur ek special character hona chahiye.";
    }
    return null;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const valError = validate();
    if (valError) { setError(valError); return; }

    try {
      await axios.post('http://localhost:5000/api/auth/signup', formData);
      setSuccess('Registration successful! Redirecting to login...');
      setError('');
      setTimeout(() => switchToLogin(), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed');
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '95vh',
      background: '#f4f6f9',
      fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      padding: '20px 0'
    }}>
      {/* Professional Registration Card */}
      <div style={{
        width: '100%',
        maxWidth: '450px',
        background: '#ffffff',
        padding: '35px',
        borderRadius: '12px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
        border: '1px solid #e1e4e8',
        boxSizing: 'border-box'
      }}>
        
        {/* Main Heading */}
        <h1 style={{
          textAlign: 'center',
          color: '#212529',
          fontSize: '26px',
          fontWeight: '600',
          margin: '0 0 8px 0'
        }}>
          Create Account
        </h1>
        
        <p style={{
          textAlign: 'center',
          color: '#6c757d',
          fontSize: '14px',
          margin: '0 0 25px 0'
        }}>
          Register as a Normal User to submit store ratings
        </p>

        {/* Dynamic Alerts */}
        {error && (
          <div style={{
            background: '#fff5f5',
            color: '#e53e3e',
            padding: '12px',
            borderRadius: '6px',
            fontSize: '14px',
            marginBottom: '20px',
            border: '1px solid #fed7d7',
            fontWeight: '500'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{
            background: '#f0fdf4',
            color: '#16a34a',
            padding: '12px',
            borderRadius: '6px',
            fontSize: '14px',
            marginBottom: '20px',
            border: '1px solid #bbf7d0',
            fontWeight: '500',
            textAlign: 'center'
          }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSignup}>
          {/* Full Name Input */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>
              Full Name
            </label>
            <input 
              type="text" 
              placeholder="Min 20, Max 60 characters"
              style={{
                width: '100%', padding: '11px 14px', fontSize: '15px', borderRadius: '6px',
                border: '1px solid #ced4da', boxSizing: 'border-box'
              }} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              required 
            />
          </div>

          {/* Email Address Input */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>
              Email Address
            </label>
            <input 
              type="email" 
              placeholder="name@example.com"
              style={{
                width: '100%', padding: '11px 14px', fontSize: '15px', borderRadius: '6px',
                border: '1px solid #ced4da', boxSizing: 'border-box'
              }} 
              onChange={e => setFormData({...formData, email: e.target.value})} 
              required 
            />
          </div>

          {/* Home/Office Address Input */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>
              Address
            </label>
            <textarea 
              placeholder="Maximum 400 characters allowed"
              rows="3"
              style={{
                width: '100%', padding: '11px 14px', fontSize: '15px', borderRadius: '6px',
                border: '1px solid #ced4da', boxSizing: 'border-box', resize: 'vertical',
                fontFamily: 'inherit'
              }} 
              onChange={e => setFormData({...formData, address: e.target.value})} 
              required 
            />
          </div>

          {/* Secure Password Input */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#495057' }}>
              Password
            </label>
            <input 
              type="password" 
              placeholder="8-16 chars (1 Upper, 1 Special)"
              style={{
                width: '100%', padding: '11px 14px', fontSize: '15px', borderRadius: '6px',
                border: '1px solid #ced4da', boxSizing: 'border-box'
              }} 
              onChange={e => setFormData({...formData, password: e.target.value})} 
              required 
            />
          </div>

          {/* Submit/Register Button */}
          <button 
            type="submit" 
            style={{
              width: '100%', padding: '12px', fontSize: '16px', fontWeight: '600',
              background: '#28a745', color: '#ffffff', border: 'none', borderRadius: '6px',
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(40, 167, 69, 0.15)',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.target.style.background = '#218838'}
            onMouseOut={(e) => e.target.style.background = '#28a745'}
          >
            Register Now
          </button>
        </form>

        {/* Login Redirect Footer */}
        <div style={{
          marginTop: '25px', paddingTop: '20px', borderTop: '1px solid #eee',
          textAlign: 'center', fontSize: '14px', color: '#6c757d'
        }}>
          Already have an account?{' '}
          <button 
            onClick={switchToLogin} 
            style={{
              background: 'none', border: 'none', color: '#007bff',
              fontWeight: '600', cursor: 'pointer', padding: '0'
            }}
            onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
            onMouseOut={(e) => e.target.style.textDecoration = 'none'}
          >
            Login Here
          </button>
        </div>

      </div>
    </div>
  );
}