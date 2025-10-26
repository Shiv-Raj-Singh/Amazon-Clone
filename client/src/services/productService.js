// Product Service - Fetches real products from public APIs
import axios from 'axios';

// Multiple public APIs for diverse product data
const API_ENDPOINTS = {
  FAKE_STORE: 'https://fakestoreapi.com/products',
  DUMMY_JSON: 'https://dummyjson.com/products',
  JSON_PLACEHOLDER: 'https://jsonplaceholder.typicode.com/posts'
};

// Transform FakeStore API data to our format
const transformFakeStoreProduct = (product) => ({
  id: `fake-${product.id}`,
  name: product.title,
  description: product.description,
  price: product.price,
  originalPrice: Math.round(product.price * 1.2), // Add 20% markup for original price
  category: product.category,
  brand: 'FakeStore',
  imageUrls: [product.image],
  image: product.image, // Fallback for single image
  stock: Math.floor(Math.random() * 50) + 10, // Random stock between 10-60
  isFeatured: Math.random() > 0.7, // 30% chance of being featured
  averageRating: product.rating?.rate || 4.0,
  reviewCount: product.rating?.count || Math.floor(Math.random() * 100) + 10,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

// Transform DummyJSON API data to our format
const transformDummyJsonProduct = (product) => ({
  id: `dummy-${product.id}`,
  name: product.title,
  description: product.description,
  price: product.price,
  originalPrice: Math.round(product.price * 1.15), // Add 15% markup
  category: product.category,
  brand: product.brand || 'DummyBrand',
  imageUrls: product.images || [product.thumbnail],
  image: product.thumbnail, // Fallback for single image
  stock: product.stock || Math.floor(Math.random() * 40) + 5,
  isFeatured: Math.random() > 0.8, // 20% chance of being featured
  averageRating: product.rating || 4.2,
  reviewCount: Math.floor(Math.random() * 150) + 20,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

// Create additional mock products for variety
const createMockProducts = () => {
  const mockProducts = [
    {
      id: 'mock-1',
      name: 'Wireless Bluetooth Headphones',
      description: 'Premium quality wireless headphones with noise cancellation and 30-hour battery life.',
      price: 89.99,
      originalPrice: 129.99,
      category: 'electronics',
      brand: 'TechSound',
      imageUrls: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'],
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      stock: 25,
      isFeatured: true,
      averageRating: 4.5,
      reviewCount: 128,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'mock-2',
      name: 'Smart Fitness Watch',
      description: 'Advanced fitness tracking with heart rate monitor, GPS, and water resistance.',
      price: 199.99,
      originalPrice: 249.99,
      category: 'electronics',
      brand: 'FitTech',
      imageUrls: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'],
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
      stock: 18,
      isFeatured: true,
      averageRating: 4.3,
      reviewCount: 89,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'mock-3',
      name: 'Organic Cotton T-Shirt',
      description: 'Comfortable and sustainable organic cotton t-shirt in various colors.',
      price: 24.99,
      originalPrice: 34.99,
      category: 'clothing',
      brand: 'EcoWear',
      imageUrls: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'],
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
      stock: 45,
      isFeatured: false,
      averageRating: 4.1,
      reviewCount: 67,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'mock-4',
      name: 'Professional Camera Lens',
      description: 'High-quality 50mm f/1.8 lens perfect for portrait photography.',
      price: 299.99,
      originalPrice: 399.99,
      category: 'electronics',
      brand: 'PhotoPro',
      imageUrls: ['https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=400'],
      image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=400',
      stock: 12,
      isFeatured: true,
      averageRating: 4.7,
      reviewCount: 156,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'mock-5',
      name: 'Gaming Mechanical Keyboard',
      description: 'RGB backlit mechanical keyboard with tactile switches for gaming.',
      price: 149.99,
      originalPrice: 199.99,
      category: 'electronics',
      brand: 'GameGear',
      imageUrls: ['https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400'],
      image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400',
      stock: 22,
      isFeatured: false,
      averageRating: 4.4,
      reviewCount: 94,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
  
  return mockProducts;
};

// Fetch products from multiple APIs
export const fetchProductsFromAPIs = async () => {
  try {
    const allProducts = [];
    
    // Fetch from FakeStore API
    try {
      const fakeStoreResponse = await axios.get(API_ENDPOINTS.FAKE_STORE);
      const fakeStoreProducts = fakeStoreResponse.data.map(transformFakeStoreProduct);
      allProducts.push(...fakeStoreProducts);
    } catch (error) {
      console.warn('FakeStore API failed:', error.message);
    }
    
    // Fetch from DummyJSON API
    try {
      const dummyJsonResponse = await axios.get(API_ENDPOINTS.DUMMY_JSON);
      const dummyJsonProducts = dummyJsonResponse.data.products.map(transformDummyJsonProduct);
      allProducts.push(...dummyJsonProducts);
    } catch (error) {
      console.warn('DummyJSON API failed:', error.message);
    }
    
    // Add mock products for variety
    const mockProducts = createMockProducts();
    allProducts.push(...mockProducts);
    
    // Shuffle and return products
    return shuffleArray(allProducts);
    
  } catch (error) {
    console.error('Error fetching products from APIs:', error);
    // Return mock products as fallback
    return createMockProducts();
  }
};

// Fetch featured products
export const fetchFeaturedProducts = async () => {
  try {
    const allProducts = await fetchProductsFromAPIs();
    return allProducts.filter(product => product.isFeatured);
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return [];
  }
};

// Fetch products by category
export const fetchProductsByCategory = async (category) => {
  try {
    const allProducts = await fetchProductsFromAPIs();
    return allProducts.filter(product => 
      product.category.toLowerCase() === category.toLowerCase()
    );
  } catch (error) {
    console.error('Error fetching products by category:', error);
    return [];
  }
};

// Search products
export const searchProducts = async (query) => {
  try {
    const allProducts = await fetchProductsFromAPIs();
    const searchTerm = query.toLowerCase();
    return allProducts.filter(product => 
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.brand.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm)
    );
  } catch (error) {
    console.error('Error searching products:', error);
    return [];
  }
};

// Get product by ID
export const getProductById = async (id) => {
  try {
    const allProducts = await fetchProductsFromAPIs();
    return allProducts.find(product => product.id === id);
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    return null;
  }
};

// Get categories
export const fetchCategories = async () => {
  try {
    const allProducts = await fetchProductsFromAPIs();
    const categories = [...new Set(allProducts.map(product => product.category))];
    
    return categories.map((category, index) => ({
      id: `cat-${index + 1}`,
      name: category.charAt(0).toUpperCase() + category.slice(1),
      description: `Explore our amazing ${category} collection`,
      productCount: allProducts.filter(p => p.category === category).length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [
      { id: 'cat-1', name: 'Electronics', description: 'Latest electronic gadgets', productCount: 0 },
      { id: 'cat-2', name: 'Clothing', description: 'Fashion and apparel', productCount: 0 },
      { id: 'cat-3', name: 'Home & Garden', description: 'Home improvement items', productCount: 0 },
      { id: 'cat-4', name: 'Sports', description: 'Sports and fitness equipment', productCount: 0 }
    ];
  }
};

// Utility function to shuffle array
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Simulate API delay for realistic loading
export const simulateDelay = (ms = 1000) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};
