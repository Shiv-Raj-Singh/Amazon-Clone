const { dynamodb: docClient } = require('../config/dynamodb');
const { v4: uuidv4 } = require('uuid');

const TABLE_NAME = 'Reviews';

class Review {
  constructor({ 
    id, 
    productId, 
    userId, 
    rating, 
    title = '', 
    comment = '', 
    isActive = true,
    createdAt = new Date().toISOString(), 
    updatedAt = new Date().toISOString() 
  }) {
    this.id = id || uuidv4();
    this.productId = productId;
    this.userId = userId;
    this.rating = rating; // 1-5 stars
    this.title = title;
    this.comment = comment;
    this.isActive = isActive;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static async create(reviewData) {
    const newReview = new Review(reviewData);
    const params = {
      TableName: TABLE_NAME,
      Item: newReview,
    };
    await docClient.put(params).promise();
    return newReview;
  }

  static async getById(id) {
    const params = {
      TableName: TABLE_NAME,
      Key: { id },
    };
    const { Item } = await docClient.get(params).promise();
    return Item;
  }

  static async getByProductId(productId, { page = 1, limit = 10 } = {}) {
    const params = {
      TableName: TABLE_NAME,
      IndexName: 'ProductReviewsIndex',
      KeyConditionExpression: 'productId = :productId',
      ExpressionAttributeValues: {
        ':productId': productId,
      },
      FilterExpression: 'isActive = :isActive',
      ExpressionAttributeValues: {
        ':productId': productId,
        ':isActive': true,
      },
      ScanIndexForward: false, // Sort by createdAt descending
      Limit: parseInt(limit),
    };

    const { Items } = await docClient.query(params).promise();
    return Items;
  }

  static async getByUserId(userId, { page = 1, limit = 10 } = {}) {
    const params = {
      TableName: TABLE_NAME,
      IndexName: 'UserReviewsIndex',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      FilterExpression: 'isActive = :isActive',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':isActive': true,
      },
      ScanIndexForward: false, // Sort by createdAt descending
      Limit: parseInt(limit),
    };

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

  static async list({ page = 1, limit = 10, productId = '', userId = '', rating = '' } = {}) {
    const params = {
      TableName: TABLE_NAME,
      Limit: parseInt(limit),
    };

    // Add filters
    let filterExpressionParts = ['isActive = :isActive'];
    const ExpressionAttributeValues = { ':isActive': true };

    if (productId) {
      filterExpressionParts.push('productId = :productId');
      ExpressionAttributeValues[':productId'] = productId;
    }

    if (userId) {
      filterExpressionParts.push('userId = :userId');
      ExpressionAttributeValues[':userId'] = userId;
    }

    if (rating) {
      filterExpressionParts.push('rating = :rating');
      ExpressionAttributeValues[':rating'] = parseInt(rating);
    }

    params.FilterExpression = filterExpressionParts.join(' AND ');
    params.ExpressionAttributeValues = ExpressionAttributeValues;

    const { Items } = await docClient.scan(params).promise();
    return Items;
  }

  static async getProductRatingStats(productId) {
    const reviews = await this.getByProductId(productId, { limit: 1000 });
    
    if (reviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      };
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;

    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(review => {
      ratingDistribution[review.rating]++;
    });

    return {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      totalReviews: reviews.length,
      ratingDistribution
    };
  }
}

module.exports = Review;
