import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import './NewRequest.css';

const NewRequest = () => {
  const [room, setRoom] = useState('');
  const [category, setCategory] = useState('Plumbing');
  const [desc, setDesc] = useState('');
  const [imageFile, setImageFile] = useState(null); 
  const [preview, setPreview] = useState(null);    
  const [priority, setPriority] = useState('Low');
  
  const navigate = useNavigate();

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file); 
      setPreview(URL.createObjectURL(file)); 
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const user = JSON.parse(sessionStorage.getItem('user'));

    
    const formData = new FormData();
    formData.append('user_id', user.id);
    formData.append('room_number', room);
    formData.append('category', category);
    formData.append('description', desc);
    formData.append('image', imageFile);
    formData.append('priority', priority);  

    try {
      const response = await axios.post('http://localhost:5000/api/new-request', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        alert("Warden Notified!");
        navigate('/dashboard'); 
      }
    } catch (err) {
      alert("Submission failed. Check console.");
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="request-page">
        {/* Wrap*/}
        <form className="split-container" onSubmit={handleSubmit}>
          
          <section className="form-info-side">
            <div className="header-stack">
              <h1>Submit Request</h1>
              <p>Details about the issue in your room.</p>
            </div>

            <div className="input-stack">
              <div className="custom-input-group">
                <label>Room Number</label>
                <input type="text" placeholder="B-204" value={room} onChange={(e)=>setRoom(e.target.value)} required />
              </div>

              <div className="custom-input-group">
                <label>Category</label>
                <select value={category} onChange={(e)=>setCategory(e.target.value)}>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Wifi">Wi-Fi</option>
                  <option value="Electric">Electrical</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="custom-input-group">
                <label>Details</label>
                <textarea rows="6" placeholder="Describe the problem..." value={desc} onChange={(e)=>setDesc(e.target.value)} required />
              </div>

              <div className="input-row">
                <div className="custom-input-group">
                    <label>Priority Level</label>
                    <select value={priority} onChange={(e) => setPriority(e.target.value)} className="priority-select">
                        <option value="Low">Low (Routine)</option>
                        <option value="Medium">Medium (Fix soon)</option>
                        <option value="High">High (Urgent)</option>
                    </select>
                </div>
              </div>
              
              

              <button type="submit" className="main-submit-btn">Send to Warden</button>
            </div>
          </section>

          <section className="image-upload-side">
            <div className={`upload-zone ${preview ? 'has-image' : ''}`}>
              {preview ? (
                <img src={preview} alt="Complaint" className="full-preview" />
              ) : (
                <div className="upload-placeholder">
                  <div className="upload-icon">Image</div>
                  <p>Click to upload photo</p>
                </div>
              )}
              <input type="file" onChange={handleImage} accept="image/*" />
            </div>
          </section>

        </form>
      </main>
    </div>
  );
};

export default NewRequest;