import React from 'react';

import { useNavigate, NavLink } from 'react-router-dom';

import './Sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user'));

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  console.log("Sidebar rendered for user:", user);
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2 className="brand">Hostellites</h2>
        <p className="welcome-text">Welcome, {user?.name || "Student"}</p>
      </div>

      <nav className="menu">
        <NavLink to="/dashboard" className="menu-link">Dashboard</NavLink>

        <NavLink to="/new-request" className="menu-link">New Request</NavLink>

        <NavLink to="/history" className="menu-link">My History</NavLink>

        <NavLink to="/messages" className="menu-link">Messages</NavLink>
        
        <NavLink to="/profile" className="menu-link">Profile</NavLink>
      </nav>

      <button className="logout-button" onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
};

export default Sidebar;