import React from 'react';
import { NavLink , useNavigate} from 'react-router-dom';
import './AdminSidebar.css'

const AdminSidebar = () => {
    const navigate = useNavigate();
    const hangellogout = () =>{
        sessionStorage.removeItem('user');
        navigate('/admin-login',{replace: true});
    }

    return (
        <aside className="admin-sidebar-container">
            <div className="sidebar-brand">
                <h2>ADMIN[SYSTEM]</h2>
            </div>
            <nav className="sidebar-nav">
                <NavLink to="/admin-dashboard" className="nav-item">Overview Hub</NavLink>
                <NavLink to="/admin-tasks" className="nav-item">Task Manager</NavLink>
                <NavLink to="/admin-archives" className="nav-item">Historical Archives</NavLink>
                <NavLink to="/admin-registry" className="nav-item">Resident Registry</NavLink>
                <NavLink to="/admin-notices" className="nav-item">Notice Manager</NavLink>
                <NavLink to="/admin-settings" className="nav-item">System Settings</NavLink>
            </nav>
            <div className="sidebar-footer">
                <button className="logout-btn" onClick={hangellogout}>Logout</button>
            </div>
        </aside>
    );
};

export default AdminSidebar;