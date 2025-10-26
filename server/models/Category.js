const { dynamodb: docClient } = require('../config/dynamodb');
const { v4: uuidv4 } = require('uuid');

const TABLE_NAME = 'Categories';

class Category {
  constructor({ 
    id, 
    name, 
    description = '', 
    parentId = null, 
    imageUrl = '', 
    isActive = true,
    createdAt = new Date().toISOString(), 
    updatedAt = new Date().toISOString() 
  }) {
    this.id = id || uuidv4();
    this.name = name;
    this.description = description;
    this.parentId = parentId;
    this.imageUrl = imageUrl;
    this.isActive = isActive;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static async create(categoryData) {
    const newCategory = new Category(categoryData);
    const params = {
      TableName: TABLE_NAME,
      Item: newCategory,
    };
    await docClient.put(params).promise();
    return newCategory;
  }

  static async getById(id) {
    const params = {
      TableName: TABLE_NAME,
      Key: { id },
    };
    const { Item } = await docClient.get(params).promise();
    return Item;
  }

  static async getByName(name) {
    const params = {
      TableName: TABLE_NAME,
      IndexName: 'CategoryNameIndex',
      KeyConditionExpression: 'name = :name',
      ExpressionAttributeValues: {
        ':name': name,
      },
    };
    const { Items } = await docClient.query(params).promise();
    return Items[0];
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

  static async list({ parentId = null, isActive = true } = {}) {
    const params = {
      TableName: TABLE_NAME,
    };

    // Add filters if provided
    if (parentId !== null || isActive !== null) {
      let filterExpressionParts = [];
      const ExpressionAttributeValues = {};
      let i = 0;

      if (parentId !== null) {
        filterExpressionParts.push(`parentId = :val${i}`);
        ExpressionAttributeValues[`:val${i}`] = parentId;
        i++;
      }

      if (isActive !== null) {
        filterExpressionParts.push(`isActive = :val${i}`);
        ExpressionAttributeValues[`:val${i}`] = isActive;
        i++;
      }

      params.FilterExpression = filterExpressionParts.join(' AND ');
      params.ExpressionAttributeValues = ExpressionAttributeValues;
    }

    const { Items } = await docClient.scan(params).promise();
    return Items;
  }

  static async getHierarchy() {
    const allCategories = await this.list();
    
    // Build hierarchy
    const categoryMap = new Map();
    const rootCategories = [];

    // First pass: create map
    allCategories.forEach(category => {
      categoryMap.set(category.id, { ...category, children: [] });
    });

    // Second pass: build hierarchy
    allCategories.forEach(category => {
      if (category.parentId && categoryMap.has(category.parentId)) {
        categoryMap.get(category.parentId).children.push(categoryMap.get(category.id));
      } else {
        rootCategories.push(categoryMap.get(category.id));
      }
    });

    return rootCategories;
  }
}

module.exports = Category;
