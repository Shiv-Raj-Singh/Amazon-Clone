const { dynamodb: docClient } = require('../config/dynamodb');
const { v4: uuidv4 } = require('uuid');

const TABLE_NAME = 'Orders';

class Order {
  constructor({ 
    id, 
    userId, 
    items = [], 
    totalAmount, 
    status = 'pending', 
    shippingAddress = {}, 
    paymentMethod = '', 
    paymentStatus = 'pending',
    createdAt = new Date().toISOString(), 
    updatedAt = new Date().toISOString() 
  }) {
    this.id = id || uuidv4();
    this.userId = userId;
    this.items = items; // Array of order items
    this.totalAmount = totalAmount;
    this.status = status; // pending, confirmed, shipped, delivered, cancelled
    this.shippingAddress = shippingAddress;
    this.paymentMethod = paymentMethod;
    this.paymentStatus = paymentStatus; // pending, paid, failed, refunded
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static async create(orderData) {
    const newOrder = new Order(orderData);
    const params = {
      TableName: TABLE_NAME,
      Item: newOrder,
    };
    await docClient.put(params).promise();
    return newOrder;
  }

  static async getById(id) {
    const params = {
      TableName: TABLE_NAME,
      Key: { id },
    };
    const { Item } = await docClient.get(params).promise();
    return Item;
  }

  static async getByUserId(userId, { page = 1, limit = 10 } = {}) {
    const params = {
      TableName: TABLE_NAME,
      IndexName: 'UserOrdersIndex',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      ScanIndexForward: false, // Sort by createdAt descending
      Limit: parseInt(limit),
    };

    if (page > 1) {
      // For pagination, we'd need to implement proper pagination logic
      // For now, we'll get all and slice
    }

    const { Items } = await docClient.query(params).promise();
    return Items;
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

  static async list({ page = 1, limit = 10, status = '', userId = '' } = {}) {
    let params = {
      TableName: TABLE_NAME,
      Limit: parseInt(limit),
    };

    // If filtering by userId, use the GSI
    if (userId) {
      params.IndexName = 'UserOrdersIndex';
      params.KeyConditionExpression = 'userId = :userId';
      params.ExpressionAttributeValues = { ':userId': userId };
    }

    // Add status filter if provided
    if (status) {
      params.FilterExpression = 'status = :status';
      params.ExpressionAttributeValues = {
        ...params.ExpressionAttributeValues,
        ':status': status
      };
    }

    const { Items } = await docClient.scan(params).promise();
    return Items;
  }

  static async getOrderStats() {
    const params = {
      TableName: TABLE_NAME,
    };
    
    const { Items } = await docClient.scan(params).promise();
    
    const stats = {
      total: Items.length,
      pending: Items.filter(item => item.status === 'pending').length,
      confirmed: Items.filter(item => item.status === 'confirmed').length,
      shipped: Items.filter(item => item.status === 'shipped').length,
      delivered: Items.filter(item => item.status === 'delivered').length,
      cancelled: Items.filter(item => item.status === 'cancelled').length,
      totalRevenue: Items.reduce((sum, item) => sum + (item.totalAmount || 0), 0)
    };

    return stats;
  }
}

module.exports = Order;
