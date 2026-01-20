import React from 'react';
import {BrowserRouter as Router , Route ,Routes,Navigate} from 'react-router-dom';

import Login from './pages/login';
import AdminLogin from './pages/AdminLogin';

import UserDashboard from './pages/UserDashboard';

import NewRequest from './pages/NewRequest';

import MyHistory from './pages/MyHistory';

import Profile from './pages/Profile';



import AdminDashboard from './pages/AdminDashboard';

import AdminTask from './pages/AdminTask';

import AdminArchives from './pages/AdminArchives';

import AdminRegistry  from './pages/AdminRegistry'; 


import AdminNotices from './pages/AdminNotices';

import AdminSettings from './pages/AdminSettings';

const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem('user');
  
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};


const AdminProtectedRoute = ({ children }) => {
    const user = JSON.parse(localStorage.getItem('user'));
    // Redirect if not logged in or not an admin
    if (!user) return <Navigate to="/admin-login" replace />;
    if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
    return children;
};

function App(){
  return(
    <Router>
      <Routes>
        <Route exact path="/login" element={<Login />} />
        <Route exact path="/admin-login" element={<AdminLogin />} />

        <Route exact path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>}/>

        <Route exact path="/new-request" element={<ProtectedRoute><NewRequest /></ProtectedRoute>}/>

        <Route exact path="/history" element={<ProtectedRoute><MyHistory /></ProtectedRoute>}/>

        <Route exact path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>}/>

        <Route exact path="/" element={<Login />} />


    
        <Route path="/admin-dashboard" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
        <Route path="/admin-tasks" element={<AdminProtectedRoute><AdminTask /></AdminProtectedRoute>}/>

        <Route path="/admin-archives" element={<AdminProtectedRoute><AdminArchives/></AdminProtectedRoute>}/>

        <Route path="/admin-registry" element={<AdminProtectedRoute><AdminRegistry /></AdminProtectedRoute>}/>

        <Route path="/admin-notices" element={<AdminProtectedRoute><AdminNotices /></AdminProtectedRoute>} />

        <Route path="/admin-settings" element={<AdminProtectedRoute><AdminSettings /></AdminProtectedRoute>} />

        
      </Routes>
    </Router>
  )

}

export default App;
