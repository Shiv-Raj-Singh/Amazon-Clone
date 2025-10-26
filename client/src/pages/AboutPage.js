import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const AboutPage = () => {
  return (
    <>
      <Helmet>
        <title>About ShopHub - Your Ultimate Shopping Experience</title>
        <meta name="description" content="Learn about ShopHub, the modern e-commerce platform created by Shiv Raj Singh. Discover our mission, values, and commitment to providing the best shopping experience." />
      </Helmet>

      <div className="about-page">
        {/* Hero Section */}
        <section 
          className="py-5 text-white position-relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #2C3E50 0%, #34495E 100%)',
            minHeight: '50vh',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <Container className="position-relative" style={{ zIndex: 2 }}>
            <Row className="text-center">
              <Col>
                <h1 className="display-3 fw-bold mb-4 animate-fadeInUp">
                  About <span className="text-gradient">ShopHub</span>
                </h1>
                <p className="lead mb-0 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
                  Your Ultimate Shopping Experience
                </p>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Mission Section */}
        <section className="py-5">
          <Container>
            <Row className="align-items-center">
              <Col lg={6} className="animate-fadeInLeft">
                <h2 className="display-5 fw-bold mb-4 text-gradient">Our Mission</h2>
                <p className="lead mb-4">
                  At ShopHub, we believe that shopping should be an enjoyable, seamless experience. 
                  Our mission is to provide you with the best products at unbeatable prices, 
                  delivered with exceptional service.
                </p>
                <p className="mb-4">
                  We're committed to revolutionizing the e-commerce landscape by combining 
                  cutting-edge technology with customer-centric design, ensuring every 
                  interaction with our platform is memorable and satisfying.
                </p>
                <Button 
                  as={Link} 
                  to="/products" 
                  className="btn-amazon btn-lg px-4 py-3"
                  style={{ borderRadius: '25px' }}
                >
                  <i className="fas fa-shopping-cart me-2"></i>
                  Start Shopping
                </Button>
              </Col>
              <Col lg={6} className="animate-fadeInRight">
                <div 
                  className="text-center p-5"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.1), rgba(247, 147, 30, 0.1))',
                    borderRadius: '20px',
                    border: '2px solid rgba(255, 107, 53, 0.2)'
                  }}
                >
                  <i className="fas fa-bullseye text-primary" style={{ fontSize: '4rem' }}></i>
                  <h4 className="mt-3 fw-bold">Customer First</h4>
                  <p className="text-muted">Every decision we make is guided by our commitment to our customers.</p>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Creator Section */}
        <section className="py-5 bg-light">
          <Container>
            <Row className="text-center mb-5">
              <Col>
                <h2 className="display-5 fw-bold mb-3 text-gradient">Meet the Creator</h2>
                <p className="lead text-muted">The visionary behind ShopHub</p>
              </Col>
            </Row>
            <Row className="justify-content-center">
              <Col lg={8}>
                <Card className="border-0 shadow-lg hover-lift">
                  <Card.Body className="p-5 text-center">
                    <div 
                      className="mx-auto mb-4 d-flex align-items-center justify-content-center"
                      style={{
                        width: '120px',
                        height: '120px',
                        background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                        borderRadius: '50%',
                        color: 'white'
                      }}
                    >
                      <i className="fas fa-user-tie" style={{ fontSize: '3rem' }}></i>
                    </div>
                    <h3 className="fw-bold mb-3 text-gradient">Shiv Raj Singh</h3>
                    <h5 className="text-primary mb-3">Full Stack Developer & E-Commerce Specialist</h5>
                    <p className="lead mb-4">
                      Shiv Raj Singh is a passionate full-stack developer with expertise in modern web technologies. 
                      With a deep understanding of e-commerce platforms and user experience design, 
                      Shiv created ShopHub to demonstrate the power of modern web development.
                    </p>
                    <div className="row g-3 mb-4">
                      <div className="col-md-4">
                        <div className="p-3 bg-white rounded shadow-sm">
                          <i className="fas fa-code text-primary mb-2" style={{ fontSize: '1.5rem' }}></i>
                          <h6 className="fw-bold">Full Stack</h6>
                          <small className="text-muted">React, Node.js, DynamoDB</small>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="p-3 bg-white rounded shadow-sm">
                          <i className="fas fa-mobile-alt text-primary mb-2" style={{ fontSize: '1.5rem' }}></i>
                          <h6 className="fw-bold">Mobile First</h6>
                          <small className="text-muted">Responsive Design</small>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="p-3 bg-white rounded shadow-sm">
                          <i className="fas fa-cloud text-primary mb-2" style={{ fontSize: '1.5rem' }}></i>
                          <h6 className="fw-bold">Cloud Native</h6>
                          <small className="text-muted">AWS, Scalable Architecture</small>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex gap-3 justify-content-center flex-wrap">
                      <Button 
                        variant="outline-primary"
                        className="px-4 py-2"
                        style={{ borderRadius: '20px' }}
                      >
                        <i className="fab fa-github me-2"></i>
                        GitHub
                      </Button>
                      <Button 
                        variant="outline-info"
                        className="px-4 py-2"
                        style={{ borderRadius: '20px' }}
                      >
                        <i className="fab fa-linkedin me-2"></i>
                        LinkedIn
                      </Button>
                      <Button 
                        variant="outline-success"
                        className="px-4 py-2"
                        style={{ borderRadius: '20px' }}
                      >
                        <i className="fas fa-envelope me-2"></i>
                        Contact
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Technology Stack */}
        <section className="py-5">
          <Container>
            <Row className="text-center mb-5">
              <Col>
                <h2 className="display-5 fw-bold mb-3 text-gradient">Technology Stack</h2>
                <p className="lead text-muted">Built with modern, cutting-edge technologies</p>
              </Col>
            </Row>
            <Row className="g-4">
              <Col md={6} lg={3} className="animate-fadeInUp">
                <Card className="h-100 border-0 shadow-sm hover-lift text-center">
                  <Card.Body className="p-4">
                    <div 
                      className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                      style={{
                        width: '80px',
                        height: '80px',
                        background: 'linear-gradient(135deg, #61DAFB, #21D4FD)',
                        borderRadius: '15px',
                        color: 'white'
                      }}
                    >
                      <i className="fab fa-react" style={{ fontSize: '2.5rem' }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">React</h5>
                    <p className="text-muted small">Modern UI library for building interactive user interfaces</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6} lg={3} className="animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
                <Card className="h-100 border-0 shadow-sm hover-lift text-center">
                  <Card.Body className="p-4">
                    <div 
                      className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                      style={{
                        width: '80px',
                        height: '80px',
                        background: 'linear-gradient(135deg, #68D391, #4FD1C7)',
                        borderRadius: '15px',
                        color: 'white'
                      }}
                    >
                      <i className="fab fa-node-js" style={{ fontSize: '2.5rem' }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">Node.js</h5>
                    <p className="text-muted small">Server-side JavaScript runtime for scalable applications</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6} lg={3} className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
                <Card className="h-100 border-0 shadow-sm hover-lift text-center">
                  <Card.Body className="p-4">
                    <div 
                      className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                      style={{
                        width: '80px',
                        height: '80px',
                        background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                        borderRadius: '15px',
                        color: 'white'
                      }}
                    >
                      <i className="fas fa-database" style={{ fontSize: '2.5rem' }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">DynamoDB</h5>
                    <p className="text-muted small">NoSQL database for high-performance applications</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6} lg={3} className="animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
                <Card className="h-100 border-0 shadow-sm hover-lift text-center">
                  <Card.Body className="p-4">
                    <div 
                      className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                      style={{
                        width: '80px',
                        height: '80px',
                        background: 'linear-gradient(135deg, #DC382D, #E74C3C)',
                        borderRadius: '15px',
                        color: 'white'
                      }}
                    >
                      <i className="fas fa-memory" style={{ fontSize: '2.5rem' }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">Redis</h5>
                    <p className="text-muted small">In-memory data store for caching and sessions</p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Values Section */}
        <section className="py-5 bg-light">
          <Container>
            <Row className="text-center mb-5">
              <Col>
                <h2 className="display-5 fw-bold mb-3 text-gradient">Our Values</h2>
                <p className="lead text-muted">The principles that guide everything we do</p>
              </Col>
            </Row>
            <Row className="g-4">
              <Col md={4} className="animate-fadeInUp">
                <div className="text-center">
                  <div 
                    className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: '100px',
                      height: '100px',
                      background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                      borderRadius: '50%',
                      color: 'white'
                    }}
                  >
                    <i className="fas fa-heart" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h4 className="fw-bold mb-3">Customer-Centric</h4>
                  <p className="text-muted">
                    Every feature, every design decision, and every line of code is created 
                    with our customers' needs and satisfaction in mind.
                  </p>
                </div>
              </Col>
              <Col md={4} className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
                <div className="text-center">
                  <div 
                    className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: '100px',
                      height: '100px',
                      background: 'linear-gradient(135deg, #F7931E, #FFD23F)',
                      borderRadius: '50%',
                      color: 'white'
                    }}
                  >
                    <i className="fas fa-lightbulb" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h4 className="fw-bold mb-3">Innovation</h4>
                  <p className="text-muted">
                    We constantly push the boundaries of what's possible in e-commerce, 
                    embracing new technologies and creative solutions.
                  </p>
                </div>
              </Col>
              <Col md={4} className="animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
                <div className="text-center">
                  <div 
                    className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: '100px',
                      height: '100px',
                      background: 'linear-gradient(135deg, #FFD23F, #27AE60)',
                      borderRadius: '50%',
                      color: 'white'
                    }}
                  >
                    <i className="fas fa-shield-alt" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h4 className="fw-bold mb-3">Trust & Security</h4>
                  <p className="text-muted">
                    Your data and privacy are our top priorities. We implement the highest 
                    security standards to protect your information.
                  </p>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Contact CTA */}
        <section 
          className="py-5 text-white"
          style={{
            background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FFD23F 100%)'
          }}
        >
          <Container>
            <Row className="text-center">
              <Col>
                <h2 className="display-5 fw-bold mb-4">Ready to Experience ShopHub?</h2>
                <p className="lead mb-4">
                  Join thousands of satisfied customers who trust ShopHub for their shopping needs.
                </p>
                <div className="d-flex gap-3 justify-content-center flex-wrap">
                  <Button 
                    as={Link} 
                    to="/products" 
                    variant="light"
                    className="btn-lg px-5 py-3"
                    style={{ borderRadius: '25px', fontWeight: '600' }}
                  >
                    <i className="fas fa-shopping-cart me-2"></i>
                    Start Shopping
                  </Button>
                  <Button 
                    as={Link} 
                    to="/contact" 
                    variant="outline-light"
                    className="btn-lg px-5 py-3"
                    style={{ borderRadius: '25px', fontWeight: '600' }}
                  >
                    <i className="fas fa-envelope me-2"></i>
                    Contact Us
                  </Button>
                </div>
              </Col>
            </Row>
          </Container>
        </section>
      </div>
    </>
  );
};

export default AboutPage;
