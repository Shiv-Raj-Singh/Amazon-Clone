import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createOrder } from '../store/slices/orderSlice';
import { clearCart } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, totalPrice, totalItems } = useSelector(state => state.cart);
  const { user } = useSelector(state => state.auth);
  const { loading, error } = useSelector(state => state.orders);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    paymentMethod: 'card'
  });

  const [cardData, setCardData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: ''
  });

  useEffect(() => {
    if (totalItems === 0) {
      navigate('/cart');
      return;
    }

    // Pre-fill form with user data if available
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: user.name?.split(' ')[0] || '',
        lastName: user.name?.split(' ').slice(1).join(' ') || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        zipCode: user.zipCode || '',
        country: user.country || ''
      }));
    }
  }, [user, totalItems, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    setCardData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }

    const orderData = {
      items: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      })),
      shippingAddress: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country
      },
      contactInfo: {
        email: formData.email,
        phone: formData.phone
      },
      paymentMethod: formData.paymentMethod,
      totalAmount: totalPrice,
      cardData: formData.paymentMethod === 'card' ? cardData : null
    };

    try {
      const result = await dispatch(createOrder(orderData)).unwrap();
      toast.success('Order placed successfully!');
      dispatch(clearCart());
      navigate(`/order/${result.order.id}`);
    } catch (error) {
      toast.error(error || 'Failed to place order');
    }
  };

  if (totalItems === 0) {
    return null; // Will redirect to cart
  }

  return (
    <>
      <Helmet>
        <title>Checkout - ShopHub</title>
        <meta name="description" content="Complete your purchase securely with our checkout process." />
      </Helmet>

      <Container className="py-5">
        <Row>
          <Col lg={8}>
            <h1 className="mb-4">Checkout</h1>
            
            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              {/* Shipping Information */}
              <Card className="mb-4">
                <Card.Header>
                  <h5>Shipping Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>First Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Last Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email *</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone *</Form.Label>
                        <Form.Control
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Form.Group className="mb-3">
                    <Form.Label>Address *</Form.Label>
                    <Form.Control
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                  <Row>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>City *</Form.Label>
                        <Form.Control
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>State *</Form.Label>
                        <Form.Control
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>ZIP Code *</Form.Label>
                        <Form.Control
                          type="text"
                          name="zipCode"
                          value={formData.zipCode}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Form.Group className="mb-3">
                    <Form.Label>Country *</Form.Label>
                    <Form.Control
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </Card.Body>
              </Card>

              {/* Payment Information */}
              <Card className="mb-4">
                <Card.Header>
                  <h5>Payment Information</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>Payment Method *</Form.Label>
                    <Form.Select
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="card">Credit/Debit Card</option>
                      <option value="upi">UPI</option>
                      <option value="netbanking">Net Banking</option>
                      <option value="wallet">Digital Wallet</option>
                      <option value="cod">Cash on Delivery</option>
                    </Form.Select>
                  </Form.Group>

                  {formData.paymentMethod === 'card' && (
                    <>
                      <Form.Group className="mb-3">
                        <Form.Label>Card Number *</Form.Label>
                        <Form.Control
                          type="text"
                          name="cardNumber"
                          value={cardData.cardNumber}
                          onChange={handleCardChange}
                          placeholder="1234 5678 9012 3456"
                          required
                        />
                      </Form.Group>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Expiry Date *</Form.Label>
                            <Form.Control
                              type="text"
                              name="expiryDate"
                              value={cardData.expiryDate}
                              onChange={handleCardChange}
                              placeholder="MM/YY"
                              required
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>CVV *</Form.Label>
                            <Form.Control
                              type="text"
                              name="cvv"
                              value={cardData.cvv}
                              onChange={handleCardChange}
                              placeholder="123"
                              required
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Form.Group className="mb-3">
                        <Form.Label>Cardholder Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="cardName"
                          value={cardData.cardName}
                          onChange={handleCardChange}
                          required
                        />
                      </Form.Group>
                    </>
                  )}

                  {formData.paymentMethod === 'upi' && (
                    <>
                      <Form.Group className="mb-3">
                        <Form.Label>UPI ID *</Form.Label>
                        <Form.Control
                          type="text"
                          name="upiId"
                          value={cardData.upiId || ''}
                          onChange={handleCardChange}
                          placeholder="yourname@paytm"
                          required
                        />
                        <Form.Text className="text-muted">
                          Enter your UPI ID (e.g., yourname@paytm, yourname@googlepay)
                        </Form.Text>
                      </Form.Group>
                      <Alert variant="info">
                        You will be redirected to your UPI app to complete the payment.
                      </Alert>
                    </>
                  )}

                  {formData.paymentMethod === 'netbanking' && (
                    <>
                      <Form.Group className="mb-3">
                        <Form.Label>Select Bank *</Form.Label>
                        <Form.Select
                          name="bank"
                          value={cardData.bank || ''}
                          onChange={handleCardChange}
                          required
                        >
                          <option value="">Select your bank</option>
                          <option value="sbi">State Bank of India</option>
                          <option value="hdfc">HDFC Bank</option>
                          <option value="icici">ICICI Bank</option>
                          <option value="axis">Axis Bank</option>
                          <option value="kotak">Kotak Mahindra Bank</option>
                          <option value="pnb">Punjab National Bank</option>
                          <option value="bob">Bank of Baroda</option>
                          <option value="canara">Canara Bank</option>
                        </Form.Select>
                      </Form.Group>
                      <Alert variant="info">
                        You will be redirected to your bank's net banking portal.
                      </Alert>
                    </>
                  )}

                  {formData.paymentMethod === 'wallet' && (
                    <>
                      <Form.Group className="mb-3">
                        <Form.Label>Select Wallet *</Form.Label>
                        <Form.Select
                          name="wallet"
                          value={cardData.wallet || ''}
                          onChange={handleCardChange}
                          required
                        >
                          <option value="">Select your wallet</option>
                          <option value="paytm">Paytm</option>
                          <option value="phonepe">PhonePe</option>
                          <option value="googlepay">Google Pay</option>
                          <option value="amazonpay">Amazon Pay</option>
                          <option value="mobikwik">MobiKwik</option>
                        </Form.Select>
                      </Form.Group>
                      <Alert variant="info">
                        You will be redirected to your wallet app to complete the payment.
                      </Alert>
                    </>
                  )}

                  {formData.paymentMethod === 'paypal' && (
                    <Alert variant="info">
                      You will be redirected to PayPal to complete your payment.
                    </Alert>
                  )}

                  {formData.paymentMethod === 'cod' && (
                    <Alert variant="warning">
                      Cash on Delivery - Payment will be collected when your order is delivered.
                    </Alert>
                  )}
                </Card.Body>
              </Card>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="w-100"
              >
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Processing Order...
                  </>
                ) : (
                  `Place Order - $${(totalPrice || 0).toFixed(2)}`
                )}
              </Button>
            </Form>
          </Col>

          <Col lg={4}>
            <Card className="sticky-top">
              <Card.Header>
                <h5>Order Summary</h5>
              </Card.Header>
              <Card.Body>
                <div className="mb-3">
                  <h6>Items ({totalItems})</h6>
                  {items.map((item) => (
                    <div key={item.id} className="d-flex justify-content-between mb-2">
                      <div>
                        <small>{item.product?.name}</small>
                        <br />
                        <small className="text-muted">Qty: {item.quantity}</small>
                      </div>
                      <small>${(item.price * item.quantity).toFixed(2)}</small>
                    </div>
                  ))}
                </div>
                <hr />
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal:</span>
                  <span>${(totalPrice || 0).toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Shipping:</span>
                  <span className="text-success">Free</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Tax:</span>
                  <span>$0.00</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between">
                  <strong>Total:</strong>
                  <strong>${(totalPrice || 0).toFixed(2)}</strong>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default CheckoutPage;
