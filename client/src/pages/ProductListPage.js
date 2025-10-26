import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

import { fetchProducts, searchProducts, clearSearchResults } from '../store/slices/productSlice';
import { fetchCategories } from '../store/slices/categorySlice';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ProductListPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'name'
  });

  const { products, pagination, isLoading, error } = useSelector((state) => state.products);
  const { categories } = useSelector((state) => state.categories);

  useEffect(() => {
    // Load categories
    dispatch(fetchCategories());
    
    // Load products based on current filters
    const params = {
      search: filters.search,
      category: filters.category,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      sortBy: filters.sortBy,
      page: 1,
      limit: 12
    };
    
    dispatch(fetchProducts(params));
  }, [dispatch, filters.search, filters.category, filters.minPrice, filters.maxPrice, filters.sortBy]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (filters.search.trim()) {
      dispatch(searchProducts(filters.search));
      setSearchParams({ q: filters.search });
    } else {
      dispatch(clearSearchResults());
      setSearchParams({});
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Update URL params
    const newParams = new URLSearchParams();
    if (value) {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  const handleSortChange = (sortBy) => {
    setFilters(prev => ({
      ...prev,
      sortBy
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      sortBy: 'name'
    });
    setSearchParams({});
    dispatch(fetchProducts({}));
  };

  if (isLoading && products.length === 0) {
    return <LoadingSpinner text="Loading amazing products..." />;
  }

  return (
    <>
      <Helmet>
        <title>Products - ShopHub | Discover Amazing Products</title>
        <meta name="description" content="Browse our extensive collection of products. Find exactly what you're looking for with our advanced filters and search." />
      </Helmet>

      <div className="product-list-page">
        {/* Hero Section */}
        <section 
          className="py-5 text-white"
          style={{
            background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FFD23F 100%)'
          }}
        >
          <Container>
            <Row className="text-center">
              <Col>
                <h1 className="display-4 fw-bold mb-3 animate-fadeInUp">
                  Discover Amazing Products
                </h1>
                <p className="lead mb-4 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
                  Find exactly what you're looking for from our curated collection
                </p>
              </Col>
            </Row>
          </Container>
        </section>

        <Container className="py-5">
          <Row>
            {/* Filters Sidebar */}
            <Col lg={3} className="mb-4">
              <Card className="border-0 shadow-sm sticky-top" style={{ top: '100px' }}>
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0 fw-bold">
                    <i className="fas fa-filter me-2"></i>
                    Filters
                  </h5>
                </Card.Header>
                <Card.Body>
                  {/* Search */}
                  <div className="mb-4">
                    <label className="form-label fw-bold">Search</label>
                    <Form onSubmit={handleSearch}>
                      <div className="input-group">
                        <Form.Control
                          type="text"
                          placeholder="Search products..."
                          value={filters.search}
                          onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                          className="border-end-0"
                        />
                        <Button type="submit" variant="primary" className="border-start-0">
                          <i className="fas fa-search"></i>
                        </Button>
                      </div>
                    </Form>
                  </div>

                  {/* Category Filter */}
                  <div className="mb-4">
                    <label className="form-label fw-bold">Category</label>
                    <Form.Select
                      value={filters.category}
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                    >
                      <option value="">All Categories</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.name.toLowerCase()}>
                          {category.name} ({category.productCount})
                        </option>
                      ))}
                    </Form.Select>
                  </div>

                  {/* Price Range */}
                  <div className="mb-4">
                    <label className="form-label fw-bold">Price Range</label>
                    <Row>
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Min"
                          value={filters.minPrice}
                          onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                        />
                      </Col>
                      <Col>
                        <Form.Control
                          type="number"
                          placeholder="Max"
                          value={filters.maxPrice}
                          onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                        />
                      </Col>
                    </Row>
                  </div>

                  {/* Sort By */}
                  <div className="mb-4">
                    <label className="form-label fw-bold">Sort By</label>
                    <Form.Select
                      value={filters.sortBy}
                      onChange={(e) => handleSortChange(e.target.value)}
                    >
                      <option value="name">Name A-Z</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Rating</option>
                      <option value="newest">Newest</option>
                    </Form.Select>
                  </div>

                  {/* Clear Filters */}
                  <Button 
                    variant="outline-secondary" 
                    className="w-100"
                    onClick={clearFilters}
                  >
                    <i className="fas fa-times me-2"></i>
                    Clear Filters
                  </Button>
                </Card.Body>
              </Card>
            </Col>

            {/* Products Grid */}
            <Col lg={9}>
              {/* Results Header */}
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h4 className="fw-bold mb-1">
                    {filters.search ? `Search Results for "${filters.search}"` : 'All Products'}
                  </h4>
                  <p className="text-muted mb-0">
                    {pagination.totalProducts} products found
                    {filters.category && ` in ${filters.category}`}
                  </p>
                </div>
                <div className="d-flex gap-2">
                  <Badge bg="primary" className="px-3 py-2">
                    <i className="fas fa-shopping-bag me-1"></i>
                    {products.length} Products
                  </Badge>
                </div>
              </div>

              {/* Loading State */}
              {isLoading && (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" size="lg" />
                  <p className="mt-3 text-muted">Loading products...</p>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="text-center py-5">
                  <i className="fas fa-exclamation-triangle text-warning" style={{ fontSize: '3rem' }}></i>
                  <h5 className="mt-3 text-danger">Oops! Something went wrong</h5>
                  <p className="text-muted">{error}</p>
                  <Button 
                    variant="primary" 
                    onClick={() => dispatch(fetchProducts({}))}
                  >
                    Try Again
                  </Button>
                </div>
              )}

              {/* Products Grid */}
              {!isLoading && !error && (
                <>
                  {products.length > 0 ? (
                    <Row className="g-4">
                      {products.map((product, index) => (
                        <Col md={6} lg={4} key={product.id} className="animate-fadeInUp" style={{ animationDelay: `${index * 0.1}s` }}>
                          <ProductCard product={product} />
                        </Col>
                      ))}
                    </Row>
                  ) : (
                    <div className="text-center py-5">
                      <i className="fas fa-search text-muted" style={{ fontSize: '4rem' }}></i>
                      <h4 className="mt-3 text-muted">No products found</h4>
                      <p className="text-muted mb-4">
                        Try adjusting your filters or search terms
                      </p>
                      <Button variant="primary" onClick={clearFilters}>
                        Clear Filters
                      </Button>
                    </div>
                  )}
                </>
              )}

              {/* Pagination */}
              {!isLoading && !error && products.length > 0 && pagination.totalPages > 1 && (
                <div className="d-flex justify-content-center mt-5">
                  <nav>
                    <ul className="pagination">
                      <li className={`page-item ${!pagination.hasPrev ? 'disabled' : ''}`}>
                        <Button 
                          variant="outline-primary" 
                          className="page-link"
                          disabled={!pagination.hasPrev}
                        >
                          <i className="fas fa-chevron-left"></i>
                        </Button>
                      </li>
                      
                      {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
                        <li key={page} className={`page-item ${page === pagination.currentPage ? 'active' : ''}`}>
                          <Button 
                            variant={page === pagination.currentPage ? 'primary' : 'outline-primary'}
                            className="page-link"
                          >
                            {page}
                          </Button>
                        </li>
                      ))}
                      
                      <li className={`page-item ${!pagination.hasNext ? 'disabled' : ''}`}>
                        <Button 
                          variant="outline-primary" 
                          className="page-link"
                          disabled={!pagination.hasNext}
                        >
                          <i className="fas fa-chevron-right"></i>
                        </Button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
};

export default ProductListPage;