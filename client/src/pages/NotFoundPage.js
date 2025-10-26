import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const NotFoundPage = () => {
  return (
    <>
      <Helmet>
        <title>404 - Page Not Found | AmazonClone</title>
        <meta name="description" content="The page you're looking for doesn't exist." />
      </Helmet>

      <Container className="py-5">
        <Row className="justify-content-center text-center">
          <Col md={8} lg={6}>
            <div className="empty-state">
              <i className="fas fa-exclamation-triangle"></i>
              <h1 className="display-1 fw-bold text-primary">404</h1>
              <h3>Page Not Found</h3>
              <p className="lead text-muted mb-4">
                Sorry, the page you're looking for doesn't exist or has been moved.
              </p>
              
              <div className="d-flex gap-3 justify-content-center">
                <Button as={Link} to="/" variant="primary" size="lg">
                  <i className="fas fa-home me-2"></i>
                  Go Home
                </Button>
                <Button as={Link} to="/products" variant="outline-primary" size="lg">
                  <i className="fas fa-shopping-bag me-2"></i>
                  Browse Products
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default NotFoundPage;
