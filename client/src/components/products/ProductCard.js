import React from 'react';
import { Card, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import { addToCart } from '../../store/slices/cartSlice';
import { addToWishlist } from '../../store/slices/wishlistSlice';
import useAuth from '../../hooks/useAuth';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();
  const { loading: cartLoading } = useSelector((state) => state.cart);
  const { loading: wishlistLoading } = useSelector((state) => state.wishlist);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      await dispatch(addToCart({ productId: product.id, quantity: 1 })).unwrap();
      toast.success('Added to cart successfully');
    } catch (error) {
      toast.error(error || 'Failed to add to cart');
    }
  };

  const handleAddToWishlist = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login to add items to wishlist');
      return;
    }

    try {
      await dispatch(addToWishlist(product.id)).unwrap();
      toast.success('Added to wishlist successfully');
    } catch (error) {
      toast.error(error || 'Failed to add to wishlist');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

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

  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Card className="product-card card-amazon h-100">
      <Link to={`/products/${product.id}`} className="text-decoration-none">
        <div className="position-relative">
          <Card.Img
            variant="top"
            src={product.imageUrls?.[0] || product.image || 'https://via.placeholder.com/300x200?text=No+Image'}
            alt={product.name}
            className="card-img-top"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
            }}
          />
          
          {product.isFeatured && (
            <Badge bg="success" className="position-absolute top-0 start-0 m-2">
              Featured
            </Badge>
          )}
          
          {discountPercentage > 0 && (
            <Badge bg="danger" className="position-absolute top-0 end-0 m-2">
              -{discountPercentage}%
            </Badge>
          )}
        </div>
      </Link>

      <Card.Body className="d-flex flex-column">
        <Card.Title className="text-dark">
          <Link to={`/products/${product.id}`} className="text-decoration-none text-dark">
            {product.name}
          </Link>
        </Card.Title>
        
        <Card.Text className="text-muted small">
          {product.description?.substring(0, 100)}...
        </Card.Text>

        <div className="rating mb-2">
          <div className="rating-stars">
            {renderStars(product.averageRating || product.rating || 0)}
          </div>
          <span className="rating-count ms-1">
            ({product.reviewCount || 0})
          </span>
        </div>

        <div className="price mb-3">
          <span className="h5 text-danger fw-bold">
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="original-price">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        <div className="mt-auto">
          <div className="d-grid gap-2">
            <button
              className="btn btn-amazon"
              onClick={handleAddToCart}
              disabled={cartLoading || !product.stock}
            >
              {cartLoading ? (
                <i className="fas fa-spinner fa-spin me-1"></i>
              ) : (
                <i className="fas fa-shopping-cart me-1"></i>
              )}
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
            
            <button
              className="btn btn-outline-secondary"
              onClick={handleAddToWishlist}
              disabled={wishlistLoading}
            >
              {wishlistLoading ? (
                <i className="fas fa-spinner fa-spin me-1"></i>
              ) : (
                <i className="fas fa-heart me-1"></i>
              )}
              Add to Wishlist
            </button>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ProductCard;
