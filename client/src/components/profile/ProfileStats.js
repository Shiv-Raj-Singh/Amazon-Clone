import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';

const ProfileStats = ({ user }) => {
  // Mock stats - in a real app, these would come from the backend
  const stats = {
    totalOrders: 12,
    totalSpent: 1250.50,
    wishlistItems: 8,
    reviews: 5,
    memberSince: new Date(user?.createdAt).getFullYear()
  };

  return (
    <Row className="g-3 mb-4">
      <Col md={3} sm={6}>
        <Card className="text-center h-100" style={{
          borderRadius: '15px',
          border: 'none',
          boxShadow: '0 5px 20px rgba(0, 0, 0, 0.1)',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}>
          <Card.Body className="p-3">
            <i className="fas fa-shopping-bag fa-2x mb-2"></i>
            <h5 className="mb-1">{stats.totalOrders}</h5>
            <small className="opacity-75">Total Orders</small>
          </Card.Body>
        </Card>
      </Col>
      
      <Col md={3} sm={6}>
        <Card className="text-center h-100" style={{
          borderRadius: '15px',
          border: 'none',
          boxShadow: '0 5px 20px rgba(0, 0, 0, 0.1)',
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          color: 'white'
        }}>
          <Card.Body className="p-3">
            <i className="fas fa-dollar-sign fa-2x mb-2"></i>
            <h5 className="mb-1">${stats.totalSpent.toFixed(2)}</h5>
            <small className="opacity-75">Total Spent</small>
          </Card.Body>
        </Card>
      </Col>
      
      <Col md={3} sm={6}>
        <Card className="text-center h-100" style={{
          borderRadius: '15px',
          border: 'none',
          boxShadow: '0 5px 20px rgba(0, 0, 0, 0.1)',
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          color: 'white'
        }}>
          <Card.Body className="p-3">
            <i className="fas fa-heart fa-2x mb-2"></i>
            <h5 className="mb-1">{stats.wishlistItems}</h5>
            <small className="opacity-75">Wishlist Items</small>
          </Card.Body>
        </Card>
      </Col>
      
      <Col md={3} sm={6}>
        <Card className="text-center h-100" style={{
          borderRadius: '15px',
          border: 'none',
          boxShadow: '0 5px 20px rgba(0, 0, 0, 0.1)',
          background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
          color: 'white'
        }}>
          <Card.Body className="p-3">
            <i className="fas fa-star fa-2x mb-2"></i>
            <h5 className="mb-1">{stats.reviews}</h5>
            <small className="opacity-75">Reviews Written</small>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default ProfileStats;
