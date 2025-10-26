# Amazon Clone API Testing Guide

This comprehensive guide will help you test all the API endpoints of the Amazon Clone E-Commerce application using Postman.

## 📋 Prerequisites

1. **Server Running**: Make sure your server is running on `http://localhost:5000`
2. **Database Seeded**: Run the seed script to populate with sample data
3. **Postman Installed**: Download and install Postman from [postman.com](https://www.postman.com/)

## 🚀 Quick Setup

### 1. Import Collection and Environment

1. **Import Collection**: 
   - Open Postman
   - Click "Import" button
   - Select `Amazon-Clone-API.postman_collection.json`

2. **Import Environment**:
   - Click "Import" button
   - Select `Amazon-Clone-Environment.postman_environment.json`
   - Set this as your active environment

### 2. Verify Environment Variables

Make sure these variables are set in your environment:
- `base_url`: `http://localhost:5000`
- `admin_email`: `admin@amazonclone.com`
- `admin_password`: `admin123`
- `test_user_email`: `john@example.com`
- `test_user_password`: `user123`

## 🧪 Testing Workflow

### Step 1: Health Check
1. Run **Health Check** → **Health Check**
2. Should return `200 OK` with server status

### Step 2: Authentication Testing

#### 2.1 Login as Admin
1. Run **Authentication** → **Login User**
2. Check that `auth_token`, `user_id`, and `user_role` are automatically set
3. Verify response contains admin user data

#### 2.2 Test Protected Endpoints
1. Run **Authentication** → **Get Current User**
2. Should return user profile data

#### 2.3 Test Profile Update
1. Run **Authentication** → **Update Profile**
2. Verify profile is updated successfully

### Step 3: Categories Testing

#### 3.1 Public Category Endpoints
1. **Get All Categories** - Should return all active categories
2. **Get Category Tree** - Should return hierarchical category structure
3. **Get Single Category** - Should return specific category details

#### 3.2 Admin Category Management
1. **Create Category** - Create a new category (requires admin token)
2. **Update Category** - Modify existing category
3. **Delete Category** - Remove category (soft delete)

### Step 4: Products Testing

#### 4.1 Public Product Endpoints
1. **Get All Products** - Test pagination and filtering
2. **Search Products** - Test search with various filters
3. **Get Featured Products** - Should return featured items
4. **Get Single Product** - Test product details with related products

#### 4.2 Admin Product Management
1. **Create Product** - Add new product with full details
2. **Update Product** - Modify product information
3. **Delete Product** - Remove product (soft delete)

### Step 5: Cart Testing

#### 5.1 Cart Operations
1. **Get Cart** - View current cart items
2. **Add to Cart** - Add product to cart
3. **Update Cart Item** - Change quantity
4. **Remove from Cart** - Remove specific item
5. **Clear Cart** - Empty entire cart
6. **Move to Wishlist** - Transfer item to wishlist

### Step 6: Wishlist Testing

#### 6.1 Wishlist Operations
1. **Get Wishlist** - View wishlist items
2. **Add to Wishlist** - Add product to wishlist
3. **Remove from Wishlist** - Remove specific item
4. **Clear Wishlist** - Empty wishlist
5. **Move to Cart** - Transfer item to cart
6. **Check Availability** - Verify product availability

### Step 7: Orders Testing

#### 7.1 Order Management
1. **Get All Orders** - View order history with pagination
2. **Get Single Order** - View detailed order information
3. **Create Order** - Place new order with items and shipping address
4. **Update Order Status** (Admin) - Change order status
5. **Cancel Order** - Cancel existing order
6. **Get Order Statistics** (Admin) - View order metrics

### Step 8: Reviews Testing

#### 8.1 Review System
1. **Get All Reviews** - View all reviews with filtering
2. **Get Product Reviews** - View reviews for specific product
3. **Get Single Review** - View detailed review
4. **Create Review** - Add new product review
5. **Update Review** - Modify existing review
6. **Delete Review** - Remove review

### Step 9: Payments Testing

#### 9.1 Payment Processing
1. **Get Payment Methods** - View available payment options
2. **Create Payment Intent** - Initialize Stripe payment
3. **Confirm Payment** - Complete payment process
4. **Process Refund** (Admin) - Handle refunds
5. **Get Transactions** (Admin) - View payment history
6. **Stripe Webhook** - Test webhook handling

### Step 10: User Management (Admin)

#### 10.1 User Administration
1. **Get All Users** (Admin) - View user list with pagination
2. **Get Single User** - View user details
3. **Update User** - Modify user information
4. **Delete User** (Admin) - Remove user account
5. **Get User Orders** - View user's order history
6. **Get User Cart** - View user's cart
7. **Get User Wishlist** - View user's wishlist

## 🔍 Test Scenarios

### Scenario 1: Complete Shopping Flow
1. Login as regular user
2. Browse products with search/filter
3. Add products to cart
4. Add some items to wishlist
5. Create order with shipping address
6. Process payment
7. View order confirmation

### Scenario 2: Admin Management Flow
1. Login as admin
2. Create new category
3. Add new product to category
4. View all orders and update status
5. Manage user accounts
6. View system statistics

### Scenario 3: Review System Flow
1. Login as user
2. View product details
3. Add product review
4. Update review
5. View all reviews for product

## 📊 Expected Response Codes

### Success Codes
- `200 OK` - Successful GET, PUT requests
- `201 Created` - Successful POST requests
- `204 No Content` - Successful DELETE requests

### Error Codes
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `422 Unprocessable Entity` - Validation errors
- `500 Internal Server Error` - Server errors

## 🛠️ Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Ensure you're logged in and token is set
   - Check if token has expired
   - Verify user has required permissions

2. **Database Errors**
   - Ensure database is running and seeded
   - Check database connection in server logs
   - Verify environment variables are correct

3. **Validation Errors**
   - Check request body format
   - Ensure required fields are provided
   - Verify data types and constraints

4. **Permission Errors**
   - Ensure you're using admin token for admin endpoints
   - Check user role in response
   - Verify endpoint access permissions

### Debug Tips

1. **Check Server Logs**: Monitor server console for errors
2. **Verify Environment**: Ensure all environment variables are set
3. **Test Authentication**: Always start with login to get valid token
4. **Check Database**: Verify data exists in database
5. **Validate Requests**: Ensure request format matches API documentation

## 📈 Performance Testing

### Load Testing Scenarios
1. **Concurrent Users**: Test with multiple simultaneous requests
2. **Large Datasets**: Test pagination with large result sets
3. **Search Performance**: Test search with various query combinations
4. **File Upload**: Test image upload performance

### Monitoring Points
- Response times for each endpoint
- Database query performance
- Memory usage during operations
- Error rates under load

## 🔒 Security Testing

### Authentication Testing
1. **Token Validation**: Test with invalid/expired tokens
2. **Role-based Access**: Verify admin vs user permissions
3. **Session Management**: Test token refresh and logout

### Input Validation
1. **SQL Injection**: Test with malicious input
2. **XSS Prevention**: Test with script tags
3. **Data Sanitization**: Verify input cleaning

### Rate Limiting
1. **Request Limits**: Test rate limiting thresholds
2. **IP Blocking**: Test excessive request handling
3. **Resource Protection**: Verify endpoint protection

## 📝 Test Data

### Sample Test Data
The seed script creates the following test data:

**Users:**
- Admin: `admin@amazonclone.com` / `admin123`
- Users: `john@example.com`, `jane@example.com`, `bob@example.com` / `user123`

**Products:**
- iPhone 15 Pro ($999.99)
- MacBook Pro 14" ($1999.99)
- Sony WH-1000XM5 ($399.99)
- Nike Air Max 270 ($150.00)
- The Great Gatsby ($12.99)
- KitchenAid Stand Mixer ($299.99)

**Categories:**
- Electronics (with subcategories)
- Clothing
- Books
- Home & Garden
- Sports
- Toys

## 🎯 Success Criteria

### Functional Testing
- ✅ All endpoints return expected status codes
- ✅ Authentication works correctly
- ✅ CRUD operations function properly
- ✅ Data validation works as expected
- ✅ Error handling is appropriate

### Performance Testing
- ✅ Response times under 2 seconds
- ✅ Handles concurrent requests
- ✅ Pagination works efficiently
- ✅ Search performance is acceptable

### Security Testing
- ✅ Authentication is secure
- ✅ Authorization works correctly
- ✅ Input validation prevents attacks
- ✅ Rate limiting functions properly

## 📞 Support

If you encounter issues during testing:

1. **Check Server Status**: Ensure server is running and accessible
2. **Verify Database**: Check database connection and data
3. **Review Logs**: Check server console for error messages
4. **Test Environment**: Verify all environment variables are set
5. **API Documentation**: Refer to the README.md for detailed API docs

---

**Happy Testing! 🚀**
