# Amazon Clone - Full Stack E-Commerce Application

A complete e-commerce application built with React, Node.js, Express, and MySQL. This project includes all the essential features of a modern e-commerce platform with a beautiful, responsive UI.

## 🚀 Features

### Frontend Features
- **Modern React UI** with Redux for state management
- **Responsive Design** using Bootstrap 5
- **Product Catalog** with search, filtering, and pagination
- **Shopping Cart** and Wishlist functionality
- **User Authentication** (Login/Register)
- **Order Management** with order history
- **Product Reviews** and ratings
- **Admin Dashboard** for managing products, orders, and users
- **Payment Integration** with Stripe
- **Real-time Notifications** using React Toastify

### Backend Features
- **RESTful API** with Express.js
- **JWT Authentication** with role-based access control
- **MySQL Database** with proper relationships
- **File Upload** support for product images
- **Email Notifications** for order confirmations
- **Rate Limiting** and security middleware
- **Data Validation** with express-validator
- **Error Handling** with proper HTTP status codes

### Database Features
- **User Management** with roles (User/Admin)
- **Product Management** with categories and specifications
- **Order Processing** with order items and status tracking
- **Review System** with ratings and comments
- **Shopping Cart** and Wishlist persistence
- **Coupon System** for discounts

## 🛠️ Tech Stack

### Frontend
- **React 18** with Hooks and Functional Components
- **Redux Toolkit** for state management
- **React Router** for navigation
- **Bootstrap 5** for responsive UI
- **Axios** for API calls
- **React Query** for data fetching
- **React Toastify** for notifications
- **Stripe** for payment processing

### Backend
- **Node.js** with Express.js
- **MySQL** database with connection pooling
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Multer** for file uploads
- **Stripe** for payment processing
- **Nodemailer** for email notifications
- **Helmet** for security headers
- **CORS** for cross-origin requests

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Amazon-Clone
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Database Setup
1. Create a MySQL database named `amazon_clone`
2. Update the database configuration in `server/.env`:

```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=amazon_clone
```

### 4. Environment Variables
Create a `.env` file in the `server` directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=amazon_clone

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Stripe Configuration (for payments)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# Email Configuration (for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads/

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 5. Seed the Database
```bash
cd server
npm run seed
```

This will create:
- Admin user (admin@amazonclone.com / admin123)
- Test users with sample data
- Categories and products
- Sample orders and reviews

### 6. Start the Application

#### Development Mode (Both client and server)
```bash
# From the root directory
npm run dev
```

#### Or start separately:

**Start the server:**
```bash
cd server
npm run dev
```

**Start the client:**
```bash
cd client
npm start
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Products
- `GET /api/products` - Get all products (with filtering)
- `GET /api/products/featured` - Get featured products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/tree` - Get category tree
- `GET /api/categories/:id` - Get single category
- `POST /api/categories` - Create category (Admin)
- `PUT /api/categories/:id` - Update category (Admin)
- `DELETE /api/categories/:id` - Delete category (Admin)

### Cart & Wishlist
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove from cart
- `GET /api/wishlist` - Get user's wishlist
- `POST /api/wishlist` - Add to wishlist
- `DELETE /api/wishlist/:id` - Remove from wishlist

### Orders
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/status` - Update order status (Admin)

### Reviews
- `GET /api/reviews` - Get all reviews
- `GET /api/reviews/product/:productId` - Get product reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

### Payments
- `POST /api/payments/create-payment-intent` - Create Stripe payment intent
- `POST /api/payments/confirm-payment` - Confirm payment
- `POST /api/payments/webhook` - Stripe webhook handler

## 🎨 UI Components

### Layout Components
- **Header** - Navigation with search, cart, and user menu
- **Footer** - Links and company information
- **LoadingSpinner** - Reusable loading component

### Product Components
- **ProductCard** - Product display with add to cart/wishlist
- **ProductList** - Grid/list view of products
- **ProductDetail** - Detailed product view with reviews
- **ProductFilter** - Search and filter options

### User Components
- **LoginForm** - User authentication
- **RegisterForm** - User registration
- **ProfileForm** - User profile management
- **OrderHistory** - User's order history

### Admin Components
- **AdminDashboard** - Overview of system metrics
- **ProductManagement** - CRUD operations for products
- **OrderManagement** - Order processing and tracking
- **UserManagement** - User administration

## 🔐 Authentication & Authorization

### User Roles
- **User** - Can browse, purchase, and review products
- **Admin** - Full access to all features and admin panel

### Protected Routes
- User profile and orders
- Admin dashboard and management
- Cart and wishlist operations

### JWT Implementation
- Secure token-based authentication
- Automatic token refresh
- Role-based route protection

## 💳 Payment Integration

### Stripe Integration
- Secure payment processing
- Multiple payment methods
- Webhook handling for payment events
- Refund processing for admins

### Payment Flow
1. Create payment intent
2. Process payment on frontend
3. Confirm payment on backend
4. Update order status
5. Send confirmation email

## 📧 Email Notifications

### Email Templates
- Order confirmation
- Order status updates
- Password reset (future feature)
- Newsletter subscriptions (future feature)

### SMTP Configuration
- Gmail SMTP support
- Configurable email templates
- HTML email formatting

## 🚀 Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Configure production database
3. Set up SSL certificates
4. Configure domain and DNS

### Database Migration
```bash
# The database schema is automatically created on server start
# Use the seed script to populate with sample data
npm run seed
```

### Build for Production
```bash
# Build the client
cd client
npm run build

# The built files will be in client/build/
```

## 🧪 Testing

### Manual Testing
- User registration and login
- Product browsing and search
- Cart and wishlist operations
- Order placement and tracking
- Admin functionality

### API Testing
Use tools like Postman or curl to test API endpoints:

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Test product listing
curl http://localhost:5000/api/products
```

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes

## 🔧 Customization

### Styling
- Custom CSS variables in `client/src/index.css`
- Bootstrap theme customization
- Responsive breakpoints

### Features
- Add new product categories
- Customize payment methods
- Extend user profiles
- Add new admin features

## 📈 Performance Optimization

### Frontend
- Code splitting with React.lazy
- Image optimization
- Redux state management
- Memoization for expensive operations

### Backend
- Database connection pooling
- Query optimization
- Caching strategies
- Rate limiting

## 🛡️ Security Features

### Authentication
- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control
- Session management

### API Security
- Rate limiting
- CORS configuration
- Helmet security headers
- Input validation and sanitization

### Data Protection
- SQL injection prevention
- XSS protection
- CSRF protection
- Secure file uploads

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🎯 Future Enhancements

- [ ] Real-time chat support
- [ ] Advanced analytics dashboard
- [ ] Mobile app development
- [ ] AI-powered product recommendations
- [ ] Multi-language support
- [ ] Advanced search with filters
- [ ] Social media integration
- [ ] Advanced reporting features

---

**Happy Shopping! 🛒**