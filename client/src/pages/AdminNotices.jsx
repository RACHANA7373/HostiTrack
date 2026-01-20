import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminSidebar from './AdminSidebar';
import './AdminNotices.css';

const AdminNotices = () => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [priority, setPriority] = useState('General');
    const [notices, setNotices] = useState([]);

    // Fetch the list of existing notices from the database
    const fetchNotices = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/admin/notices');
            if (res.data.success) setNotices(res.data.notices);
        } catch (err) { console.error("History fetch error:", err); }
    };

    useEffect(() => { fetchNotices(); }, []);

    const handleBroadcast = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/admin/notices', { 
                title, 
                content, 
                priority 
            });
            if (res.data.success) {
                alert("NOTICE BROADCASTED SYSTEM-WIDE");
                setTitle(''); 
                setContent('');
                fetchNotices(); 
            }
        } catch (err) { alert("Broadcast Failed"); }
    };

    return (
        <div className="admin-layout">
            <AdminSidebar />
            <main className="notice-container">
                <header className="notice-header">
                    <div className="title-block">
                        <span className="sub-text">Communication Hub</span>
                        <h1>Notice Manager</h1>
                    </div>
                </header>

                <div className="notice-grid">
                    {/* Compose Card */}
                    <section className="notice-card form-section">
                        <h3 className="section-title">Compose New Broadcast</h3>
                        <form onSubmit={handleBroadcast}>
                            <input 
                                type="text" 
                                placeholder="Alert Title (e.g., Lift Maintenance)" 
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required 
                            />
                            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                                <option value="General">General Announcement</option>
                                <option value="Urgent">Urgent / Emergency</option>
                                <option value="Maintenance">Maintenance Alert</option>
                            </select>
                            <textarea 
                                placeholder="Enter message for residents..."
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                required
                            ></textarea>
                            <button type="submit" className="btn-broadcast">Broadcast to All Students</button>
                        </form>
                    </section>

                    {/* History Card */}
                    <section className="notice-card history-section">
                        <h3 className="section-title">All the perivous Notices</h3>
                        <div className="history-ledger">
                            {notices.length > 0 ? notices.map(n => (
                                <div key={n.id} className="notice-log-item">
                                    <div className="log-meta">
                                        <span className={`tag ${n.priority.toLowerCase()}`}>{n.priority}</span>
                                        <span className="log-date">{new Date(n.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <h4 className="log-title">{n.title}</h4>
                                    <p className="log-body">{n.content}</p>
                                </div>
                            )) : <p className="empty-msg">No active notices in system logs.</p>}
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default AdminNotices;