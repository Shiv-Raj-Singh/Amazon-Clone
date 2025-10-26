import React, { useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

import { fetchFeaturedProducts } from '../store/slices/productSlice';
import { fetchCategories } from '../store/slices/categorySlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProductCard from '../components/products/ProductCard';

const HomePage = () => {
  const dispatch = useDispatch();
  const { featuredProducts, isLoading } = useSelector((state) => state.products);
  const { categories } = useSelector((state) => state.categories);

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  if (isLoading) {
    return <LoadingSpinner text="Loading amazing products..." />;
  }

  return (
    <>
      <Helmet>
        <title>ShopHub - Your Ultimate Shopping Experience</title>
        <meta name="description" content="Discover amazing products at unbeatable prices. Shop with confidence and enjoy fast, reliable delivery at ShopHub." />
      </Helmet>

      <div className="home-page">
        {/* Hero Section */}
        <section 
          className="hero-section text-white py-5 position-relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FFD23F 100%)',
            minHeight: '70vh',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          {/* Animated Background Elements */}
          <div className="position-absolute top-0 start-0 w-100 h-100" style={{ zIndex: 1 }}>
            <div className="position-absolute" style={{ top: '10%', left: '10%', animation: 'float 6s ease-in-out infinite' }}>
              <i className="fas fa-shopping-bag text-white opacity-25" style={{ fontSize: '3rem' }}></i>
            </div>
            <div className="position-absolute" style={{ top: '20%', right: '15%', animation: 'float 8s ease-in-out infinite reverse' }}>
              <i className="fas fa-heart text-white opacity-25" style={{ fontSize: '2rem' }}></i>
            </div>
            <div className="position-absolute" style={{ bottom: '20%', left: '20%', animation: 'float 7s ease-in-out infinite' }}>
              <i className="fas fa-star text-white opacity-25" style={{ fontSize: '2.5rem' }}></i>
            </div>
            <div className="position-absolute" style={{ bottom: '30%', right: '10%', animation: 'float 9s ease-in-out infinite reverse' }}>
              <i className="fas fa-gift text-white opacity-25" style={{ fontSize: '2.2rem' }}></i>
            </div>
          </div>

          <Container className="position-relative" style={{ zIndex: 2 }}>
            <Row className="align-items-center">
              <Col lg={6} className="animate-fadeInLeft">
                <h1 className="display-3 fw-bold mb-4 text-white">
                  Welcome to <span className="text-warning">ShopHub</span>
                </h1>
                <p className="lead mb-4 text-white-50" style={{ fontSize: '1.2rem' }}>
                  Discover amazing products at unbeatable prices. Shop with confidence and enjoy fast, reliable delivery.
                </p>
                <div className="d-flex gap-3 flex-wrap">
                  <Button 
                    as={Link} 
                    to="/products" 
                    className="btn btn-light btn-lg px-4 py-3 hover-lift"
                    style={{
                      borderRadius: '25px',
                      fontWeight: '600',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <i className="fas fa-shopping-cart me-2"></i>
                    Shop Now
                  </Button>
                  <Button 
                    as={Link} 
                    to="/categories" 
                    variant="outline-light"
                    className="btn-lg px-4 py-3 hover-lift"
                    style={{
                      borderRadius: '25px',
                      fontWeight: '600',
                      border: '2px solid rgba(255,255,255,0.8)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <i className="fas fa-th-large me-2"></i>
                    Browse Categories
                  </Button>
                </div>
              </Col>
              <Col lg={6} className="text-center animate-fadeInRight">
                <div className="hero-image position-relative">
                  <div 
                    className="position-relative d-inline-block"
                    style={{
                      background: 'rgba(255,255,255,0.1)',
                      borderRadius: '50%',
                      padding: '3rem',
                      backdropFilter: 'blur(10px)',
                      border: '2px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    <i className="fas fa-shopping-bag text-white" style={{ fontSize: '6rem' }}></i>
                  </div>
                  {/* Floating elements around the main icon */}
                  <div className="position-absolute" style={{ top: '10%', right: '10%', animation: 'bounce 2s infinite' }}>
                    <i className="fas fa-star text-warning" style={{ fontSize: '1.5rem' }}></i>
                  </div>
                  <div className="position-absolute" style={{ bottom: '20%', left: '10%', animation: 'bounce 2s infinite 0.5s' }}>
                    <i className="fas fa-heart text-danger" style={{ fontSize: '1.2rem' }}></i>
                  </div>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Features Section */}
        <section className="py-5 bg-light">
          <Container>
            <Row className="text-center mb-5">
              <Col>
                <h2 className="display-5 fw-bold mb-3 text-gradient">Why Choose ShopHub?</h2>
                <p className="lead text-muted">Experience shopping like never before</p>
              </Col>
            </Row>
            <Row className="g-4">
              <Col md={4} className="animate-fadeInUp">
                <Card className="h-100 border-0 shadow-sm hover-lift">
                  <Card.Body className="text-center p-4">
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
                      <i className="fas fa-shipping-fast" style={{ fontSize: '2rem' }}></i>
                    </div>
                    <h5 className="fw-bold mb-3">Fast Delivery</h5>
                    <p className="text-muted">Get your orders delivered quickly with our express shipping options.</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4} className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
                <Card className="h-100 border-0 shadow-sm hover-lift">
                  <Card.Body className="text-center p-4">
                    <div 
                      className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                      style={{
                        width: '80px',
                        height: '80px',
                        background: 'linear-gradient(135deg, #F7931E, #FFD23F)',
                        borderRadius: '50%',
                        color: 'white'
                      }}
                    >
                      <i className="fas fa-shield-alt" style={{ fontSize: '2rem' }}></i>
                    </div>
                    <h5 className="fw-bold mb-3">Secure Shopping</h5>
                    <p className="text-muted">Shop with confidence with our secure payment and data protection.</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4} className="animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
                <Card className="h-100 border-0 shadow-sm hover-lift">
                  <Card.Body className="text-center p-4">
                    <div 
                      className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                      style={{
                        width: '80px',
                        height: '80px',
                        background: 'linear-gradient(135deg, #FFD23F, #27AE60)',
                        borderRadius: '50%',
                        color: 'white'
                      }}
                    >
                      <i className="fas fa-headset" style={{ fontSize: '2rem' }}></i>
                    </div>
                    <h5 className="fw-bold mb-3">24/7 Support</h5>
                    <p className="text-muted">Our customer support team is always here to help you.</p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Categories Section */}
        {categories && categories.length > 0 && (
          <section className="py-5">
            <Container>
              <Row className="text-center mb-5">
                <Col>
                  <h2 className="display-5 fw-bold mb-3 text-gradient">Shop by Category</h2>
                  <p className="lead text-muted">Find exactly what you're looking for</p>
                </Col>
              </Row>
              <Row className="g-4">
                {categories.slice(0, 6).map((category, index) => (
                  <Col md={4} lg={2} key={category.id} className="animate-fadeInUp" style={{ animationDelay: `${index * 0.1}s` }}>
                    <Card 
                      as={Link} 
                      to={`/products?category=${category.id}`}
                      className="h-100 border-0 shadow-sm hover-lift text-decoration-none"
                      style={{ transition: 'all 0.3s ease' }}
                    >
                      <Card.Body className="text-center p-4">
                        <div 
                          className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                          style={{
                            width: '60px',
                            height: '60px',
                            background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                            borderRadius: '12px',
                            color: 'white'
                          }}
                        >
                          <i className="fas fa-th-large" style={{ fontSize: '1.5rem' }}></i>
                        </div>
                        <h6 className="fw-bold mb-2 text-dark">{category.name}</h6>
                        <small className="text-muted">{category.description}</small>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
              <Row className="text-center mt-4">
                <Col>
                  <Button 
                    as={Link} 
                    to="/categories" 
                    variant="outline-primary"
                    className="btn-lg px-4 py-2"
                    style={{ borderRadius: '25px' }}
                  >
                    View All Categories
                  </Button>
                </Col>
              </Row>
            </Container>
          </section>
        )}

        {/* Featured Products Section */}
        {featuredProducts && featuredProducts.length > 0 && (
          <section className="py-5 bg-light">
            <Container>
              <Row className="text-center mb-5">
                <Col>
                  <h2 className="display-5 fw-bold mb-3 text-gradient">Featured Products</h2>
                  <p className="lead text-muted">Handpicked just for you</p>
                </Col>
              </Row>
              <Row className="g-4">
                {featuredProducts.slice(0, 8).map((product, index) => (
                  <Col md={6} lg={3} key={product.id} className="animate-fadeInUp" style={{ animationDelay: `${index * 0.1}s` }}>
                    <ProductCard product={product} />
                  </Col>
                ))}
              </Row>
              <Row className="text-center mt-5">
                <Col>
                  <Button 
                    as={Link} 
                    to="/products" 
                    className="btn-amazon btn-lg px-5 py-3"
                    style={{ borderRadius: '25px' }}
                  >
                    <i className="fas fa-shopping-cart me-2"></i>
                    View All Products
                  </Button>
                </Col>
              </Row>
            </Container>
          </section>
        )}

        {/* Newsletter Section */}
        <section 
          className="py-5 text-white"
          style={{
            background: 'linear-gradient(135deg, #2C3E50 0%, #34495E 100%)'
          }}
        >
          <Container>
            <Row className="align-items-center">
              <Col lg={6} className="animate-fadeInLeft">
                <h3 className="fw-bold mb-3">Stay Updated</h3>
                <p className="lead mb-0">Subscribe to our newsletter and never miss out on amazing deals!</p>
              </Col>
              <Col lg={6} className="animate-fadeInRight">
                <div className="d-flex gap-2 mt-3 mt-lg-0">
                  <input 
                    type="email" 
                    className="form-control form-control-lg"
                    placeholder="Enter your email"
                    style={{
                      borderRadius: '25px',
                      border: 'none',
                      padding: '12px 20px'
                    }}
                  />
                  <Button 
                    className="btn btn-warning btn-lg px-4"
                    style={{ borderRadius: '25px' }}
                  >
                    Subscribe
                  </Button>
                </div>
              </Col>
            </Row>
          </Container>
        </section>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
      `}</style>
    </>
  );
};

export default HomePage;