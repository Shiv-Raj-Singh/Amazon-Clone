import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, Form } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

import { fetchProduct, clearCurrentProduct } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import { addToWishlist } from '../store/slices/wishlistSlice';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import useAuth from '../hooks/useAuth';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();
  
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showAlert, setShowAlert] = useState(false);

  const { currentProduct, relatedProducts, isLoading, error } = useSelector((state) => state.products);
  const { loading: cartLoading } = useSelector((state) => state.cart);
  const { loading: wishlistLoading } = useSelector((state) => state.wishlist);

  useEffect(() => {
    if (id) {
      dispatch(fetchProduct(id));
    }
    
    return () => {
      dispatch(clearCurrentProduct());
    };
  }, [dispatch, id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await dispatch(addToCart({ 
        productId: currentProduct.id, 
        quantity 
      })).unwrap();
      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 3000);
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const handleAddToWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await dispatch(addToWishlist(currentProduct.id)).unwrap();
      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 3000);
    } catch (error) {
      console.error('Error adding to wishlist:', error);
    }
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    // Add to cart and navigate to checkout
    dispatch(addToCart({ 
      productId: currentProduct.id, 
      quantity 
    })).then(() => {
      navigate('/checkout');
    });
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading product details..." />;
  }

  if (error) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <i className="fas fa-exclamation-triangle text-warning" style={{ fontSize: '4rem' }}></i>
          <h3 className="mt-3 text-danger">Product Not Found</h3>
          <p className="text-muted mb-4">{error}</p>
          <Button variant="primary" onClick={() => navigate('/products')}>
            <i className="fas fa-arrow-left me-2"></i>
            Back to Products
          </Button>
        </div>
      </Container>
    );
  }

  if (!currentProduct) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Loading product...</p>
        </div>
      </Container>
    );
  }

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={i} className="fas fa-star text-warning"></i>);
    }

    if (hasHalfStar) {
      stars.push(<i key="half" className="fas fa-star-half-alt text-warning"></i>);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<i key={`empty-${i}`} className="far fa-star text-warning"></i>);
    }

    return stars;
  };

  return (
    <>
      <Helmet>
        <title>{currentProduct.name} - ShopHub</title>
        <meta name="description" content={currentProduct.description} />
      </Helmet>

      <div className="product-detail-page">
        {/* Breadcrumb */}
        <Container className="py-3">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/" className="text-decoration-none">Home</Link>
              </li>
              <li className="breadcrumb-item">
                <Link to="/products" className="text-decoration-none">Products</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                {currentProduct.name}
              </li>
            </ol>
          </nav>
        </Container>

        <Container className="py-4">
          <Row className="g-4">
            {/* Product Images */}
            <Col lg={6}>
              <Card className="border-0 shadow-sm">
                <Card.Body className="p-0">
                  <div className="position-relative">
                    <img
                      src={currentProduct.imageUrls?.[selectedImage] || currentProduct.image || 'https://via.placeholder.com/500x500?text=No+Image'}
                      alt={currentProduct.name}
                      className="img-fluid w-100"
                      style={{ 
                        height: '500px', 
                        objectFit: 'cover',
                        borderRadius: '12px 12px 0 0'
                      }}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/500x500?text=No+Image';
                      }}
                    />
                    {currentProduct.isFeatured && (
                      <Badge 
                        bg="danger" 
                        className="position-absolute top-0 start-0 m-3"
                        style={{ fontSize: '0.8rem' }}
                      >
                        <i className="fas fa-star me-1"></i>
                        Featured
                      </Badge>
                    )}
                  </div>
                  
                  {/* Thumbnail Images */}
                  {currentProduct.imageUrls && currentProduct.imageUrls.length > 1 && (
                    <div className="p-3">
                      <Row className="g-2">
                        {currentProduct.imageUrls.map((image, index) => (
                          <Col key={index} xs={3}>
                            <img
                              src={image || 'https://via.placeholder.com/80x80?text=No+Image'}
                              alt={`${currentProduct.name} ${index + 1}`}
                              className={`img-fluid rounded cursor-pointer ${
                                selectedImage === index ? 'border border-primary' : ''
                              }`}
                              style={{ 
                                height: '80px', 
                                objectFit: 'cover',
                                cursor: 'pointer'
                              }}
                              onClick={() => setSelectedImage(index)}
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/80x80?text=No+Image';
                              }}
                            />
                          </Col>
                        ))}
                      </Row>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>

            {/* Product Info */}
            <Col lg={6}>
              <div className="h-100 d-flex flex-column">
                <div className="mb-3">
                  <Badge bg="secondary" className="mb-2">
                    {currentProduct.category}
                  </Badge>
                  <h1 className="display-6 fw-bold mb-3 text-gradient">
                    {currentProduct.name}
                  </h1>
                  
                  {/* Rating */}
                  <div className="d-flex align-items-center mb-3">
                    <div className="me-3">
                      {renderStars(currentProduct.averageRating)}
                    </div>
                    <span className="text-muted">
                      {currentProduct.averageRating} ({currentProduct.reviewCount} reviews)
                    </span>
                  </div>

                  {/* Price */}
                  <div className="mb-4">
                    <div className="d-flex align-items-center gap-3">
                      <h2 className="text-primary fw-bold mb-0">
                        ${currentProduct.price}
                      </h2>
                      {currentProduct.originalPrice > currentProduct.price && (
                        <span className="text-muted text-decoration-line-through fs-5">
                          ${currentProduct.originalPrice}
                        </span>
                      )}
                      {currentProduct.originalPrice > currentProduct.price && (
                        <Badge bg="success" className="fs-6">
                          Save ${(currentProduct.originalPrice - currentProduct.price).toFixed(2)}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="lead text-muted mb-4">
                    {currentProduct.description}
                  </p>

                  {/* Stock Status */}
                  <div className="mb-4">
                    {currentProduct.stock > 0 ? (
                      <Badge bg="success" className="fs-6">
                        <i className="fas fa-check-circle me-1"></i>
                        In Stock ({currentProduct.stock} available)
                      </Badge>
                    ) : (
                      <Badge bg="danger" className="fs-6">
                        <i className="fas fa-times-circle me-1"></i>
                        Out of Stock
                      </Badge>
                    )}
                  </div>

                  {/* Quantity Selector */}
                  <div className="mb-4">
                    <label className="form-label fw-bold">Quantity</label>
                    <div className="d-flex align-items-center gap-3">
                      <div className="input-group" style={{ width: '120px' }}>
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        >
                          <i className="fas fa-minus"></i>
                        </Button>
                        <Form.Control
                          type="number"
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          className="text-center"
                          min="1"
                          max={currentProduct.stock}
                        />
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => setQuantity(Math.min(currentProduct.stock, quantity + 1))}
                        >
                          <i className="fas fa-plus"></i>
                        </Button>
                      </div>
                      <small className="text-muted">
                        Max: {currentProduct.stock}
                      </small>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="d-flex gap-3 flex-wrap mb-4">
                    <Button
                      variant="primary"
                      size="lg"
                      className="btn-amazon flex-grow-1"
                      onClick={handleAddToCart}
                      disabled={cartLoading || currentProduct.stock === 0}
                      style={{ minWidth: '200px' }}
                    >
                      {cartLoading ? (
                        <Spinner size="sm" className="me-2" />
                      ) : (
                        <i className="fas fa-shopping-cart me-2"></i>
                      )}
                      Add to Cart
                    </Button>
                    
                    <Button
                      variant="outline-primary"
                      size="lg"
                      onClick={handleAddToWishlist}
                      disabled={wishlistLoading}
                      style={{ minWidth: '150px' }}
                    >
                      {wishlistLoading ? (
                        <Spinner size="sm" />
                      ) : (
                        <i className="fas fa-heart me-2"></i>
                      )}
                      Wishlist
                    </Button>
                  </div>

                  <Button
                    variant="success"
                    size="lg"
                    className="w-100 mb-4"
                    onClick={handleBuyNow}
                    disabled={currentProduct.stock === 0}
                    style={{ borderRadius: '25px' }}
                  >
                    <i className="fas fa-bolt me-2"></i>
                    Buy Now
                  </Button>

                  {/* Product Features */}
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-bold mb-3">Product Features</h6>
                      <ul className="list-unstyled mb-0">
                        <li className="mb-2">
                          <i className="fas fa-check text-success me-2"></i>
                          High Quality Materials
                        </li>
                        <li className="mb-2">
                          <i className="fas fa-check text-success me-2"></i>
                          Fast Shipping Available
                        </li>
                        <li className="mb-2">
                          <i className="fas fa-check text-success me-2"></i>
                          30-Day Return Policy
                        </li>
                        <li className="mb-0">
                          <i className="fas fa-check text-success me-2"></i>
                          Customer Support
                        </li>
                      </ul>
                    </Card.Body>
                  </Card>
                </div>
              </div>
            </Col>
          </Row>

          {/* Related Products */}
          {relatedProducts && relatedProducts.length > 0 && (
            <Row className="mt-5">
              <Col>
                <h3 className="fw-bold mb-4 text-gradient">Related Products</h3>
                <Row className="g-4">
                  {relatedProducts.map((product, index) => (
                    <Col md={6} lg={3} key={product.id} className="animate-fadeInUp" style={{ animationDelay: `${index * 0.1}s` }}>
                      <ProductCard product={product} />
                    </Col>
                  ))}
                </Row>
              </Col>
            </Row>
          )}
        </Container>

        {/* Success Alert */}
        {showAlert && (
          <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 9999 }}>
            <Alert variant="success" className="shadow-lg">
              <i className="fas fa-check-circle me-2"></i>
              Product added successfully!
            </Alert>
          </div>
        )}
      </div>
    </>
  );
};

export default ProductDetailPage;