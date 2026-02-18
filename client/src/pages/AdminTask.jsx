import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminSidebar from './AdminSidebar';
import './AdminTask.css';

const AdminTask = () => {
    const [tasks, setTasks] = useState([]);
    const [selectedImg, setSelectedImg] = useState(null); 

    const fetchTasks = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/admin/tasks');
            if (res.data.success) setTasks(res.data.tasks);
        } catch (err) {
            console.error("Fetch failed", err);
        }
    };

    useEffect(() => { fetchTasks(); }, []);

    const handleAction = async (id, newStatus, staffName) => {
        try {
            const res = await axios.put(`http://localhost:5000/api/admin/update-task/${id}`, {
                status: newStatus,
                assigned_staff: staffName
            });
            if (res.data.success) {
                // Refresh list; tasks with 'Completed' status will be filtered out
                fetchTasks();
            }
        } catch (err) {
            alert("SQL Update Failed");
        }
    };

    return (
        <div className="admin-layout">
            <AdminSidebar />
            <main className="task-manager-container">
                <div className="table-wrapper">
                    <h1 className="heading">Task Manager</h1>
                    <table className="task-table">
                        <thead>
                            <tr>
                                <th>Ref ID</th>
                                <th>Resident</th>
                                <th>Room</th>
                                <th>Evidence</th>
                                <th>Status</th>
                                <th>Staff</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* FILTER: Only show tasks that are NOT 'Completed' */}
                            {tasks.filter(t => t.status !== 'Completed').map(task => (
                                <tr key={task.id}>
                                    <td>{task.id}</td>
                                    <td>{task.student_name}</td>
                                    <td>{task.room_number}</td>
                                    <td>
                                        {task.image_path ? (
                                            <img 
                                                src={task.image_path}
                                                alt="Issue"
                                                className="task-thumbnail"
                                                onClick={() => setSelectedImg(task.image_path)}
                                            />
                                        ) : <span className="no-img">No Image</span>}
                                    </td>
                                    <td className="status-text">{task.status}</td>
                                    <td>
                                        <input 
                                            type="text" 
                                            defaultValue={task.assigned_staff} 
                                            onBlur={(e) => handleAction(task.id, task.status, e.target.value)}
                                            className="staff-input"
                                        />
                                    </td>
                                    <td className="action-cells">
                                        <button onClick={() => handleAction(task.id, 'In Consideration', task.assigned_staff)} className="btn-action take">Take Note</button>
                                        <button onClick={() => handleAction(task.id, 'Completed', task.assigned_staff)} className="btn-action done">Complete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                
                {selectedImg && (
                    <div className="img-modal-overlay" onClick={() => setSelectedImg(null)}>
                        <div className="img-modal-content">
                            <img src={selectedImg} alt="Full Issue Evidence" />
                            <button className="close-modal">Close View</button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminTask;