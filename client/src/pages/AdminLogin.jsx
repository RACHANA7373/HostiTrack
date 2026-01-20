import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminLogin.css';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/admin/login', { email, password });
            
            if (res.data.success) {
                // Stores 'user' to enable logout functionality in Sidebar
                localStorage.setItem('user', JSON.stringify(res.data.admin));
                // Navigates to the Hub which was showing layout issues
                navigate('/admin-dashboard', { replace: true });
            } else {
                setError('Access Denied: Invalid Credentials');
            }
        } catch (err) {
            setError('Connection failed. Please check backend server.');
        }
    };

    return (
        <div className="login-screen">
            <div className="login-panel">
                <div className="login-branding">
                    <h1>ADMIN[SYSTEM]</h1>
                    <span>Hostel Operations Management</span>
                </div>
                <form onSubmit={handleLogin} className="login-form">
                    <div className="input-group">
                        <label>ADMIN EMAIL</label>
                        <input type="email" placeholder="email@hostel.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="input-group">
                        <label>ACCESS KEY</label>
                        <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    {error && <div className="login-error">{error}</div>}
                    <button type="submit" className="login-submit-btn">AUTHORIZE ACCESS</button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;