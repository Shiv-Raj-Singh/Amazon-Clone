import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer 
      className="footer text-white py-5"
      style={{
        background: 'linear-gradient(135deg, #2C3E50 0%, #34495E 100%)',
        marginTop: 'auto'
      }}
    >
      <Container>
        <Row className="g-4">
          <Col md={3} className="mb-4">
            <div className="mb-3">
              <h4 className="fw-bold text-gradient mb-3">
                <img 
                  src="/logo.svg" 
                  alt="ShopHub" 
                  height="30" 
                  className="me-2"
                />
                ShopHub
              </h4>
              <p className="text-light">
                Your ultimate shopping destination with the best products, 
                amazing deals, and exceptional service.
              </p>
            </div>
            <div className="d-flex gap-3">
              <a href="#" className="text-light fs-4">
                <i className="fab fa-facebook"></i>
              </a>
              <a href="#" className="text-light fs-4">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="text-light fs-4">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" className="text-light fs-4">
                <i className="fab fa-linkedin"></i>
              </a>
            </div>
          </Col>
          
          <Col md={3} className="mb-4">
            <h5 className="fw-bold mb-3" style={{ color: '#FF6B35' }}>Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/about" className="text-light text-decoration-none">
                  <i className="fas fa-info-circle me-2"></i>About Us
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/products" className="text-light text-decoration-none">
                  <i className="fas fa-shopping-bag me-2"></i>Products
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/contact" className="text-light text-decoration-none">
                  <i className="fas fa-envelope me-2"></i>Contact
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/careers" className="text-light text-decoration-none">
                  <i className="fas fa-briefcase me-2"></i>Careers
                </Link>
              </li>
            </ul>
          </Col>
          
          <Col md={3} className="mb-4">
            <h5 className="fw-bold mb-3" style={{ color: '#FF6B35' }}>Customer Service</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/help" className="text-light text-decoration-none">
                  <i className="fas fa-question-circle me-2"></i>Help Center
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/shipping" className="text-light text-decoration-none">
                  <i className="fas fa-shipping-fast me-2"></i>Shipping Info
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/returns" className="text-light text-decoration-none">
                  <i className="fas fa-undo me-2"></i>Returns
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/track" className="text-light text-decoration-none">
                  <i className="fas fa-truck me-2"></i>Track Order
                </Link>
              </li>
            </ul>
          </Col>
          
          <Col md={3} className="mb-4">
            <h5 className="fw-bold mb-3" style={{ color: '#FF6B35' }}>Developer</h5>
            <div className="text-center">
              <div 
                className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                style={{
                  width: '80px',
                  height: '80px',
                  background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                  borderRadius: '50%',
                  color: 'white'
                }}
              >
                <i className="fas fa-user-tie" style={{ fontSize: '2rem' }}></i>
              </div>
              <h6 className="fw-bold text-gradient mb-2">Shiv Raj Singh</h6>
              <p className="text-light small mb-3">
                Full Stack Developer & E-Commerce Specialist
              </p>
              <div className="d-flex gap-2 justify-content-center">
                <a href="#" className="text-light">
                  <i className="fab fa-github fs-5"></i>
                </a>
                <a href="#" className="text-light">
                  <i className="fab fa-linkedin fs-5"></i>
                </a>
                <a href="#" className="text-light">
                  <i className="fas fa-envelope fs-5"></i>
                </a>
              </div>
            </div>
          </Col>
        </Row>
        
        <hr className="my-4" style={{ borderColor: 'rgba(255,255,255,0.2)' }} />
        
        <Row className="align-items-center">
          <Col md={6}>
            <p className="mb-0 text-light small">
              © 2024 ShopHub. All rights reserved. | 
              <span className="text-gradient fw-bold"> Created by Shiv Raj Singh</span>
            </p>
          </Col>
          <Col md={6} className="text-md-end">
            <div className="d-flex gap-3 justify-content-md-end flex-wrap">
              <Link to="/privacy" className="text-light small text-decoration-none">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-light small text-decoration-none">
                Terms of Service
              </Link>
              <Link to="/cookies" className="text-light small text-decoration-none">
                Cookie Policy
              </Link>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;