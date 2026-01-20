import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from './Sidebar';
import './MyHistory.css';

const MyHistory = () => {
    const [complaints, setComplaints] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user'));

    const fetchHistory = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/my-history/${user.id}`);
            setComplaints(res.data.data);
        } catch (err) {
            console.error("Error loading history", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [user.id]);

    const handleSelfResolve = async (id) => {
        if (window.confirm("Did you resolve this issue yourself?")) {
            try {
                const res = await axios.patch(`http://localhost:5000/api/resolve-request/${id}`);
                if (res.data.success) {
                    alert("Status updated.");
                    fetchHistory(); // Refresh the list
                }
            } catch (err) {
                alert(err.response?.data?.message || "Action failed.");
            }
        }
    };

    const filteredData = complaints.filter(item => 
        item.room_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="dashboard-layout">
            <Sidebar />
            <main className="history-portal">
                <div className="portal-header">
                    <div className="header-meta">
                        <h1>Service Logs</h1>
                        <p>Track and manage your maintenance requests.</p>
                    </div>
                    
                    <div className="search-wrapper">
                        <input 
                            type="text" 
                            placeholder="Filter by Room or Category..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="minimal-search"
                        />
                    </div>
                </div>

                <div className="logs-stack">
                    {loading ? (
                        <div className="loader">Syncing with server...</div>
                    ) : filteredData.length > 0 ? (
                        filteredData.map((item) => (
                            <div key={item.id} className="service-card">
                                <div className="card-visual">
                                    {item.image_path ? (
                                        <img src={`http://localhost:5000${item.image_path}`} alt="Proof" />
                                    ) : (
                                        <div className="no-visual">No Attachment</div>
                                    )}
                                </div>
                                
                                <div className="card-content">
                                    <div className="top-row">
                                        <span className="cat-label">{item.category}</span>
                                        <span className="timestamp">{new Date(item.created_at).toLocaleDateString('en-GB')}</span>
                                    </div>

                                    <h2 className="entry-title">Room {item.room_number}</h2>
                                    <p className="entry-desc">{item.description}</p>

                                    <div className="entry-footer">
                                        <div className="status-indicator">
                                            <span className={`status-dot ${item.status.toLowerCase().replace(/\s+/g, '-')}`}></span>
                                            {item.status}
                                        </div>
                                        
                                        <div className="action-row">
                                            <span className={`prio-text ${item.priority.toLowerCase()}`}>
                                                {item.priority} Priority
                                            </span>
                                            
                                            {/* Intelligent Button: Only shows if Pending */}
                                            {item.status === 'Pending' && (
                                                <button 
                                                    className="resolve-btn"
                                                    onClick={() => handleSelfResolve(item.id)}
                                                >
                                                    Resolved by Me
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="empty-notice">No records found matching your criteria.</div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default MyHistory;