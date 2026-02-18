import React, { useState, useEffect } from "react";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import AdminSidebar from './AdminSidebar';

import "./AdminDashboard.css";

const AdminDashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [rawChartData, setRawChartData] = useState([]);
    
    const [efficiency, setEfficiency] = useState(0);
    const CHART_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"]; 

    useEffect(() => {
        fetch("http://localhost:5000/api/admin/hub-data")
            .then(res => res.json())
            .then(data => { 
                if (data.success) {
                    setTasks(data.tasks);
                    setRawChartData(data.chartData);
                    setEfficiency(data.efficiency);
                } 
            });
    }, []);

    const getProcessedChartData = () => {
        if (rawChartData.length === 0) return [{ name: 'System Stable', value: 1 }];
        const counts = {};
        rawChartData.forEach(t => {
            const cat = t.category || "General";
            counts[cat] = (counts[cat] || 0) + 1;
        });
        return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
    };

    return (
        <div className="app-layout">
            <AdminSidebar />
            <main className="dashboard-content">
                <header className="hub-header">
                    <h1>OVERVIEW HUB</h1>
                    <p>Real-time Operational Exception Monitoring</p>
                </header>
                
                <div className="metrics-row">
                    <div className="stat-box workload">
                        <label>ACTIVE WORKLOAD</label>
                        <div className="val">{tasks.length}</div>
                    </div>
                    <div className="stat-box efficiency">
                        <label>RESOLUTION EFFICIENCY</label>
                        <div className="val">{efficiency}%</div>
                    </div>
                    <div className="stat-box alerts">
                        <label>CRITICAL ALERTS</label>
                        <div className="val">{tasks.length > 0 ? `! ${tasks.length}` : '0'}</div>
                    </div>
                </div>

                <div className="insights-row">
                    <div className="glass-panel chart-area">
                        <h3>OPERATIONAL INSIGHTS</h3>
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie data={getProcessedChartData()} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                    {getProcessedChartData().map((_, index) => (
                                        <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36}/>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="glass-panel notice-area">
                        <h3>ANNOUNCEMENT CENTER</h3>
                        <div className="notice-card">
                            <p><strong>System Update:</strong> Hostel maintenance scheduled for Friday 10 PM. Expect temporary service interruptions.</p>
                        </div>
                    </div>
                </div>

                <div className="table-container">
                    <h3>LIVE ACTION STREAM (OVERDUE ONLY)</h3>
                    <table className="executive-table">
                        <thead>
                            <tr>
                                <th>Task ID</th>
                                <th>Created At</th>
                                <th>Priority</th>
                                <th>Delay Time</th>
                                <th>Assigned Person</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.length > 0 ? tasks.map(t => (
                                <tr key={t.id}>
                                    <td className="bold">#{t.id}</td>
                                    <td>{new Date(t.createdAt).toLocaleString()}</td>
                                    <td><span className={`badge ${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                                    <td className="red-text">{t.delayText}</td>
                                    <td>{t.assignedPerson}</td>
                                </tr>
                            )) : (
                                <tr><td colSpan="5" className="empty">No Overdue Tasks. Operations are on track.</td></tr>
                            )}
                        </tbody>
                    </table>
                    <button className="export-btn" onClick={() => window.print()}>EXPORT OPERATIONAL SUMMARY (PDF)</button>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;