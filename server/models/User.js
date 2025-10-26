const { dynamodb: docClient } = require('../config/dynamodb');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const TABLE_NAME = 'Users';

class User {
  constructor({ 
    id, 
    name, 
    email, 
    password, 
    role = 'user', 
    avatar = '', 
    phone = '', 
    address = '', 
    city = '', 
    state = '', 
    zipCode = '', 
    country = '', 
    isActive = true, 
    emailVerified = false,
    createdAt = new Date().toISOString(), 
    updatedAt = new Date().toISOString() 
  }) {
    this.id = id || uuidv4();
    this.name = name;
    this.email = email;
    this.password = password;
    this.role = role;
    this.avatar = avatar;
    this.phone = phone;
    this.address = address;
    this.city = city;
    this.state = state;
    this.zipCode = zipCode;
    this.country = country;
    this.isActive = isActive;
    this.emailVerified = emailVerified;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static async create(userData) {
    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

    const newUser = new User({
      ...userData,
      password: hashedPassword,
      role: userData.role || 'user',
      isActive: true,
      emailVerified: false
    });

    const params = {
      TableName: TABLE_NAME,
      Item: newUser,
    };
    await docClient.put(params).promise();
    
    // Remove password from response
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  static async getById(id) {
    const params = {
      TableName: TABLE_NAME,
      Key: { id },
    };
    const { Item } = await docClient.get(params).promise();
    return Item;
  }

  static async getByEmail(email) {
    const params = {
      TableName: TABLE_NAME,
      IndexName: 'EmailIndex',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: {
        ':email': email,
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

  static async list() {
    const params = {
      TableName: TABLE_NAME,
    };
    const { Items } = await docClient.scan(params).promise();
    return Items;
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async changePassword(id, newPassword) {
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    return await this.update(id, {
      password: hashedPassword
    });
  }
}

module.exports = User;