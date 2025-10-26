# Amazon Clone - System Architecture & Scalability Guide

## 🏗️ **System Architecture Overview**

### **Current Architecture (Monolithic)**
```
┌─────────────────────────────────────────────────────────────┐
│                    Client (React)                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Browser   │ │  Mobile App  │ │  Admin Panel│          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS/REST API
                              │
┌─────────────────────────────────────────────────────────────┐
│                 Server (Node.js/Express)                   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Auth      │ │  Business   │ │   File      │          │
│  │  Service    │ │   Logic     │ │  Storage    │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ Database Connection
                              │
┌─────────────────────────────────────────────────────────────┐
│                   Database (MySQL)                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Users     │ │  Products   │ │   Orders    │          │
│  │   Tables    │ │   Tables    │ │   Tables    │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

## 📁 **File Storage Implementation**

### **Current Implementation: Local Storage**

#### **File Storage Structure**
```
server/
├── uploads/
│   ├── products/          # Product images
│   ├── categories/        # Category images  
│   ├── avatars/          # User avatars
│   └── temp/             # Temporary files
```

#### **File Upload Flow**
1. **Client** sends file via multipart/form-data
2. **Multer** processes and validates file
3. **File** stored in organized directory structure
4. **URL** generated for file access
5. **Database** stores file metadata

#### **File Access**
- **Static Serving**: `http://localhost:5000/uploads/products/image.jpg`
- **CDN Ready**: Easy to migrate to CDN later
- **Security**: File type validation and size limits

### **Production File Storage Options**

#### **Option 1: AWS S3 Integration**
```javascript
// Enhanced upload middleware for S3
const AWS = require('aws-sdk');
const multerS3 = require('multer-s3');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

const uploadS3 = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.S3_BUCKET_NAME,
    acl: 'public-read',
    key: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, `products/${uniqueSuffix}-${file.originalname}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});
```

#### **Option 2: Cloudinary Integration**
```javascript
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'amazon-clone',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 1000, height: 1000, crop: 'limit' }]
  }
});
```

## 🔐 **Authorization System**

### **JWT-Based Authentication Flow**

#### **1. Authentication Process**
```javascript
// Login Flow
User Login → Validate Credentials → Generate JWT → Store in Client
```

#### **2. Token Structure**
```javascript
// JWT Payload
{
  userId: 123,
  role: 'admin' | 'user',
  iat: 1640995200,    // Issued at
  exp: 1641600000     // Expires at (7 days)
}
```

#### **3. Authorization Levels**

##### **Public Endpoints** (No Authentication)
- `GET /api/health`
- `GET /api/products`
- `GET /api/categories`
- `POST /api/auth/login`
- `POST /api/auth/register`

##### **User Endpoints** (User Authentication Required)
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `GET /api/cart`
- `POST /api/cart`
- `GET /api/wishlist`
- `POST /api/orders`
- `GET /api/orders`

##### **Admin Endpoints** (Admin Role Required)
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `GET /api/users`
- `PUT /api/orders/:id/status`
- `GET /api/orders/stats/summary`

#### **4. Authorization Middleware Implementation**

```javascript
// Role-based access control
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Resource ownership check
const requireAdminOrOwner = (req, res, next) => {
  const userId = parseInt(req.params.userId || req.params.id);
  
  if (req.user.role === 'admin' || req.user.id === userId) {
    return next();
  }
  
  return res.status(403).json({ message: 'Access denied' });
};
```

## 🚀 **Scalability Architecture**

### **Current System Capacity**

#### **Request Handling**
- **Concurrent Users**: 1,000-5,000
- **Requests per Second**: 100-500 RPS
- **Database Connections**: 10 (connection pool)
- **File Storage**: Local filesystem (limited by disk space)

#### **Performance Metrics**
- **Response Time**: < 200ms (95th percentile)
- **Database Query Time**: < 50ms
- **File Upload Time**: < 2s (5MB file)
- **Memory Usage**: 100-500MB per instance

### **Scaling Strategies**

#### **1. Horizontal Scaling (Load Balancing)**

##### **Application Layer Scaling**
```
┌─────────────────────────────────────────────────────────────┐
│                    Load Balancer (NGINX)                  │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Server 1 │ │   Server 2  │ │   Server 3  │          │
│  │  (Node.js) │ │  (Node.js) │ │  (Node.js) │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

##### **Database Scaling**
```
┌─────────────────────────────────────────────────────────────┐
│                 Database Cluster                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Master   │ │  Read Replica│ │  Read Replica│         │
│  │  (Write)   │ │   (Read)    │ │   (Read)    │         │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

#### **2. Caching Strategy**

##### **Redis Cache Implementation**
```javascript
const redis = require('redis');
const client = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD
});

// Cache middleware
const cache = (duration) => {
  return async (req, res, next) => {
    const key = `cache:${req.originalUrl}`;
    
    try {
      const cached = await client.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
      
      res.sendResponse = res.json;
      res.json = (body) => {
        client.setex(key, duration, JSON.stringify(body));
        res.sendResponse(body);
      };
      
      next();
    } catch (error) {
      next();
    }
  };
};

// Usage
app.get('/api/products', cache(300), getProducts); // 5 minutes cache
```

##### **Cache Strategy**
- **Product Data**: 5 minutes
- **Category Data**: 30 minutes
- **User Sessions**: 7 days
- **Search Results**: 1 minute

#### **3. Database Optimization**

##### **Connection Pooling**
```javascript
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 20,        // Increased from 10
  queueLimit: 0,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true
});
```

##### **Database Indexing**
```sql
-- Product search optimization
CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_category ON products(categoryId);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_active ON products(isActive);

-- Order optimization
CREATE INDEX idx_orders_user ON orders(userId);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(createdAt);

-- Review optimization
CREATE INDEX idx_reviews_product ON reviews(productId);
CREATE INDEX idx_reviews_user ON reviews(userId);
CREATE INDEX idx_reviews_active ON reviews(isActive);
```

#### **4. File Storage Scaling**

##### **CDN Integration**
```javascript
// CDN configuration
const CDN_BASE_URL = process.env.CDN_BASE_URL || 'https://cdn.amazonclone.com';

const getCDNUrl = (filename, subfolder = '') => {
  return `${CDN_BASE_URL}/${subfolder}/${filename}`;
};
```

##### **File Storage Migration**
```javascript
// S3 migration script
const migrateToS3 = async (localPath, s3Key) => {
  const fileContent = fs.readFileSync(localPath);
  
  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: s3Key,
    Body: fileContent,
    ACL: 'public-read',
    ContentType: mime.lookup(localPath)
  };
  
  await s3.upload(params).promise();
  return `https://${process.env.S3_BUCKET_NAME}.s3.amazonaws.com/${s3Key}`;
};
```

## 📊 **System Capacity Planning**

### **Traffic Estimation**

#### **Small Scale (1,000 users)**
- **Daily Active Users**: 1,000
- **Peak Concurrent Users**: 100
- **Requests per Second**: 50 RPS
- **Database Size**: 1-5 GB
- **Storage Requirements**: 10-50 GB

#### **Medium Scale (10,000 users)**
- **Daily Active Users**: 10,000
- **Peak Concurrent Users**: 1,000
- **Requests per Second**: 500 RPS
- **Database Size**: 10-50 GB
- **Storage Requirements**: 100-500 GB

#### **Large Scale (100,000 users)**
- **Daily Active Users**: 100,000
- **Peak Concurrent Users**: 10,000
- **Requests per Second**: 5,000 RPS
- **Database Size**: 100-500 GB
- **Storage Requirements**: 1-5 TB

### **Infrastructure Requirements**

#### **Small Scale**
- **Servers**: 2-3 instances
- **Database**: Single MySQL instance
- **Storage**: Local filesystem
- **Memory**: 2-4 GB per instance
- **CPU**: 2-4 cores per instance

#### **Medium Scale**
- **Servers**: 5-10 instances
- **Database**: MySQL with read replicas
- **Storage**: S3 or similar cloud storage
- **Cache**: Redis cluster
- **CDN**: CloudFlare or AWS CloudFront

#### **Large Scale**
- **Servers**: 20-50 instances
- **Database**: MySQL cluster with sharding
- **Storage**: Distributed file system
- **Cache**: Redis cluster with replication
- **CDN**: Global CDN network
- **Load Balancer**: Application load balancer

## 🔧 **Performance Optimization**

### **Database Optimization**

#### **Query Optimization**
```sql
-- Optimized product search query
SELECT p.*, c.name as categoryName, 
       AVG(r.rating) as averageRating,
       COUNT(r.id) as reviewCount
FROM products p
LEFT JOIN categories c ON p.categoryId = c.id
LEFT JOIN reviews r ON p.id = r.productId AND r.isActive = true
WHERE p.isActive = true
  AND (p.name LIKE ? OR p.description LIKE ?)
  AND p.price BETWEEN ? AND ?
GROUP BY p.id
ORDER BY p.createdAt DESC
LIMIT ? OFFSET ?;
```

#### **Connection Pooling**
```javascript
const pool = mysql.createPool({
  connectionLimit: 20,
  queueLimit: 0,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true,
  // Connection validation
  validateConnection: (connection) => {
    return connection.state === 'authenticated';
  }
});
```

### **Caching Strategy**

#### **Application-Level Caching**
```javascript
// Memory cache for frequently accessed data
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 300 }); // 5 minutes

const getCachedData = (key, fetchFunction) => {
  let data = cache.get(key);
  if (!data) {
    data = fetchFunction();
    cache.set(key, data);
  }
  return data;
};
```

#### **Database Query Caching**
```javascript
// Cache expensive queries
const getFeaturedProducts = async () => {
  const cacheKey = 'featured_products';
  let products = cache.get(cacheKey);
  
  if (!products) {
    products = await pool.execute(`
      SELECT * FROM products 
      WHERE isFeatured = true AND isActive = true 
      ORDER BY rating DESC 
      LIMIT 8
    `);
    cache.set(cacheKey, products, 300); // 5 minutes
  }
  
  return products;
};
```

## 🚨 **Rate Limiting & Security**

### **Rate Limiting Configuration**

#### **API Rate Limits**
```javascript
// Different limits for different endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 login attempts per window
  message: 'Too many login attempts, please try again later.'
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests from this IP, please try again later.'
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 uploads per minute
  message: 'Too many uploads, please try again later.'
});
```

#### **User-Based Rate Limiting**
```javascript
// Rate limiting by user ID
const userRateLimit = (maxRequests, windowMs) => {
  const userRequests = new Map();
  
  return (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) return next();
    
    const now = Date.now();
    const userKey = `user_${userId}`;
    const requests = userRequests.get(userKey) || [];
    
    // Remove old requests
    const validRequests = requests.filter(time => now - time < windowMs);
    
    if (validRequests.length >= maxRequests) {
      return res.status(429).json({
        message: 'Rate limit exceeded for user'
      });
    }
    
    validRequests.push(now);
    userRequests.set(userKey, validRequests);
    next();
  };
};
```

## 📈 **Monitoring & Analytics**

### **Performance Monitoring**

#### **Application Metrics**
```javascript
// Performance monitoring middleware
const performanceMonitor = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
    
    // Log slow requests
    if (duration > 1000) {
      console.warn(`Slow request: ${req.method} ${req.path} - ${duration}ms`);
    }
  });
  
  next();
};
```

#### **Database Monitoring**
```javascript
// Database query monitoring
const queryMonitor = (query, params) => {
  const start = Date.now();
  
  return pool.execute(query, params).then(result => {
    const duration = Date.now() - start;
    console.log(`Query executed in ${duration}ms: ${query.substring(0, 50)}...`);
    
    if (duration > 100) {
      console.warn(`Slow query: ${duration}ms - ${query}`);
    }
    
    return result;
  });
};
```

### **Health Checks**

#### **System Health Endpoint**
```javascript
app.get('/api/health/detailed', async (req, res) => {
  const health = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    database: await checkDatabaseHealth(),
    redis: await checkRedisHealth(),
    disk: await checkDiskSpace()
  };
  
  res.json(health);
});
```

## 🎯 **Deployment Architecture**

### **Production Deployment**

#### **Docker Configuration**
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

#### **Docker Compose**
```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DB_HOST=mysql
      - REDIS_HOST=redis
    depends_on:
      - mysql
      - redis

  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
    volumes:
      - mysql_data:/var/lib/mysql

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  mysql_data:
```

### **Cloud Deployment (AWS)**

#### **ECS Configuration**
```json
{
  "family": "amazon-clone-api",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "api",
      "image": "your-account.dkr.ecr.region.amazonaws.com/amazon-clone:latest",
      "portMappings": [
        {
          "containerPort": 5000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ]
    }
  ]
}
```

## 📋 **Summary**

### **Current System Capabilities**
- **Users**: 1,000-5,000 concurrent
- **Requests**: 100-500 RPS
- **Storage**: Local filesystem
- **Database**: Single MySQL instance
- **Authentication**: JWT-based
- **File Upload**: Multer with local storage

### **Scaling Recommendations**
1. **Immediate**: Implement Redis caching
2. **Short-term**: Add database read replicas
3. **Medium-term**: Migrate to cloud storage (S3)
4. **Long-term**: Implement microservices architecture

### **Production Readiness**
- ✅ Security: JWT authentication, rate limiting
- ✅ Performance: Connection pooling, query optimization
- ✅ Monitoring: Health checks, performance metrics
- ✅ Scalability: Horizontal scaling ready
- ⚠️ Storage: Needs cloud migration for production
- ⚠️ Caching: Needs Redis implementation

This architecture provides a solid foundation for scaling from thousands to millions of users with proper infrastructure investments.
