import React, { useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchWishlist, removeFromWishlist, clearWishlist } from '../store/slices/wishlistSlice';
import { addToCart } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';

const WishlistPage = () => {
  const dispatch = useDispatch();
  const { items, loading, error, totalItems } = useSelector(state => state.wishlist);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const handleRemoveFromWishlist = (itemId) => {
    dispatch(removeFromWishlist(itemId));
    toast.success('Removed from wishlist');
  };

  const handleAddToCart = (productId) => {
    dispatch(addToCart({ productId, quantity: 1 }));
    toast.success('Added to cart');
  };

  const handleClearWishlist = () => {
    dispatch(clearWishlist());
    toast.success('Wishlist cleared');
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading wishlist...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <>
      <Helmet>
        <title>Wishlist - ShopHub</title>
        <meta name="description" content="View your saved items and add them to cart." />
      </Helmet>

      <Container className="py-5">
        <Row>
          <Col>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h1>My Wishlist</h1>
              {totalItems > 0 && (
                <Badge bg="primary" className="fs-6">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'}
                </Badge>
              )}
            </div>

            {totalItems === 0 ? (
              <Card className="text-center py-5">
                <Card.Body>
                  <h3>Your wishlist is empty</h3>
                  <p className="text-muted">Save items you love for later!</p>
                  <Link to="/products" className="btn btn-primary">
                    Start Shopping
                  </Link>
                </Card.Body>
              </Card>
            ) : (
              <>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4>Saved Items</h4>
                  <Button variant="outline-danger" size="sm" onClick={handleClearWishlist}>
                    Clear Wishlist
                  </Button>
                </div>

                <Row>
                  {items.map((item) => (
                    <Col key={item.id} lg={4} md={6} className="mb-4">
                      <Card className="h-100">
                        <div className="position-relative">
                          <img
                            src={item.product?.imageUrls?.[0] || '/placeholder-image.jpg'}
                            alt={item.product?.name}
                            className="card-img-top"
                            style={{ height: '200px', objectFit: 'cover' }}
                          />
                          <Button
                            variant="outline-danger"
                            size="sm"
                            className="position-absolute top-0 end-0 m-2"
                            onClick={() => handleRemoveFromWishlist(item.id)}
                          >
                            <i className="fas fa-heart-broken"></i>
                          </Button>
                        </div>
                        <Card.Body className="d-flex flex-column">
                          <h6 className="card-title">{item.product?.name}</h6>
                          <p className="card-text text-muted small flex-grow-1">
                            {item.product?.description?.substring(0, 100)}...
                          </p>
                          <div className="mb-2">
                            <Badge bg="secondary" className="me-2">
                              {item.product?.category}
                            </Badge>
                            {item.product?.averageRating && (
                              <Badge bg="warning" text="dark">
                                ⭐ {item.product.averageRating}
                              </Badge>
                            )}
                          </div>
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <h6 className="mb-0 text-primary">
                                ${item.product?.price?.toFixed(2)}
                              </h6>
                              {item.product?.originalPrice && item.product.originalPrice > item.product.price && (
                                <small className="text-muted text-decoration-line-through">
                                  ${item.product.originalPrice.toFixed(2)}
                                </small>
                              )}
                            </div>
                            <div>
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleAddToCart(item.product?.id)}
                                className="me-2"
                              >
                                Add to Cart
                              </Button>
                              <Link
                                to={`/product/${item.product?.id}`}
                                className="btn btn-outline-secondary btn-sm"
                              >
                                View Details
                              </Link>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>

                <div className="text-center mt-4">
                  <Link to="/products" className="btn btn-outline-primary">
                    Continue Shopping
                  </Link>
                </div>
              </>
            )}
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default WishlistPage;
