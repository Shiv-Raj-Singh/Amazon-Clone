const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

// Configure AWS SDK
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

// Create DynamoDB instances
const dynamoDBClient = new AWS.DynamoDB();
const docClient = new AWS.DynamoDB.DocumentClient({
  convertEmptyValues: true,
  removeUndefinedValues: true,
});

// Table names
const TABLES = {
  USERS: 'Users',
  PRODUCTS: 'Products',
  ORDERS: 'Orders',
  CART_ITEMS: 'CartItems',
  WISHLIST_ITEMS: 'WishlistItems',
  CATEGORIES: 'Categories',
  REVIEWS: 'Reviews'
};

// Initialize tables
const initializeTables = async () => {
  const tables = [
    {
      TableName: 'Users',
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'email', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'EmailIndex',
          KeySchema: [
            { AttributeName: 'email', KeyType: 'HASH' }
          ],
          Projection: { ProjectionType: 'ALL' }
        }
      ],
      BillingMode: 'PAY_PER_REQUEST'
    },
    {
      TableName: 'Products',
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'category', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'CategoryIndex',
          KeySchema: [
            { AttributeName: 'category', KeyType: 'HASH' }
          ],
          Projection: { ProjectionType: 'ALL' }
        }
      ],
      BillingMode: 'PAY_PER_REQUEST'
    },
    {
      TableName: 'Orders',
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'userId', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'UserOrdersIndex',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' }
          ],
          Projection: { ProjectionType: 'ALL' }
        }
      ],
      BillingMode: 'PAY_PER_REQUEST'
    },
    {
      TableName: 'CartItems',
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'userId', AttributeType: 'S' },
        { AttributeName: 'productId', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'UserCartIndex',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' }
          ],
          Projection: { ProjectionType: 'ALL' }
        },
        {
          IndexName: 'UserProductCartIndex',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' },
            { AttributeName: 'productId', KeyType: 'RANGE' }
          ],
          Projection: { ProjectionType: 'ALL' }
        }
      ],
      BillingMode: 'PAY_PER_REQUEST'
    },
    {
      TableName: 'WishlistItems',
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'userId', AttributeType: 'S' },
        { AttributeName: 'productId', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'UserWishlistIndex',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' }
          ],
          Projection: { ProjectionType: 'ALL' }
        },
        {
          IndexName: 'UserProductWishlistIndex',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' },
            { AttributeName: 'productId', KeyType: 'RANGE' }
          ],
          Projection: { ProjectionType: 'ALL' }
        }
      ],
      BillingMode: 'PAY_PER_REQUEST'
    },
    {
      TableName: 'Categories',
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'name', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'CategoryNameIndex',
          KeySchema: [
            { AttributeName: 'name', KeyType: 'HASH' }
          ],
          Projection: { ProjectionType: 'ALL' }
        }
      ],
      BillingMode: 'PAY_PER_REQUEST'
    },
    {
      TableName: 'Reviews',
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'productId', AttributeType: 'S' },
        { AttributeName: 'userId', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'ProductReviewsIndex',
          KeySchema: [
            { AttributeName: 'productId', KeyType: 'HASH' }
          ],
          Projection: { ProjectionType: 'ALL' }
        },
        {
          IndexName: 'UserReviewsIndex',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' }
          ],
          Projection: { ProjectionType: 'ALL' }
        }
      ],
      BillingMode: 'PAY_PER_REQUEST'
    }
  ];

  for (const table of tables) {
    try {
      await dynamoDBClient.describeTable({ TableName: table.TableName }).promise();
      console.log(`Table ${table.TableName} already exists`);
    } catch (error) {
      if (error.code === 'ResourceNotFoundException') {
        await dynamoDBClient.createTable(table).promise();
        console.log(`Table ${table.TableName} created successfully`);
      } else {
        console.error(`Error creating table ${table.TableName}:`, error);
      }
    }
  }
};

// DynamoDB Helper Class
class DynamoDBHelper {
  static async create(tableName, item) {
    const params = {
      TableName: tableName,
      Item: {
        ...item,
        id: item.id || uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    };
    try {
      await docClient.put(params).promise();
      return params.Item;
    } catch (error) {
      console.error('DynamoDB create error:', error);
      throw error;
    }
  }

  static async getById(tableName, id) {
    const params = {
      TableName: tableName,
      Key: { id }
    };
    try {
      const result = await docClient.get(params).promise();
      return result.Item;
    } catch (error) {
      console.error('DynamoDB get error:', error);
      throw error;
    }
  }

  static async update(tableName, id, updates) {
    const updateExpression = [];
    const expressionAttributeNames = {};
    const expressionAttributeValues = {};

    updates.updatedAt = new Date().toISOString();

    Object.keys(updates).forEach((key, index) => {
      const attrName = `#attr${index}`;
      const attrValue = `:val${index}`;
      updateExpression.push(`${attrName} = ${attrValue}`);
      expressionAttributeNames[attrName] = key;
      expressionAttributeValues[attrValue] = updates[key];
    });

    const params = {
      TableName: tableName,
      Key: { id },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW'
    };
    try {
      const result = await docClient.update(params).promise();
      return result.Attributes;
    } catch (error) {
      console.error('DynamoDB update error:', error);
      throw error;
    }
  }

  static async delete(tableName, id) {
    const params = {
      TableName: tableName,
      Key: { id }
    };
    try {
      await docClient.delete(params).promise();
      return true;
    } catch (error) {
      console.error('DynamoDB delete error:', error);
      throw error;
    }
  }

  static async query(tableName, keyCondition, filterExpression = null, indexName = null) {
    const params = {
      TableName: tableName,
      KeyConditionExpression: keyCondition.expression,
      ExpressionAttributeNames: keyCondition.names,
      ExpressionAttributeValues: keyCondition.values
    };

    if (filterExpression) {
      params.FilterExpression = filterExpression.expression;
      params.ExpressionAttributeNames = { ...params.ExpressionAttributeNames, ...filterExpression.names };
      params.ExpressionAttributeValues = { ...params.ExpressionAttributeValues, ...filterExpression.values };
    }

    if (indexName) {
      params.IndexName = indexName;
    }

    try {
      const result = await docClient.query(params).promise();
      return result.Items;
    } catch (error) {
      console.error('DynamoDB query error:', error);
      throw error;
    }
  }

  static async scan(tableName, filterExpression = null, limit = null) {
    const params = {
      TableName: tableName
    };

    if (filterExpression) {
      params.FilterExpression = filterExpression.expression;
      params.ExpressionAttributeNames = filterExpression.names;
      params.ExpressionAttributeValues = filterExpression.values;
    }

    if (limit) {
      params.Limit = limit;
    }

    try {
      const result = await docClient.scan(params).promise();
      return result.Items;
    } catch (error) {
      console.error('DynamoDB scan error:', error);
      throw error;
    }
  }

  static async batchWrite(tableName, items) {
    const params = {
      RequestItems: {
        [tableName]: items.map(item => ({
          PutRequest: {
            Item: item
          }
        }))
      }
    };
    try {
      await docClient.batchWrite(params).promise();
      return true;
    } catch (error) {
      console.error('DynamoDB batch write error:', error);
      throw error;
    }
  }
}

module.exports = {
  dynamodb: docClient,
  TABLES,
  DynamoDBHelper,
  initializeTables
};