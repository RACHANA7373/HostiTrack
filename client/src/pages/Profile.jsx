import React, { useState, useEffect } from 'react';

import axios from 'axios';
import Sidebar from './Sidebar';

import './Profile.css';

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [passData, setPassData] = useState({ current: '', next: '' });
    const user = JSON.parse(sessionStorage.getItem('user'));

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/profile/${user.id}`);
                setProfile(res.data.data);
            } catch (err) {
                console.error("Profile fetch error", err);
            }
        };
        fetchProfile();
    }, [user.id]);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        const userId = user.id;
        const res = await axios.put('http://localhost:5000/api/user/change-password', {
            userId, currentPassword: passData.current, newPassword: passData.next
        });
        alert(res.data.message);
        setPassData({ current: '', next: '' });
    };

    if (!profile) return <div className="loading-state">Syncing secure records...</div>;

    return (
        <div className="dashboard-layout">
            <Sidebar />
            <main className="profile-container">
                <header className="profile-header">
                    <div className="title-block">
                        <h1>Account Management</h1>
                        <p>Official institutional records and administrative credentials</p>
                    </div>
                </header>

                <div className="profile-grid">
                    {/* Primary Identity Panel */}
                    <section className="identity-panel">
                        <div className="avatar-square">
                            {profile.name.charAt(0)}
                        </div>
                        <div className="identity-text">
                            <h2>{profile.name}</h2>
                            <span className="role-tag">{profile.role}</span>
                        </div>
                    </section>

                    {/* Technical Details Panel */}
                    <section className="details-panel">
                        <div className="detail-row">
                            <span className="label">Full Name</span>
                            <span className="value">{profile.name}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Institutional Email</span>
                            <span className="value">{profile.email}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Student ID</span>
                            <span className="value">{profile.student_id_no || "Not Set"}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Department</span>
                            <span className="value">{profile.department || "Not Set"}</span>
                        </div>
                        <div className="detail-row">
                            <span className="label">Contact Number</span>
                            <span className="value">{profile.phone_number || "Not Set"}</span>
                        </div>
                    </section>

                    {/* NEW: SECURITY CREDENTIALS PANEL */}
                    <section className="security-panel">
                        <h3 className="security-title">Security Credentials</h3>
                        <form onSubmit={handlePasswordChange}>
                            <div className="input-group-modern">
                                <label className="lab">Current Password</label>
                                <input 
                                    type="password" 
                                    value={passData.current}
                                    onChange={(e) => setPassData({...passData, current: e.target.value})}
                                    placeholder="Verify current password"
                                    required 
                                />
                            </div>
                            <div className="input-group-modern">
                                <label className="lab">New Secure Password</label>
                                <input 
                                    type="password" 
                                    value={passData.next}
                                    onChange={(e) => setPassData({...passData, next: e.target.value})}
                                    placeholder="Enter new password"
                                    required 
                                />
                            </div>
                            <button type="submit" className="btn-update-pass">Update Credentials</button>
                        </form>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default Profile;