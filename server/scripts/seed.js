const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const bcrypt = require('bcryptjs');
const { seedProducts } = require('./seedProducts');

async function seedDatabase() {
  try {
    console.log('🌱 Starting DynamoDB seeding...');

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@shophub.com',
      password: 'admin123',
      role: 'admin',
      isActive: true,
      emailVerified: true
    });
    console.log('✅ Admin user created');

    // Create test users
    const testUsers = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'user123',
        role: 'user'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'user123',
        role: 'user'
      },
      {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: 'user123',
        role: 'user'
      }
    ];

    for (const userData of testUsers) {
      await User.create(userData);
    }
    console.log('✅ Test users created');

    // Create categories
    const categories = [
      {
        name: 'Electronics',
        description: 'Electronic devices and gadgets',
        isActive: true
      },
      {
        name: 'Clothing',
        description: 'Fashion and apparel',
        isActive: true
      },
      {
        name: 'Books',
        description: 'Books and literature',
        isActive: true
      },
      {
        name: 'Home & Garden',
        description: 'Home improvement and garden supplies',
        isActive: true
      },
      {
        name: 'Sports',
        description: 'Sports and fitness equipment',
        isActive: true
      },
      {
        name: 'Toys',
        description: 'Toys and games',
        isActive: true
      }
    ];

    const createdCategories = [];
    for (const categoryData of categories) {
      const category = await Category.create(categoryData);
      createdCategories.push(category);
    }
    console.log('✅ Categories created');

    // Create products
    const products = [
      {
        name: 'iPhone 15 Pro',
        description: 'Latest iPhone with advanced camera system and A17 Pro chip',
        price: 999.99,
        originalPrice: 1099.99,
        category: 'Electronics',
        brand: 'Apple',
        imageUrls: ['https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400'],
        stock: 50,
        isFeatured: true,
        averageRating: 4.8,
        reviewCount: 1250
      },
      {
        name: 'MacBook Pro 16"',
        description: 'Powerful laptop for professionals with M3 Pro chip',
        price: 2499.99,
        originalPrice: 2699.99,
        category: 'Electronics',
        brand: 'Apple',
        imageUrls: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400'],
        stock: 25,
        isFeatured: true,
        averageRating: 4.9,
        reviewCount: 890
      },
      {
        name: 'Sony WH-1000XM5 Headphones',
        description: 'Industry-leading noise canceling wireless headphones',
        price: 399.99,
        originalPrice: 449.99,
        category: 'Electronics',
        brand: 'Sony',
        imageUrls: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'],
        stock: 75,
        isFeatured: true,
        averageRating: 4.7,
        reviewCount: 2100
      },
      {
        name: 'Nike Air Max 270',
        description: 'Comfortable running shoes with Max Air cushioning',
        price: 150.00,
        originalPrice: 180.00,
        category: 'Sports',
        brand: 'Nike',
        imageUrls: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'],
        stock: 100,
        isFeatured: false,
        averageRating: 4.5,
        reviewCount: 750
      },
      {
        name: 'Levi\'s 501 Original Jeans',
        description: 'Classic straight-fit jeans in authentic denim',
        price: 89.99,
        originalPrice: 120.00,
        category: 'Clothing',
        brand: 'Levi\'s',
        imageUrls: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=400'],
        stock: 200,
        isFeatured: false,
        averageRating: 4.3,
        reviewCount: 450
      },
      {
        name: 'The Great Gatsby',
        description: 'Classic American novel by F. Scott Fitzgerald',
        price: 12.99,
        originalPrice: 15.99,
        category: 'Books',
        brand: 'Scribner',
        imageUrls: ['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400'],
        stock: 150,
        isFeatured: false,
        averageRating: 4.6,
        reviewCount: 3200
      },
      {
        name: 'Instant Pot Duo 7-in-1',
        description: 'Electric pressure cooker with 7 cooking functions',
        price: 99.99,
        originalPrice: 129.99,
        category: 'Home & Garden',
        brand: 'Instant Pot',
        imageUrls: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400'],
        stock: 80,
        isFeatured: true,
        averageRating: 4.4,
        reviewCount: 1800
      },
      {
        name: 'LEGO Creator Expert Assembly Square',
        description: 'Detailed modular building set for adults',
        price: 279.99,
        originalPrice: 299.99,
        category: 'Toys',
        brand: 'LEGO',
        imageUrls: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'],
        stock: 30,
        isFeatured: false,
        averageRating: 4.8,
        reviewCount: 650
      }
    ];

    // Seed comprehensive product database
    console.log('🛍️  Starting comprehensive product seeding...');
    await seedProducts();
    console.log('✅ Comprehensive product database seeded');

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('Admin: admin@shophub.com / admin123');
    console.log('User: john@example.com / user123');
    console.log('User: jane@example.com / user123');
    console.log('User: bob@example.com / user123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = seedDatabase;