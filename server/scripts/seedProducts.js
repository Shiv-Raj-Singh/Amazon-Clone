const axios = require('axios');
const { DynamoDBHelper, TABLES } = require('../config/dynamodb');

// Public API endpoints for fetching products
const API_ENDPOINTS = {
  FAKE_STORE: 'https://fakestoreapi.com/products',
  DUMMY_JSON: 'https://dummyjson.com/products',
  JSON_PLACEHOLDER: 'https://jsonplaceholder.typicode.com/posts'
};

// Additional product categories and data
const PRODUCT_CATEGORIES = [
  'Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 
  'Toys', 'Automotive', 'Health', 'Jewelry', 'Food', 'Office Supplies',
  'Pet Supplies', 'Baby', 'Fashion', 'Shoes', 'Watches', 'Bags',
  'Furniture', 'Kitchen', 'Garden', 'Tools', 'Musical Instruments'
];

const BRANDS = [
  'Apple', 'Samsung', 'Nike', 'Adidas', 'Sony', 'Microsoft', 'Google',
  'Amazon', 'Tesla', 'BMW', 'Mercedes', 'Toyota', 'Honda', 'Ford',
  'Coca-Cola', 'Pepsi', 'McDonald\'s', 'Starbucks', 'Nestle', 'Unilever',
  'Procter & Gamble', 'Johnson & Johnson', 'Pfizer', 'Novartis',
  'Intel', 'AMD', 'NVIDIA', 'Dell', 'HP', 'Lenovo', 'Asus', 'Acer'
];

// Generate additional mock products
const generateMockProducts = (count = 500) => {
  const products = [];
  
  for (let i = 0; i < count; i++) {
    const category = PRODUCT_CATEGORIES[Math.floor(Math.random() * PRODUCT_CATEGORIES.length)];
    const brand = BRANDS[Math.floor(Math.random() * BRANDS.length)];
    const price = Math.floor(Math.random() * 1000) + 10;
    const originalPrice = Math.floor(price * (1.2 + Math.random() * 0.3));
    
    products.push({
      id: `mock-${Date.now()}-${i}`,
      name: `${brand} ${category} Product ${i + 1}`,
      description: `High-quality ${category.toLowerCase()} product from ${brand}. Perfect for everyday use with premium materials and excellent craftsmanship.`,
      price: price,
      originalPrice: originalPrice,
      category: category.toLowerCase().replace(/\s+/g, '-'),
      brand: brand,
      imageUrls: [
        `https://picsum.photos/400/300?random=${i}`,
        `https://picsum.photos/400/300?random=${i + 1000}`,
        `https://picsum.photos/400/300?random=${i + 2000}`
      ],
      image: `https://picsum.photos/400/300?random=${i}`,
      stock: Math.floor(Math.random() * 100) + 10,
      isFeatured: Math.random() > 0.8,
      averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10, // 3.0 to 5.0
      reviewCount: Math.floor(Math.random() * 500) + 10,
      specifications: {
        weight: `${Math.floor(Math.random() * 5) + 1} lbs`,
        dimensions: `${Math.floor(Math.random() * 20) + 5}" x ${Math.floor(Math.random() * 20) + 5}" x ${Math.floor(Math.random() * 10) + 2}"`,
        material: ['Plastic', 'Metal', 'Wood', 'Fabric', 'Glass'][Math.floor(Math.random() * 5)],
        warranty: `${Math.floor(Math.random() * 3) + 1} year warranty`
      },
      tags: [category.toLowerCase(), brand.toLowerCase(), 'premium', 'quality'],
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
  
  return products;
};

// Transform FakeStore API data
const transformFakeStoreProduct = (product, index) => ({
  id: `fake-${product.id}`,
  name: product.title,
  description: product.description,
  price: product.price,
  originalPrice: Math.round(product.price * (1.2 + Math.random() * 0.3)),
  category: product.category,
  brand: 'FakeStore',
  imageUrls: [product.image],
  image: product.image,
  stock: Math.floor(Math.random() * 50) + 10,
  isFeatured: Math.random() > 0.7,
  averageRating: product.rating?.rate || 4.0,
  reviewCount: product.rating?.count || Math.floor(Math.random() * 100) + 10,
  specifications: {
    weight: `${Math.floor(Math.random() * 3) + 1} lbs`,
    dimensions: `${Math.floor(Math.random() * 15) + 5}" x ${Math.floor(Math.random() * 15) + 5}" x ${Math.floor(Math.random() * 8) + 2}"`,
    material: ['Plastic', 'Metal', 'Fabric'][Math.floor(Math.random() * 3)],
    warranty: '1 year warranty'
  },
  tags: [product.category.toLowerCase(), 'fakestore', 'popular'],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

// Transform DummyJSON API data
const transformDummyJsonProduct = (product, index) => ({
  id: `dummy-${product.id}`,
  name: product.title,
  description: product.description,
  price: product.price,
  originalPrice: Math.round(product.price * (1.15 + Math.random() * 0.2)),
  category: product.category,
  brand: product.brand || 'DummyBrand',
  imageUrls: product.images || [product.thumbnail],
  image: product.thumbnail,
  stock: product.stock || Math.floor(Math.random() * 40) + 5,
  isFeatured: Math.random() > 0.8,
  averageRating: product.rating || 4.2,
  reviewCount: Math.floor(Math.random() * 150) + 20,
  specifications: {
    weight: `${Math.floor(Math.random() * 4) + 1} lbs`,
    dimensions: `${Math.floor(Math.random() * 18) + 4}" x ${Math.floor(Math.random() * 18) + 4}" x ${Math.floor(Math.random() * 9) + 1}"`,
    material: ['Plastic', 'Metal', 'Wood', 'Fabric'][Math.floor(Math.random() * 4)],
    warranty: `${Math.floor(Math.random() * 2) + 1} year warranty`
  },
  tags: [product.category.toLowerCase(), (product.brand || 'dummy').toLowerCase(), 'quality'],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

// Create categories from products
const createCategories = (products) => {
  const categoryMap = new Map();
  
  products.forEach(product => {
    if (!categoryMap.has(product.category)) {
      categoryMap.set(product.category, {
        id: `cat-${product.category}`,
        name: product.category.charAt(0).toUpperCase() + product.category.slice(1),
        slug: product.category,
        description: `Products in ${product.category} category`,
        image: `https://picsum.photos/150/150?random=${product.category.length}`,
        parentId: null,
        isActive: true,
        productCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    categoryMap.get(product.category).productCount++;
  });
  
  return Array.from(categoryMap.values());
};

// Main seeding function
const seedProducts = async () => {
  try {
    console.log('🌱 Starting product seeding...');
    
    // Fetch products from public APIs
    console.log('📡 Fetching products from public APIs...');
    const [fakeStoreRes, dummyJsonRes] = await Promise.all([
      axios.get(API_ENDPOINTS.FAKE_STORE),
      axios.get(API_ENDPOINTS.DUMMY_JSON)
    ]);

    // Transform API data
    const fakeStoreProducts = fakeStoreRes.data.map(transformFakeStoreProduct);
    const dummyJsonProducts = dummyJsonRes.data.products.map(transformDummyJsonProduct);
    
    // Generate additional mock products
    console.log('🎨 Generating additional mock products...');
    const mockProducts = generateMockProducts(800); // Generate 800 more products
    
    // Combine all products
    const allProducts = [...fakeStoreProducts, ...dummyJsonProducts, ...mockProducts];
    
    console.log(`📦 Total products to seed: ${allProducts.length}`);
    
    // Create categories
    console.log('📂 Creating categories...');
    const categories = createCategories(allProducts);
    
    // Seed categories first
    for (const category of categories) {
      try {
        await DynamoDBHelper.create(TABLES.CATEGORIES, category);
        console.log(`✅ Category created: ${category.name}`);
      } catch (error) {
        if (error.code === 'ConditionalCheckFailedException') {
          console.log(`ℹ️  Category already exists: ${category.name}`);
        } else {
          console.error(`❌ Error creating category ${category.name}:`, error.message);
        }
      }
    }
    
    // Seed products in batches
    console.log('🛍️  Seeding products...');
    const batchSize = 25; // DynamoDB batch write limit
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < allProducts.length; i += batchSize) {
      const batch = allProducts.slice(i, i + batchSize);
      
      try {
        await DynamoDBHelper.batchWrite(TABLES.PRODUCTS, batch);
        successCount += batch.length;
        console.log(`✅ Batch ${Math.floor(i / batchSize) + 1} completed: ${batch.length} products`);
      } catch (error) {
        errorCount += batch.length;
        console.error(`❌ Error in batch ${Math.floor(i / batchSize) + 1}:`, error.message);
        
        // Try individual inserts for failed batch
        for (const product of batch) {
          try {
            await DynamoDBHelper.create(TABLES.PRODUCTS, product);
            successCount++;
            errorCount--;
          } catch (individualError) {
            console.error(`❌ Failed to create product ${product.name}:`, individualError.message);
          }
        }
      }
    }
    
    console.log('\n🎉 Product seeding completed!');
    console.log(`✅ Successfully seeded: ${successCount} products`);
    console.log(`❌ Failed to seed: ${errorCount} products`);
    console.log(`📂 Categories created: ${categories.length}`);
    
    // Display some sample products
    console.log('\n📋 Sample products:');
    const sampleProducts = allProducts.slice(0, 5);
    sampleProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - $${product.price} (${product.category})`);
    });
    
  } catch (error) {
    console.error('❌ Error during product seeding:', error);
    throw error;
  }
};

// Run seeding if called directly
if (require.main === module) {
  seedProducts()
    .then(() => {
      console.log('✅ Seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = { seedProducts };
