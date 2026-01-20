import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './Sidebar'; 
import './UserDashboard.css';

const UserDashboard = () => {
  const [data, setData] = useState({
    stats: { total: 0, active: 0, resolved: 0, pending_only: 0 },
    timeline: []
  });
  
  // New state for Admin Institutional Profile
  const [systemInfo, setSystemInfo] = useState({ hostel: 'Loading...', contact: 'Loading...' });
  const [notice, setNotice] = useState("Loading current notices...");
  
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/dashboard-stats/${user.id}`);
        if (res.data.success) {
          setData({ stats: res.data.stats, timeline: res.data.timeline });
        }

        const noticeRes = await axios.get('http://localhost:5000/api/latest-notice');
        if (noticeRes.data.success) {
          setNotice(noticeRes.data.notice.content);
        }

        // FETCH INSTITUTIONAL PROFILE FROM SETTINGS
        const systemRes = await axios.get('http://localhost:5000/api/admin/settings');
        if (systemRes.data.success) {
          setSystemInfo({
            hostel: systemRes.data.settings.hostel_name,
            contact: systemRes.data.settings.emergency_contact
          });
        }
      } catch (err) {
        console.error("Dashboard error", err);
      }
    };
    fetchDashboardData();
  }, [user.id]);

  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' });

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content1">
        <div className="content-inner">
          <header className="welcome-section">
            <span className="date-pill">{today}</span>
            {/* Displaying Dynamic Hostel Name */}
            <h1>{systemInfo.hostel} Overview</h1>
          </header>

          <div className="insight-grid">
             {/* Stats cards remain same ... */}
             <div className="insight-card indigo">
              <div className="card-info">
                <span className="label">Active & Processing</span>
                <h3 className="value">{data.stats.active < 10 ? `0${data.stats.active}` : data.stats.active}</h3>
              </div>
            </div>
            <div className="insight-card emerald">
              <div className="card-info">
                <span className="label">Total Resolved</span>
                <h3 className="value">{data.stats.resolved < 10 ? `0${data.stats.resolved}` : data.stats.resolved}</h3>
              </div>
            </div>
            <div className="insight-card amber">
              <div className="card-info">
                <span className="label">New (Pending)</span>
                <h3 className="value">{data.stats.pending_only < 10 ? `0${data.stats.pending_only}` : data.stats.pending_only}</h3>
              </div>
            </div>
          </div>

          <div className="dashboard-main-grid">
            <section className="activity-panel">
              <h3>Recent Updates</h3>
              <div className="timeline">
                {data.timeline.map((item, index) => (
                  <div className="timeline-item" key={index}>
                    <div className={`time-marker ${item.status === 'In Consideration' ? 'processing' : index === 0 ? 'active' : ''}`}></div>
                    <div className="time-content">
                      <p className="time-title">{item.category}: {item.status}</p>
                      <span className="time-meta">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="side-panels">
              <section className="notice-panel">
                <h3>Hostel Notices</h3>
                <div className="notice-box">
                  <p>{notice}</p>
                </div>
              </section>

              {/* NEW EMERGENCY PANEL */}
              <section className="emergency-panel">
                <h3>Institutional Support</h3>
                <div className="contact-box">
                  <span className="contact-label">EMERGENCY HOTLINE</span>
                  <p className="contact-number">{systemInfo.contact}</p>
                  <small>Available 24/7 for resident assistance</small>
                </div>
              </section>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;