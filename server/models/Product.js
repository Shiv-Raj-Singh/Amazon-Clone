const { dynamodb: docClient } = require('../config/dynamodb');
const { v4: uuidv4 } = require('uuid');

const TABLE_NAME = 'Products';

class Product {
  constructor({ 
    id, 
    name, 
    description, 
    price, 
    originalPrice, 
    category, 
    brand, 
    imageUrls = [], 
    stock = 0, 
    isFeatured = false, 
    averageRating = 0, 
    reviewCount = 0,
    createdAt = new Date().toISOString(), 
    updatedAt = new Date().toISOString() 
  }) {
    this.id = id || uuidv4();
    this.name = name;
    this.description = description;
    this.price = price;
    this.originalPrice = originalPrice;
    this.category = category;
    this.brand = brand;
    this.imageUrls = imageUrls; // Array of S3 URLs
    this.stock = stock;
    this.isFeatured = isFeatured;
    this.averageRating = averageRating;
    this.reviewCount = reviewCount;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static async create(productData) {
    const newProduct = new Product(productData);
    const params = {
      TableName: TABLE_NAME,
      Item: newProduct,
    };
    await docClient.put(params).promise();
    return newProduct;
  }

  static async getById(id) {
    const params = {
      TableName: TABLE_NAME,
      Key: { id },
    };
    const { Item } = await docClient.get(params).promise();
    return Item;
  }

  static async update(id, updateData) {
    updateData.updatedAt = new Date().toISOString();

    const updateExpressionParts = [];
    const ExpressionAttributeValues = {};
    const ExpressionAttributeNames = {};
    let i = 0;

    for (const key in updateData) {
      const value = updateData[key];
      updateExpressionParts.push(`#attr${i} = :val${i}`);
      ExpressionAttributeNames[`#attr${i}`] = key;
      ExpressionAttributeValues[`:val${i}`] = value;
      i++;
    }

    const params = {
      TableName: TABLE_NAME,
      Key: { id },
      UpdateExpression: 'SET ' + updateExpressionParts.join(', '),
      ExpressionAttributeNames,
      ExpressionAttributeValues,
      ReturnValues: 'ALL_NEW',
    };

    const { Attributes } = await docClient.update(params).promise();
    return Attributes;
  }

  static async delete(id) {
    const params = {
      TableName: TABLE_NAME,
      Key: { id },
    };
    await docClient.delete(params).promise();
    return true;
  }

  static async list({ category, search, minPrice, maxPrice, isFeatured, limit = 10, page = 1 } = {}) {
    const params = {
      TableName: TABLE_NAME,
      Limit: parseInt(limit),
    };

    // Add filters
    let filterExpressionParts = [];
    const ExpressionAttributeValues = {};

    if (category) {
      filterExpressionParts.push('category = :category');
      ExpressionAttributeValues[':category'] = category;
    }

    if (search) {
      // For search, we'll use contains on name and description
      filterExpressionParts.push('(contains(name, :search) OR contains(description, :search))');
      ExpressionAttributeValues[':search'] = search;
    }

    if (minPrice !== undefined) {
      filterExpressionParts.push('price >= :minPrice');
      ExpressionAttributeValues[':minPrice'] = parseFloat(minPrice);
    }

    if (maxPrice !== undefined) {
      filterExpressionParts.push('price <= :maxPrice');
      ExpressionAttributeValues[':maxPrice'] = parseFloat(maxPrice);
    }

    if (isFeatured !== undefined) {
      filterExpressionParts.push('isFeatured = :isFeatured');
      ExpressionAttributeValues[':isFeatured'] = isFeatured === 'true' || isFeatured === true;
    }

    if (filterExpressionParts.length > 0) {
      params.FilterExpression = filterExpressionParts.join(' AND ');
      params.ExpressionAttributeValues = ExpressionAttributeValues;
    }

    const { Items } = await docClient.scan(params).promise();
    
    // Simple pagination (in production, use proper DynamoDB pagination)
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedItems = Items.slice(startIndex, endIndex);

    return {
      products: paginatedItems,
      total: Items.length,
      page: parseInt(page),
      totalPages: Math.ceil(Items.length / limit)
    };
  }

  static async getFeatured() {
    const params = {
      TableName: TABLE_NAME,
      FilterExpression: 'isFeatured = :isFeatured',
      ExpressionAttributeValues: {
        ':isFeatured': true
      }
    };

    const { Items } = await docClient.scan(params).promise();
    return Items;
  }

  static async getByCategory(category, { limit = 10, page = 1 } = {}) {
    return await this.list({ category, limit, page });
  }

  static async search(query, { limit = 10, page = 1 } = {}) {
    return await this.list({ search: query, limit, page });
  }
}

module.exports = Product;