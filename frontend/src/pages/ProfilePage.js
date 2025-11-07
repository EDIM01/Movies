import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ProfilePage = ({ user, onUpdateUser }) => {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      alert('Please fill in all fields');
      return;
    }

    // Update user data in localStorage and parent state
    const updatedUser = { ...user, ...formData };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    onUpdateUser(updatedUser);
    setEditing(false);
    alert('Profile updated successfully!');
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || ''
    });
    setEditing(false);
  };

  if (!user) {
    return null;
  }

  return (
    <div className="container py-5 fade-in">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-lg border-0">
            <div className="card-body p-5">
              {/* Profile Avatar */}
              <div className="profile-avatar">
                <span>{user.name.charAt(0).toUpperCase()}</span>
              </div>

              <h3 className="text-center mb-4">
                {editing ? 'Edit Profile' : 'My Profile'}
              </h3>

              {editing ? (
                <div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="d-grid gap-2">
                    <button className="btn btn-primary" onClick={handleSave}>
                      💾 Save Changes
                    </button>
                    <button className="btn btn-secondary" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                      <div>
                        <small className="text-muted d-block mb-1">Full Name</small>
                        <strong className="fs-5">{user.name}</strong>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                      <div>
                        <small className="text-muted d-block mb-1">Email Address</small>
                        <strong className="fs-5">{user.email}</strong>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                      <div>
                        <small className="text-muted d-block mb-1">Member Since</small>
                        <strong className="fs-5">
                          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </strong>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <small className="text-muted d-block mb-1">Total Reviews</small>
                        <strong className="fs-5">{reviewCount}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="d-grid gap-2">
                    <button 
                      className="btn btn-primary"
                      onClick={() => setEditing(true)}
                    >
                      ✏️ Edit Profile
                    </button>
                    <button 
                      className="btn btn-outline-primary"
                      onClick={() => navigate('/my-reviews')}
                    >
                      📝 View My Reviews
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;