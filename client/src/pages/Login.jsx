import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      // Use replace: true to keep the history clean
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleLogin = async (event) => {
    event.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/login', { email, password });
      
      // Check the role inside the user object
      if (res.data.user.role === 'user') {
        alert("Login Successful!");
        
        // Save user data to localStorage
        localStorage.setItem('user', JSON.stringify(res.data.user));
        
        // Redirect to dashboard and REPLACE the login entry in history
        navigate('/dashboard', { replace: true }); 
      } else {
        alert("Access Denied: Use the Admin portal.");
      }
    } catch (err) {
      alert("Error: " + (err.response?.data?.message || "Invalid Credentials"));
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-logo">Hostellites</h1>
        <p className="login-subtitle">Login to solve your problems.</p>
        <form onSubmit={handleLogin}>
          <input 
            type="email" 
            className="login-input" 
            placeholder="Student Email" 
            value={email}
            onChange={(event) => setEmail(event.target.value)} 
            required 
          />
          <input 
            type="password" 
            className="login-input" 
            placeholder="Password" 
            value={password}
            onChange={(event) => setPassword(event.target.value)} 
            required 
          />
          <button type="submit" className="login-button">SIGN IN</button>
        </form>
      </div>
    </div>
  );
};

export default Login;