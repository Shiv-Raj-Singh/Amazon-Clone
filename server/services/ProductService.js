const axios = require('axios');
const { DynamoDBHelper, TABLES } = require('../config/dynamodb');
const { RedisHelper } = require('../config/redis');
const { Logger } = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');

// Multiple public APIs for diverse product data
const API_ENDPOINTS = {
  FAKE_STORE: 'https://fakestoreapi.com/products',
  DUMMY_JSON: 'https://dummyjson.com/products',
  JSON_PLACEHOLDER: 'https://jsonplaceholder.typicode.com/posts'
};

class ProductService {
  // Transform FakeStore API data to our format
  static transformFakeStoreProduct(product) {
    return {
      id: `fake-${product.id}`,
      name: product.title,
      description: product.description,
      price: product.price,
      originalPrice: Math.round(product.price * 1.2), // Add 20% markup for original price
      category: product.category,
      brand: 'FakeStore',
      imageUrls: [product.image],
      stock: Math.floor(Math.random() * 50) + 10, // Random stock between 10-60
      isFeatured: Math.random() > 0.7, // 30% chance of being featured
      averageRating: product.rating?.rate || 4.0,
      reviewCount: product.rating?.count || Math.floor(Math.random() * 100) + 10,
      tags: [product.category],
      specifications: {
        weight: 'N/A',
        dimensions: 'N/A',
        color: 'Various',
        material: 'N/A'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  // Transform DummyJSON API data to our format
  static transformDummyJsonProduct(product) {
    return {
      id: `dummy-${product.id}`,
      name: product.title,
      description: product.description,
      price: product.price,
      originalPrice: Math.round(product.price * 1.15), // Add 15% markup
      category: product.category,
      brand: product.brand || 'DummyBrand',
      imageUrls: product.images || [product.thumbnail],
      stock: product.stock || Math.floor(Math.random() * 40) + 5,
      isFeatured: Math.random() > 0.8, // 20% chance of being featured
      averageRating: product.rating || 4.2,
      reviewCount: Math.floor(Math.random() * 150) + 20,
      tags: [product.category],
      specifications: {
        weight: 'N/A',
        dimensions: 'N/A',
        color: 'Various',
        material: 'N/A'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  // Create additional mock products for variety
  static createMockProducts(count = 200) {
    const mockProducts = [];
    const brands = ['Apple', 'Samsung', 'Nike', 'Adidas', 'Sony', 'Dell', 'HP', 'Lenovo', 'Asus', 'Acer', 'Microsoft', 'Google', 'Amazon', 'Starbucks', 'Coca-Cola', 'Pepsi', 'Unilever', 'Procter & Gamble', 'Johnson & Johnson', 'Nestle', 'Pfizer', 'Novartis', 'Intel', 'AMD', 'NVIDIA', 'Toyota', 'Honda', 'BMW', 'Mercedes', 'Ford', 'McDonald\'s'];
    const categories = ['Electronics', 'Clothing', 'Books', 'Beauty', 'Fragrances', 'Furniture', 'Groceries', 'Baby', 'Automotive', 'Tools', 'Fashion', 'Jewelry', 'Home & Garden', 'Garden', 'Office Supplies', 'Sports', 'Pet Supplies', 'Watches', 'Bags', 'Shoes', 'Musical Instruments', 'Kitchen', 'Toys', 'Food', 'Health'];

    for (let i = 1; i <= count; i++) {
      const randomBrand = brands[Math.floor(Math.random() * brands.length)];
      const randomCategory = categories[Math.floor(Math.random() * categories.length)];
      const price = parseFloat((Math.random() * 500 + 10).toFixed(2));
      const originalPrice = parseFloat((price * (1 + Math.random() * 0.3)).toFixed(2)); // 0-30% markup

      mockProducts.push({
        id: `mock-${uuidv4()}`,
        name: `${randomBrand} ${randomCategory} Product ${i}`,
        description: `A high-quality product from ${randomBrand} in the ${randomCategory} category. This is a mock product generated for testing purposes.`,
        price: price,
        originalPrice: originalPrice,
        category: randomCategory,
        brand: randomBrand,
        imageUrls: [`https://picsum.photos/seed/${uuidv4()}/400/400`], // Random image
        stock: Math.floor(Math.random() * 100) + 10,
        isFeatured: Math.random() > 0.7,
        averageRating: parseFloat((Math.random() * (5 - 3) + 3).toFixed(1)), // Rating between 3.0 and 5.0
        reviewCount: Math.floor(Math.random() * 200) + 5,
        tags: [randomCategory],
        specifications: {
          weight: `${Math.floor(Math.random() * 5) + 1}kg`,
          dimensions: `${Math.floor(Math.random() * 50) + 10}x${Math.floor(Math.random() * 50) + 10}x${Math.floor(Math.random() * 20) + 5}cm`,
          color: ['Red', 'Blue', 'Green', 'Black', 'White'][Math.floor(Math.random() * 5)],
          material: ['Plastic', 'Metal', 'Fabric', 'Wood', 'Glass'][Math.floor(Math.random() * 5)]
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    return mockProducts;
  }

  // Fetch and store products from public APIs
  static async fetchAndStoreProducts() {
    try {
      Logger.logFunctionEntry('fetchAndStoreProducts');
      
      console.log('🛍️ Fetching products from public APIs...');
      
      // Fetch from multiple APIs
      const [fakeStoreRes, dummyJsonRes] = await Promise.all([
        axios.get(API_ENDPOINTS.FAKE_STORE).catch(err => {
          Logger.logFunctionError('fetchFakeStore', err);
          return { data: [] };
        }),
        axios.get(API_ENDPOINTS.DUMMY_JSON).catch(err => {
          Logger.logFunctionError('fetchDummyJson', err);
          return { data: { products: [] } };
        })
      ]);

      const fakeStoreProducts = fakeStoreRes.data.map(this.transformFakeStoreProduct);
      const dummyJsonProducts = dummyJsonRes.data.products.map(this.transformDummyJsonProduct);
      const mockProducts = this.createMockProducts(200); // Generate 200 mock products

      const allProducts = [...fakeStoreProducts, ...dummyJsonProducts, ...mockProducts];
      console.log(`📦 Fetched ${allProducts.length} products in total.`);

      // Store products in database
      let successfulProducts = 0;
      let failedProducts = 0;

      for (const product of allProducts) {
        try {
          // Check if product already exists
          const existingProduct = await DynamoDBHelper.getById(TABLES.PRODUCTS, product.id);
          
          if (!existingProduct) {
            await DynamoDBHelper.create(TABLES.PRODUCTS, product);
            successfulProducts++;
            Logger.logDatabaseOperation('create', 'Products', { productId: product.id, name: product.name });
          } else {
            Logger.logDatabaseOperation('skip', 'Products', { productId: product.id, reason: 'already exists' });
          }
        } catch (error) {
          failedProducts++;
          Logger.logFunctionError('storeProduct', error, { productId: product.id, name: product.name });
        }
      }

      // Store categories
      const uniqueCategories = [...new Set(allProducts.map(p => p.category))];
      for (const categoryName of uniqueCategories) {
        try {
          const categoryData = {
            id: `cat-${uuidv4()}`,
            name: categoryName,
            slug: categoryName.toLowerCase().replace(/\s/g, '-').replace(/&/g, 'and'),
            description: `Products in ${categoryName} category`,
            image: `https://picsum.photos/seed/${categoryName}/150/150`,
            parentId: null,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          const existingCategory = await DynamoDBHelper.getById(TABLES.CATEGORIES, categoryData.id);
          if (!existingCategory) {
            await DynamoDBHelper.create(TABLES.CATEGORIES, categoryData);
            Logger.logDatabaseOperation('create', 'Categories', { categoryId: categoryData.id, name: categoryName });
          }
        } catch (error) {
          Logger.logFunctionError('storeCategory', error, { categoryName });
        }
      }

      Logger.logFunctionExit('fetchAndStoreProducts', { 
        successfulProducts, 
        failedProducts, 
        totalCategories: uniqueCategories.length 
      });

      console.log(`✅ Successfully stored: ${successfulProducts} products`);
      console.log(`❌ Failed to store: ${failedProducts} products`);
      console.log(`📂 Categories processed: ${uniqueCategories.length}`);

      return {
        success: true,
        stored: successfulProducts,
        failed: failedProducts,
        categories: uniqueCategories.length
      };

    } catch (error) {
      Logger.logFunctionError('fetchAndStoreProducts', error);
      throw error;
    }
  }

  // Get products with caching
  static async getProducts(filters = {}) {
    try {
      Logger.logFunctionEntry('getProducts', filters);
      
      const cacheKey = `products:${JSON.stringify(filters)}`;
      
      // Try to get from cache first
      const cachedProducts = await RedisHelper.get(cacheKey);
      if (cachedProducts) {
        Logger.logFunctionExit('getProducts', { source: 'cache', count: cachedProducts.length });
        return cachedProducts;
      }

      // Build query parameters
      let products;
      if (filters.category) {
        products = await DynamoDBHelper.query(TABLES.PRODUCTS, {
          expression: 'category = :category',
          names: { '#category': 'category' },
          values: { ':category': filters.category }
        }, null, 'CategoryIndex');
      } else if (filters.search) {
        // For search, we'll scan and filter (in production, use Elasticsearch)
        const allProducts = await DynamoDBHelper.scan(TABLES.PRODUCTS);
        products = allProducts.filter(product => 
          product.name.toLowerCase().includes(filters.search.toLowerCase()) ||
          product.description.toLowerCase().includes(filters.search.toLowerCase())
        );
      } else {
        products = await DynamoDBHelper.scan(TABLES.PRODUCTS, null, filters.limit || 50);
      }

      // Apply additional filters
      if (filters.minPrice) {
        products = products.filter(p => p.price >= filters.minPrice);
      }
      if (filters.maxPrice) {
        products = products.filter(p => p.price <= filters.maxPrice);
      }
      if (filters.brand) {
        products = products.filter(p => p.brand === filters.brand);
      }
      if (filters.featured) {
        products = products.filter(p => p.isFeatured === true);
      }

      // Cache the results for 5 minutes
      await RedisHelper.set(cacheKey, products, 300);
      
      Logger.logFunctionExit('getProducts', { source: 'database', count: products.length });
      return products;

    } catch (error) {
      Logger.logFunctionError('getProducts', error, filters);
      throw error;
    }
  }

  // Get product by ID with caching
  static async getProductById(productId) {
    try {
      Logger.logFunctionEntry('getProductById', { productId });
      
      const cacheKey = `product:${productId}`;
      
      // Try to get from cache first
      const cachedProduct = await RedisHelper.get(cacheKey);
      if (cachedProduct) {
        Logger.logFunctionExit('getProductById', { source: 'cache', productId });
        return cachedProduct;
      }

      // Get from database
      const product = await DynamoDBHelper.getById(TABLES.PRODUCTS, productId);
      
      if (product) {
        // Cache for 10 minutes
        await RedisHelper.set(cacheKey, product, 600);
        Logger.logFunctionExit('getProductById', { source: 'database', productId });
      } else {
        Logger.logFunctionExit('getProductById', { source: 'not_found', productId });
      }
      
      return product;

    } catch (error) {
      Logger.logFunctionError('getProductById', error, { productId });
      throw error;
    }
  }

  // Increment product view count (for analytics)
  static async incrementViewCount(productId) {
    try {
      Logger.logFunctionEntry('incrementViewCount', { productId });
      
      const product = await DynamoDBHelper.getById(TABLES.PRODUCTS, productId);
      if (product) {
        const viewCount = (product.viewCount || 0) + 1;
        await DynamoDBHelper.update(TABLES.PRODUCTS, productId, { viewCount });
        
        // Update cache
        const cacheKey = `product:${productId}`;
        const cachedProduct = await RedisHelper.get(cacheKey);
        if (cachedProduct) {
          cachedProduct.viewCount = viewCount;
          await RedisHelper.set(cacheKey, cachedProduct, 600);
        }
        
        Logger.logFunctionExit('incrementViewCount', { productId, viewCount });
      }
    } catch (error) {
      Logger.logFunctionError('incrementViewCount', error, { productId });
    }
  }
}

module.exports = ProductService;
