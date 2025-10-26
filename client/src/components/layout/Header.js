import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Form, Button, Badge } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import ProfileDropdown from './ProfileDropdown';

const Header = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { totalItems: cartTotalItems = 0 } = useSelector((state) => state.cart || {});
  const { items: wishlistItems = [] } = useSelector((state) => state.wishlist || {});

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const cartItemCount = cartTotalItems || 0;
  const wishlistItemCount = wishlistItems.length || 0;

  return (
    <header className="header">
      <Navbar expand="lg" className="container-fluid">
        {/* Logo */}
        <Navbar.Brand as={Link} to="/" className="navbar-brand animate-fadeInLeft">
          <img 
            src="/logo.svg" 
            alt="ShopHub" 
            height="40" 
            className="me-2"
            style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}
          />
          <span className="text-gradient fw-bold">ShopHub</span>
        </Navbar.Brand>

        {/* Search Bar */}
        <Form className="search-form animate-fadeInUp" onSubmit={handleSearch}>
          <div className="position-relative">
            <Form.Control
              type="text"
              placeholder="Search for amazing products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
              style={{
                paddingRight: '50px',
                fontSize: '1rem',
                border: '2px solid #e9ecef',
                borderRadius: '25px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                transition: 'all 0.3s ease'
              }}
            />
            <Button 
              type="submit" 
              className="search-btn"
              style={{
                position: 'absolute',
                right: '4px',
                top: '50%',
                transform: 'translateY(-50%)',
                border: 'none',
                background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
                color: 'white',
                borderRadius: '20px',
                padding: '8px 16px',
                transition: 'all 0.3s ease'
              }}
            >
              <i className="fas fa-search"></i>
            </Button>
          </div>
        </Form>

        {/* Navigation */}
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/about" className="animate-fadeInLeft">
              <i className="fas fa-info-circle me-1"></i>
              <span className="d-none d-lg-inline">About</span>
            </Nav.Link>
          </Nav>
          <Nav className="ms-auto">
            {/* Wishlist */}
            <Nav.Link as={Link} to="/wishlist" className="wishlist-icon position-relative animate-fadeInRight">
              <i className="fas fa-heart me-1"></i>
              <span className="d-none d-lg-inline">Wishlist</span>
              {wishlistItemCount > 0 && (
                <Badge className="wishlist-badge">
                  {wishlistItemCount}
                </Badge>
              )}
            </Nav.Link>

            {/* Cart */}
            <Nav.Link as={Link} to="/cart" className="cart-icon position-relative animate-fadeInRight">
              <i className="fas fa-shopping-cart me-1"></i>
              <span className="d-none d-lg-inline">Cart</span>
              {cartItemCount > 0 && (
                <Badge className="cart-badge">
                  {cartItemCount}
                </Badge>
              )}
            </Nav.Link>

            {/* User Menu */}
            {isAuthenticated ? (
              <ProfileDropdown />
            ) : (
              <div className="d-flex gap-2 animate-fadeInRight">
                <Button 
                  as={Link} 
                  to="/login" 
                  variant="outline-primary"
                  className="btn-sm"
                  style={{
                    borderRadius: '20px',
                    padding: '6px 16px',
                    fontWeight: '500',
                    border: '2px solid var(--primary-color)',
                    color: 'var(--primary-color)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <i className="fas fa-sign-in-alt me-1"></i>
                  <span className="d-none d-lg-inline">Login</span>
                </Button>
                <Button 
                  as={Link} 
                  to="/register" 
                  className="btn-sm btn-amazon"
                  style={{
                    borderRadius: '20px',
                    padding: '6px 16px',
                    fontWeight: '500'
                  }}
                >
                  <i className="fas fa-user-plus me-1"></i>
                  <span className="d-none d-lg-inline">Register</span>
                </Button>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Navbar>
    </header>
  );
};

export default Header;
