import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminSidebar from './AdminSidebar';
import './AdminTask.css'; 

const AdminArchives = () => {
    const [archives, setArchives] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchArchives = async () => {
            const res = await axios.get('http://localhost:5000/api/admin/archives');
            if (res.data.success){
                setArchives(res.data.archives);
            } 
        };
        fetchArchives();
    }, []);

    // Filter logic for searching by Room or Student
    const filteredArchives = archives.filter(item => 
        item.student_name.toLowerCase().includes(search.toLowerCase()) ||
        item.room_number.includes(search)
    );

    return (
        <div className="admin-layout">
            <AdminSidebar />
            <main className="task-manager-container">
                <header className="task-header">
                    <div className="title-block">
                        <span className="sub-text">Audited Records</span>
                        <h1>Historical Archives</h1>
                    </div>
                    <div className="search-block">
                        <input 
                            type="text" 
                            placeholder="Search Room / Student..." 
                            className="admin-search"
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <button className="btn-action take" style={{marginLeft: '10px'}} onClick={() => window.print()}>
                            Export PDF
                        </button>
                    </div>
                </header>

                <div className="table-wrapper">
                    <table className="task-table">
                        <thead>
                            <tr>
                                <th>Ref ID</th>
                                <th>Resident</th>
                                <th>Room</th>
                                <th>Category</th>
                                <th>Staff Assigned</th>
                                <th>Resolution Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredArchives.map(item => (
                                <tr key={item.id}>
                                    <td>{item.id}</td>
                                    <td>{item.student_name}</td>
                                    <td>{item.room_number}</td>
                                    <td>{item.category}</td>
                                    <td style={{fontWeight: '700'}}>{item.assigned_staff || 'N/A'}</td>
                                    <td>{new Date(item.created_at).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
};

export default AdminArchives;