import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Tab, Tabs, Image, Badge } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { Helmet } from 'react-helmet-async';

import { updateProfile, changePassword, loadUser } from '../store/slices/authSlice';
import '../styles/profile.css';
import ProfileStats from '../components/profile/ProfileStats';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.auth);
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  });

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Avatar state
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  // Loading states
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        zipCode: user.zipCode || '',
        country: user.country || ''
      });
      
      if (user.avatar) {
        setAvatarPreview(user.avatar);
      }
    }
  }, [user]);

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('Avatar size must be less than 5MB');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }

      setAvatar(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);

    try {
      const updateData = { ...profileForm };
      
      // If avatar is selected, add it to the update data
      if (avatar) {
        updateData.avatar = avatarPreview; // In a real app, you'd upload to server
      }

      await dispatch(updateProfile(updateData)).unwrap();
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setPasswordLoading(true);

    try {
      await dispatch(changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      })).unwrap();
      
      toast.success('Password changed successfully!');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      toast.error(error || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleAvatarUpload = async () => {
    if (!avatar) return;

    setAvatarLoading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', avatar);

      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/upload-avatar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Avatar updated successfully!');
        // Refresh user data from server
        dispatch(loadUser());
        setAvatarPreview(data.avatarUrl);
        setAvatar(null);
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to upload avatar');
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleDefaultAvatar = async () => {
    setAvatarLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/set-default-avatar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Default avatar set successfully!');
        // Refresh user data from server
        dispatch(loadUser());
        setAvatarPreview(data.avatarUrl);
        setAvatar(null);
      } else {
        throw new Error(data.message || 'Failed to set default avatar');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to set default avatar');
    } finally {
      setAvatarLoading(false);
    }
  };

  if (!user) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          Please log in to view your profile.
        </Alert>
      </Container>
    );
  }

  return (
    <>
      <Helmet>
        <title>My Profile - ShopHub</title>
        <meta name="description" content="Manage your profile information and account settings" />
      </Helmet>

      <Container className="py-5">
        {/* Profile Stats */}
        <ProfileStats user={user} />
        
        <Row>
          <Col lg={4} className="mb-4">
            {/* Profile Card */}
            <Card className="profile-card h-100" style={{
              borderRadius: '20px',
              border: 'none',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white'
            }}>
              <Card.Body className="text-center p-4">
                <div className="position-relative d-inline-block mb-3">
                  {avatarPreview ? (
                    <Image
                      src={avatarPreview}
                      roundedCircle
                      style={{
                        width: '120px',
                        height: '120px',
                        border: '4px solid rgba(255, 255, 255, 0.3)',
                        objectFit: 'cover'
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        background: 'rgba(255, 255, 255, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '36px',
                        fontWeight: 'bold',
                        border: '4px solid rgba(255, 255, 255, 0.3)'
                      }}
                    >
                      {getInitials(user.name)}
                    </div>
                  )}
                  
                  <Button
                    variant="light"
                    size="sm"
                    className="position-absolute"
                    style={{
                      bottom: '0',
                      right: '0',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      padding: '0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onClick={() => document.getElementById('avatarInput').click()}
                  >
                    <i className="fas fa-camera"></i>
                  </Button>
                  
                  <input
                    id="avatarInput"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    style={{ display: 'none' }}
                  />
                </div>

                <h4 className="mb-1">{user.name}</h4>
                <p className="mb-2 opacity-75">{user.email}</p>
                
                <Badge 
                  bg={user.role === 'admin' ? 'warning' : 'success'}
                  className="mb-3"
                  style={{ fontSize: '12px', padding: '6px 12px' }}
                >
                  {user.role === 'admin' ? 'ADMIN' : 'CUSTOMER'}
                </Badge>

                <div className="d-grid gap-2">
                  <Button
                    variant="light"
                    size="sm"
                    onClick={handleAvatarUpload}
                    disabled={!avatar || avatarLoading}
                    style={{ borderRadius: '25px' }}
                  >
                    {avatarLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-2"></i>
                        Uploading...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-upload me-2"></i>
                        Upload Avatar
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline-light"
                    size="sm"
                    onClick={handleDefaultAvatar}
                    disabled={avatarLoading}
                    style={{ borderRadius: '25px' }}
                  >
                    {avatarLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-2"></i>
                        Setting...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-user-circle me-2"></i>
                        Set Default Avatar
                      </>
                    )}
                  </Button>
                </div>

                <div className="mt-4 pt-3" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.2)' }}>
                  <Row className="text-center">
                    <Col>
                      <h6 className="mb-1">Member Since</h6>
                      <small className="opacity-75">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </small>
                    </Col>
                  </Row>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={8}>
            <Card style={{
              borderRadius: '20px',
              border: 'none',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
            }}>
              <Card.Body className="p-4">
                <Tabs defaultActiveKey="profile" className="mb-4">
                  {/* Profile Information Tab */}
                  <Tab eventKey="profile" title={
                    <span>
                      <i className="fas fa-user me-2"></i>
                      Profile Information
                    </span>
                  }>
                    <Form onSubmit={handleProfileSubmit}>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Full Name</Form.Label>
                            <Form.Control
                              type="text"
                              name="name"
                              value={profileForm.name}
                              onChange={handleProfileChange}
                              placeholder="Enter your full name"
                              style={{ borderRadius: '10px' }}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Email Address</Form.Label>
                            <Form.Control
                              type="email"
                              name="email"
                              value={profileForm.email}
                              onChange={handleProfileChange}
                              placeholder="Enter your email"
                              style={{ borderRadius: '10px' }}
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Phone Number</Form.Label>
                            <Form.Control
                              type="tel"
                              name="phone"
                              value={profileForm.phone}
                              onChange={handleProfileChange}
                              placeholder="Enter your phone number"
                              style={{ borderRadius: '10px' }}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Country</Form.Label>
                            <Form.Control
                              type="text"
                              name="country"
                              value={profileForm.country}
                              onChange={handleProfileChange}
                              placeholder="Enter your country"
                              style={{ borderRadius: '10px' }}
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      <Form.Group className="mb-3">
                        <Form.Label>Address</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={2}
                          name="address"
                          value={profileForm.address}
                          onChange={handleProfileChange}
                          placeholder="Enter your address"
                          style={{ borderRadius: '10px' }}
                        />
                      </Form.Group>

                      <Row>
                        <Col md={4}>
                          <Form.Group className="mb-3">
                            <Form.Label>City</Form.Label>
                            <Form.Control
                              type="text"
                              name="city"
                              value={profileForm.city}
                              onChange={handleProfileChange}
                              placeholder="Enter your city"
                              style={{ borderRadius: '10px' }}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={4}>
                          <Form.Group className="mb-3">
                            <Form.Label>State</Form.Label>
                            <Form.Control
                              type="text"
                              name="state"
                              value={profileForm.state}
                              onChange={handleProfileChange}
                              placeholder="Enter your state"
                              style={{ borderRadius: '10px' }}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={4}>
                          <Form.Group className="mb-3">
                            <Form.Label>Zip Code</Form.Label>
                            <Form.Control
                              type="text"
                              name="zipCode"
                              value={profileForm.zipCode}
                              onChange={handleProfileChange}
                              placeholder="Enter zip code"
                              style={{ borderRadius: '10px' }}
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      <div className="d-flex justify-content-end">
                        <Button
                          type="submit"
                          className="btn-amazon"
                          disabled={profileLoading}
                          style={{ borderRadius: '25px', padding: '10px 30px' }}
                        >
                          {profileLoading ? (
                            <>
                              <i className="fas fa-spinner fa-spin me-2"></i>
                              Updating...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-save me-2"></i>
                              Update Profile
                            </>
                          )}
                        </Button>
                      </div>
                    </Form>
                  </Tab>

                  {/* Change Password Tab */}
                  <Tab eventKey="password" title={
                    <span>
                      <i className="fas fa-lock me-2"></i>
                      Change Password
                    </span>
                  }>
                    <Form onSubmit={handlePasswordSubmit}>
                      <Form.Group className="mb-3">
                        <Form.Label>Current Password</Form.Label>
                        <Form.Control
                          type="password"
                          name="currentPassword"
                          value={passwordForm.currentPassword}
                          onChange={handlePasswordChange}
                          placeholder="Enter your current password"
                          style={{ borderRadius: '10px' }}
                        />
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label>New Password</Form.Label>
                        <Form.Control
                          type="password"
                          name="newPassword"
                          value={passwordForm.newPassword}
                          onChange={handlePasswordChange}
                          placeholder="Enter your new password"
                          style={{ borderRadius: '10px' }}
                        />
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label>Confirm New Password</Form.Label>
                        <Form.Control
                          type="password"
                          name="confirmPassword"
                          value={passwordForm.confirmPassword}
                          onChange={handlePasswordChange}
                          placeholder="Confirm your new password"
                          style={{ borderRadius: '10px' }}
                        />
                      </Form.Group>

                      <div className="d-flex justify-content-end">
                        <Button
                          type="submit"
                          variant="outline-danger"
                          disabled={passwordLoading}
                          style={{ borderRadius: '25px', padding: '10px 30px' }}
                        >
                          {passwordLoading ? (
                            <>
                              <i className="fas fa-spinner fa-spin me-2"></i>
                              Changing...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-key me-2"></i>
                              Change Password
                            </>
                          )}
                        </Button>
                      </div>
                    </Form>
                  </Tab>

                  {/* Account Settings Tab */}
                  <Tab eventKey="settings" title={
                    <span>
                      <i className="fas fa-cog me-2"></i>
                      Account Settings
                    </span>
                  }>
                    <div className="p-4 text-center">
                      <i className="fas fa-cog fa-3x text-muted mb-3"></i>
                      <h5>Account Settings</h5>
                      <p className="text-muted">
                        Additional account settings and preferences will be available here.
                      </p>
                    </div>
                  </Tab>
                </Tabs>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default ProfilePage;