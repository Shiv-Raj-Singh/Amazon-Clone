import React, { useState } from 'react';
import { Nav, Dropdown, Image, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import { logout } from '../../store/slices/authSlice';
import '../../styles/profile.css';

const ProfileDropdown = () => {
  const [show, setShow] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarUrl = () => {
    if (user?.avatar) {
      return user.avatar;
    }
    return null;
  };

  return (
    <Dropdown 
      show={show} 
      onToggle={(isOpen) => setShow(isOpen)}
      className="profile-dropdown"
    >
      <Dropdown.Toggle 
        as={Nav.Link} 
        className="profile-toggle d-flex align-items-center"
        style={{ 
          padding: '8px 12px',
          borderRadius: '25px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          color: 'white',
          textDecoration: 'none',
          transition: 'all 0.3s ease',
          boxShadow: '0 2px 10px rgba(102, 126, 234, 0.3)'
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = 'translateY(-2px)';
          e.target.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = '0 2px 10px rgba(102, 126, 234, 0.3)';
        }}
      >
        <div className="d-flex align-items-center">
          {getAvatarUrl() ? (
            <Image
              src={getAvatarUrl()}
              roundedCircle
              style={{
                width: '32px',
                height: '32px',
                marginRight: '8px',
                border: '2px solid rgba(255, 255, 255, 0.3)'
              }}
            />
          ) : (
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '8px',
                fontSize: '14px',
                fontWeight: 'bold',
                color: 'white',
                border: '2px solid rgba(255, 255, 255, 0.3)'
              }}
            >
              {getInitials(user?.name || 'U')}
            </div>
          )}
          <div className="d-flex flex-column align-items-start">
            <span style={{ fontSize: '14px', fontWeight: '600' }}>
              {user?.name || 'User'}
            </span>
            <small style={{ fontSize: '11px', opacity: 0.8 }}>
              {user?.role === 'admin' ? 'Admin' : 'Customer'}
            </small>
          </div>
          <i className="fas fa-chevron-down ms-2" style={{ fontSize: '10px' }}></i>
        </div>
      </Dropdown.Toggle>

      <Dropdown.Menu 
        className="profile-menu"
        style={{
          minWidth: '280px',
          borderRadius: '15px',
          border: 'none',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
          padding: '15px 0',
          marginTop: '10px'
        }}
      >
        {/* Profile Header */}
        <div className="px-3 pb-3 mb-3" style={{ borderBottom: '1px solid #f0f0f0' }}>
          <div className="d-flex align-items-center">
            {getAvatarUrl() ? (
              <Image
                src={getAvatarUrl()}
                roundedCircle
                style={{
                  width: '50px',
                  height: '50px',
                  marginRight: '12px',
                  border: '3px solid #667eea'
                }}
              />
            ) : (
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '12px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: 'white'
                }}
              >
                {getInitials(user?.name || 'U')}
              </div>
            )}
            <div>
              <h6 className="mb-0" style={{ fontWeight: '600', color: '#333' }}>
                {user?.name || 'User'}
              </h6>
              <small className="text-muted">{user?.email}</small>
              {user?.role === 'admin' && (
                <Badge bg="warning" className="ms-2" style={{ fontSize: '10px' }}>
                  ADMIN
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <Dropdown.Item 
          as={Link} 
          to="/profile" 
          className="profile-menu-item"
          style={{
            padding: '12px 20px',
            fontSize: '14px',
            color: '#555',
            textDecoration: 'none',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#f8f9ff';
            e.target.style.color = '#667eea';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = '#555';
          }}
        >
          <i className="fas fa-user me-3" style={{ width: '20px' }}></i>
          My Profile
        </Dropdown.Item>

        <Dropdown.Item 
          as={Link} 
          to="/orders" 
          className="profile-menu-item"
          style={{
            padding: '12px 20px',
            fontSize: '14px',
            color: '#555',
            textDecoration: 'none',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#f8f9ff';
            e.target.style.color = '#667eea';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = '#555';
          }}
        >
          <i className="fas fa-shopping-bag me-3" style={{ width: '20px' }}></i>
          My Orders
        </Dropdown.Item>

        <Dropdown.Item 
          as={Link} 
          to="/wishlist" 
          className="profile-menu-item"
          style={{
            padding: '12px 20px',
            fontSize: '14px',
            color: '#555',
            textDecoration: 'none',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#f8f9ff';
            e.target.style.color = '#667eea';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = '#555';
          }}
        >
          <i className="fas fa-heart me-3" style={{ width: '20px' }}></i>
          My Wishlist
        </Dropdown.Item>

        {user?.role === 'admin' && (
          <Dropdown.Item 
            as={Link} 
            to="/admin" 
            className="profile-menu-item"
            style={{
              padding: '12px 20px',
              fontSize: '14px',
              color: '#555',
              textDecoration: 'none',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#f8f9ff';
              e.target.style.color = '#667eea';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent';
              e.target.style.color = '#555';
            }}
          >
            <i className="fas fa-cog me-3" style={{ width: '20px' }}></i>
            Admin Dashboard
          </Dropdown.Item>
        )}

        <Dropdown.Divider />

        <Dropdown.Item 
          onClick={handleLogout}
          className="profile-menu-item"
          style={{
            padding: '12px 20px',
            fontSize: '14px',
            color: '#dc3545',
            textDecoration: 'none',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#fff5f5';
            e.target.style.color = '#c82333';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = '#dc3545';
          }}
        >
          <i className="fas fa-sign-out-alt me-3" style={{ width: '20px' }}></i>
          Logout
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default ProfileDropdown;
