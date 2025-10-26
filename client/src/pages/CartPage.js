import React, { useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchCart, updateCartItem, removeFromCart, clearCart } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';

const CartPage = () => {
  const dispatch = useDispatch();
  const { items, loading, error, totalItems, totalPrice } = useSelector(state => state.cart);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      dispatch(removeFromCart(itemId));
    } else {
      dispatch(updateCartItem({ itemId, quantity: newQuantity }));
    }
  };

  const handleRemoveItem = (itemId) => {
    dispatch(removeFromCart(itemId));
  };

  const handleClearCart = () => {
    dispatch(clearCart());
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading cart...</span>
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
        <title>Shopping Cart - ShopHub</title>
        <meta name="description" content="Review your shopping cart items and proceed to checkout." />
      </Helmet>

      <Container className="py-5">
        <Row>
          <Col>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h1>Shopping Cart</h1>
              {totalItems > 0 && (
                <Badge bg="primary" className="fs-6">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'}
                </Badge>
              )}
            </div>

            {(totalItems || 0) === 0 ? (
              <Card className="text-center py-5">
                <Card.Body>
                  <h3>Your cart is empty</h3>
                  <p className="text-muted">Add some products to get started!</p>
                  <Link to="/products" className="btn btn-primary">
                    Continue Shopping
                  </Link>
                </Card.Body>
              </Card>
            ) : (
              <Row>
                <Col lg={8}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h4>Cart Items</h4>
                    <Button variant="outline-danger" size="sm" onClick={handleClearCart}>
                      Clear Cart
                    </Button>
                  </div>
                  
                  {items.map((item) => (
                    <Card key={item.id} className="mb-3">
                      <Card.Body>
                        <Row className="align-items-center">
                          <Col md={2}>
                            <img
                              src={item.product?.imageUrls?.[0] || '/placeholder-image.jpg'}
                              alt={item.product?.name}
                              className="img-fluid rounded"
                              style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                            />
                          </Col>
                          <Col md={4}>
                            <h6 className="mb-1">{item.product?.name}</h6>
                            <p className="text-muted mb-0 small">{item.product?.description}</p>
                            <Badge bg="secondary" className="mt-1">
                              {item.product?.category}
                            </Badge>
                          </Col>
                          <Col md={2}>
                            <div className="d-flex align-items-center">
                              <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                              >
                                -
                              </Button>
                              <span className="mx-2">{item.quantity}</span>
                              <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                              >
                                +
                              </Button>
                            </div>
                          </Col>
                          <Col md={2}>
                            <h6 className="mb-0">${(item.price || 0).toFixed(2)}</h6>
                            <small className="text-muted">each</small>
                          </Col>
                          <Col md={2}>
                            <div className="text-end">
                              <h6 className="mb-1">${((item.price || 0) * (item.quantity || 0)).toFixed(2)}</h6>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleRemoveItem(item.id)}
                              >
                                Remove
                              </Button>
                            </div>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  ))}
                </Col>

                <Col lg={4}>
                  <Card className="sticky-top">
                    <Card.Header>
                      <h5>Order Summary</h5>
                    </Card.Header>
                    <Card.Body>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Subtotal ({totalItems || 0} items):</span>
                        <span>${(totalPrice || 0).toFixed(2)}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Shipping:</span>
                        <span className="text-success">Free</span>
                      </div>
                      <hr />
                      <div className="d-flex justify-content-between mb-3">
                        <strong>Total:</strong>
                        <strong>${(totalPrice || 0).toFixed(2)}</strong>
                      </div>
                      <Link to="/checkout" className="btn btn-primary w-100 mb-2">
                        Proceed to Checkout
                      </Link>
                      <Link to="/products" className="btn btn-outline-secondary w-100">
                        Continue Shopping
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            )}
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default CartPage;
