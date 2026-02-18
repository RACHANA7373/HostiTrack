import React, { useState, useEffect } from 'react';

import axios from 'axios';
import AdminSidebar from './AdminSidebar';

import './AdminSettings.css';

const AdminSettings = () => {
    const [passData, setPassData] = useState({ current: '', next: '' });
    const [sysData, setSysData] = useState({ contact: '', hostel: '' });
    
    const admin = JSON.parse(sessionStorage.getItem('user')) || {
        name: 'Administrator',
        email: 'admin@institution.com'
    };

    useEffect(() => {
        const fetchSettings = async () => {
            const res = await axios.get('http://localhost:5000/api/admin/settings');
            if (res.data.success) {
                setSysData({ contact: res.data.settings.emergency_contact, hostel: res.data.settings.hostel_name });
            }
        };
        fetchSettings();
    }, []);

    const handleSaveProfile = async () => {
        try {
            const res = await axios.put('http://localhost:5000/api/admin/settings/update', {
                hostel_name: sysData.hostel,
                emergency_contact: sysData.contact
            });
            if (res.data.success) {
                alert("Institutional Profile Updated Successfully!");
            }
        } catch (err) {
            alert("Failed to update profile");
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        const adminId = admin.id;
        const res = await axios.put('http://localhost:5000/api/admin/change-password', {
            adminId, currentPassword: passData.current, newPassword: passData.next
        });
        alert(res.data.message);
        setPassData({ current: '', next: '' });
    };

    return (
        <div className="admin-layout">
            <AdminSidebar />
            <main className="settings-container">
                <header className="settings-header">
                    <span className="sub-text">System Control Panel</span>
                    <h1 className="main-title">Global Settings</h1>
                </header>

                {/* MODERN PROFILE CARD */}
                <section className="admin-profile-hero">
                    <div className="profile-main">
                        <div className="avatar-circle">{admin.name.charAt(0).toUpperCase()}</div>
                        <div className="profile-name-group">
                            <h2>{admin.name}</h2>
                            <span className="role-tag">Primary Administrator</span>
                        </div>
                    </div>
                    <div className="profile-details-strip">
                        <div className="detail-item">
                            <span className="label">Access Email</span>
                            <span className="value">{admin.email}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label">System ID</span>
                            <span className="value">{admin.id || '001'}</span>
                        </div>
                    </div>
                </section>

                <div className="settings-grid">
                    {/* SECURITY SECTION */}
                    <section className="settings-card-modern">
                        <div className="card-header">
                            <div className="card-icon security-icon"></div>
                            <h3>Security Credentials</h3>
                        </div>
                        <form onSubmit={handlePasswordChange}>
                            <div className="modern-input-group">
                                <label>Current Administrative Password</label>
                                <input type="password" value={passData.current} onChange={(e)=>setPassData({...passData, current: e.target.value})} required />
                            </div>
                            <div className="modern-input-group">
                                <label>New Secure Password</label>
                                <input type="password" value={passData.next} onChange={(e)=>setPassData({...passData, next: e.target.value})} required />
                            </div>
                            <button type="submit" className="btn-modern primary">Update Security</button>
                        </form>
                    </section>

                    {/* INSTITUTIONAL SECTION */}
                    <section className="settings-card-modern">
                        <div className="card-header">
                            <div className="card-icon info-icon"></div>
                            <h3>Institutional Profile</h3>
                        </div>
                        <div className="modern-input-group">
                            <label>Hostel Designation</label>
                            <input 
                                type="text" 
                                value={sysData.hostel} 
                                onChange={(e) => setSysData({...sysData, hostel: e.target.value})}
                                placeholder="Enter hostel name..."
                            />
                        </div>
                        <div className="modern-input-group">
                            <label>Emergency Hotline (Visible to Students)</label>
                            <input 
                                type="text" 
                                value={sysData.contact} 
                                onChange={(e) => setSysData({...sysData, contact: e.target.value})}
                                placeholder="+91 XXXXX XXXXX"
                            />
                        </div>
                        <button className="btn-modern secondary" onClick={handleSaveProfile}>Apply Profile Changes</button>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default AdminSettings;