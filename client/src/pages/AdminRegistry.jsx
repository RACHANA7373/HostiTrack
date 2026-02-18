import React, { useState, useEffect } from 'react';

import axios from 'axios';
import AdminSidebar from './AdminSidebar';

import './AdminRegistry.css';

const AdminRegistry = () => {
    const [residents, setResidents] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchRegistry = async () => {
            const res = await axios.get('http://localhost:5000/api/admin/registry');
            if (res.data.success) setResidents(res.data.residents);
        };
        fetchRegistry();
    }, []);

    const filtered = residents.filter(r => 
        r.name.toLowerCase().includes(search.toLowerCase()) || 
        r.student_id.toString().includes(search)
    );

    return (
        <div className="admin-layout">
            <AdminSidebar />
            <main className="registry-container">
                <header className="registry-header">
                    <div className="title-block">
                        <span className="sub-text">Student Directory</span>
                        <h1>Resident Registry</h1>
                    </div>
                    <input 
                        type="text" 
                        className="registry-search" 
                        placeholder="Search ID or Name..." 
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </header>

                <div className="table-wrapper">
                    <table className="registry-table">
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Full Name</th>
                                <th>Department</th>
                                <th>Email</th>
                                <th>Phone Number</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(person => (
                                <tr key={person.student_id}>
                                    <td style={{fontWeight: '700'}}>{person.student_id_no}</td>
                                    <td className="student-name-bold">{person.name}</td>
                                    <td>{person.department}</td>
                                    <td>{person.email}</td>
                                    <td>{person.phone_number || "Not Provided"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
};

export default AdminRegistry;