const { dynamodb: docClient } = require('../config/dynamodb');
const { v4: uuidv4 } = require('uuid');

const TABLE_NAME = 'CartItems';

class CartItem {
  constructor({ 
    id, 
    userId, 
    productId, 
    quantity = 1, 
    price, 
    createdAt = new Date().toISOString(), 
    updatedAt = new Date().toISOString() 
  }) {
    this.id = id || uuidv4();
    this.userId = userId;
    this.productId = productId;
    this.quantity = quantity;
    this.price = price;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static async create(cartItemData) {
    const newCartItem = new CartItem(cartItemData);
    const params = {
      TableName: TABLE_NAME,
      Item: newCartItem,
    };
    await docClient.put(params).promise();
    return newCartItem;
  }

  static async getById(id) {
    const params = {
      TableName: TABLE_NAME,
      Key: { id },
    };
    const { Item } = await docClient.get(params).promise();
    return Item;
  }

  static async getByUserId(userId) {
    const params = {
      TableName: TABLE_NAME,
      IndexName: 'UserCartIndex',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
    };
    const { Items } = await docClient.query(params).promise();
    return Items;
  }

  static async getByUserAndProduct(userId, productId) {
    const params = {
      TableName: TABLE_NAME,
      IndexName: 'UserProductCartIndex',
      KeyConditionExpression: 'userId = :userId AND productId = :productId',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':productId': productId,
      },
    };
    const { Items } = await docClient.query(params).promise();
    return Items[0]; // Return first match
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

  static async deleteByUserId(userId) {
    const cartItems = await this.getByUserId(userId);
    
    for (const item of cartItems) {
      await this.delete(item.id);
    }
    
    return true;
  }

  static async deleteByUserAndProduct(userId, productId) {
    const item = await this.getByUserAndProduct(userId, productId);
    if (item) {
      await this.delete(item.id);
    }
    return true;
  }
}

module.exports = CartItem;
