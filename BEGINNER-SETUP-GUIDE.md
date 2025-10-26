# 🚀 ShopHub E-Commerce Setup Guide for Beginners

Welcome to ShopHub! This guide will help you set up and run your own e-commerce application, even if you're not a technical person.

## 📋 What You'll Need

1. **A computer** (Windows, Mac, or Linux)
2. **Internet connection**
3. **About 30 minutes** of your time
4. **Basic computer skills** (downloading files, copying text)

## 🎯 What You'll Get

After setup, you'll have:
- ✅ A fully functional e-commerce website
- ✅ 1000+ products from real APIs
- ✅ User registration and login
- ✅ Shopping cart and wishlist
- ✅ Payment processing with Stripe
- ✅ Admin dashboard
- ✅ Profile management with photo uploads

---

## 📥 Step 1: Download Required Software

### 1.1 Install Node.js
1. Go to [nodejs.org](https://nodejs.org/)
2. Download the **LTS version** (recommended)
3. Run the installer and follow the instructions
4. **Restart your computer** after installation

### 1.2 Install Git (Optional but Recommended)
1. Go to [git-scm.com](https://git-scm.com/)
2. Download Git for your operating system
3. Run the installer with default settings

### 1.3 Install a Code Editor
1. Go to [code.visualstudio.com](https://code.visualstudio.com/)
2. Download Visual Studio Code
3. Install it with default settings

---

## 🔧 Step 2: Set Up Your Project

### 2.1 Open Terminal/Command Prompt
- **Windows**: Press `Win + R`, type `cmd`, press Enter
- **Mac**: Press `Cmd + Space`, type `Terminal`, press Enter
- **Linux**: Press `Ctrl + Alt + T`

### 2.2 Navigate to Your Project Folder
```bash
cd /Users/shivrajsingh/Library/CloudStorage/OneDrive-AqueraInc/advanceJS/aws-services/Amazon-Clone
```

### 2.3 Install Dependencies
Run these commands one by one:

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

---

## ☁️ Step 3: Set Up Cloud Services

### 3.1 AWS Account Setup (For Database and File Storage)

1. **Create AWS Account**:
   - Go to [aws.amazon.com](https://aws.amazon.com/)
   - Click "Create an AWS Account"
   - Follow the registration process

2. **Get AWS Credentials**:
   - Go to AWS Console → IAM → Users
   - Create a new user with "Programmatic access"
   - Attach policy: "AmazonDynamoDBFullAccess" and "AmazonS3FullAccess"
   - Save the Access Key ID and Secret Access Key

3. **Create S3 Bucket**:
   - Go to S3 in AWS Console
   - Click "Create bucket"
   - Name it: `shophub-ecommerce-bucket`
   - Choose a region (remember this!)

### 3.2 Stripe Account Setup (For Payments)

1. **Create Stripe Account**:
   - Go to [stripe.com](https://stripe.com/)
   - Sign up for a free account
   - Complete the verification process

2. **Get API Keys**:
   - Go to Developers → API Keys
   - Copy your **Publishable key** and **Secret key**
   - Keep these safe!

### 3.3 Redis Setup (For Caching)

**Option A: Use Redis Cloud (Recommended)**
1. Go to [redis.com](https://redis.com/)
2. Sign up for free
3. Create a new database
4. Copy the connection details

**Option B: Install Redis Locally**
```bash
# On Mac with Homebrew
brew install redis
brew services start redis

# On Windows
# Download Redis from https://github.com/microsoftarchive/redis/releases
```

---

## ⚙️ Step 4: Configure Your Application

### 4.1 Create Environment File
1. In your project folder, go to `server` folder
2. Copy `env.example` and rename it to `.env`
3. Open `.env` file and fill in your details:

```env
# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
S3_BUCKET_NAME=shophub-ecommerce-bucket

# Redis Configuration
REDIS_HOST=your_redis_host
REDIS_PORT=your_redis_port
REDIS_USERNAME=your_redis_username
REDIS_PASSWORD=your_redis_password
REDIS_DB=0

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Client Configuration
CLIENT_URL=http://localhost:3000

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### 4.2 Update Client Configuration
1. Go to `client` folder
2. Open `src/config/api.js`
3. Make sure the base URL is correct:
```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
```

---

## 🗄️ Step 5: Set Up Database

### 5.1 Initialize Database Tables
```bash
cd server
node scripts/seed.js
```

This will:
- Create all necessary database tables
- Add 1000+ products from public APIs
- Create test users and categories
- Set up admin account

### 5.2 Verify Database Setup
You should see output like:
```
✅ Admin user created
✅ Test users created
✅ Categories created
🛍️ Starting comprehensive product seeding...
✅ Comprehensive product database seeded
🎉 Database seeding completed successfully!
```

---

## 🚀 Step 6: Start Your Application

### 6.1 Start the Server
Open a terminal and run:
```bash
cd server
npm start
```

You should see:
```
🚀 Server running on port 5000
✅ DynamoDB connected
✅ Redis connected
```

### 6.2 Start the Client
Open another terminal and run:
```bash
cd client
npm start
```

Your browser should automatically open to `http://localhost:3000`

---

## 🎉 Step 7: Test Your Application

### 7.1 Test User Registration
1. Go to `http://localhost:3000/register`
2. Create a new account
3. Verify you can log in

### 7.2 Test Admin Features
1. Log in with: `admin@shophub.com` / `admin123`
2. Go to Admin Dashboard
3. Check products, orders, users

### 7.3 Test Shopping Flow
1. Browse products
2. Add items to cart
3. Go to checkout
4. Test payment (use Stripe test card: `4242 4242 4242 4242`)

### 7.4 Test Profile Features
1. Upload a profile photo
2. Update profile information
3. Change password

---

## 🔧 Troubleshooting

### Common Issues and Solutions

**Issue**: "Cannot connect to database"
- **Solution**: Check your AWS credentials in `.env` file
- **Solution**: Make sure your AWS region is correct

**Issue**: "Payment not working"
- **Solution**: Verify your Stripe keys are correct
- **Solution**: Make sure you're using test keys (start with `sk_test_`)

**Issue**: "Images not loading"
- **Solution**: Check your S3 bucket permissions
- **Solution**: Verify bucket name in `.env` file

**Issue**: "Server won't start"
- **Solution**: Make sure port 5000 is not in use
- **Solution**: Check all dependencies are installed (`npm install`)

**Issue**: "Client won't start"
- **Solution**: Make sure port 3000 is not in use
- **Solution**: Try clearing cache: `npm start -- --reset-cache`

---

## 📞 Getting Help

### Test Accounts
- **Admin**: `admin@shophub.com` / `admin123`
- **User**: `john@example.com` / `user123`

### Support Resources
- Check the console for error messages
- Look at the browser developer tools (F12)
- Verify all environment variables are set correctly

### Contact
If you need help, check:
1. This setup guide
2. The console error messages
3. Make sure all steps were followed correctly

---

## 🎊 Congratulations!

You now have a fully functional e-commerce application! 

### What You Can Do:
- ✅ Browse 1000+ products
- ✅ User registration and authentication
- ✅ Shopping cart and wishlist
- ✅ Secure payments with Stripe
- ✅ Admin dashboard for management
- ✅ Profile management with photo uploads
- ✅ Order tracking and history

### Next Steps:
1. Customize the design and branding
2. Add your own products
3. Set up production environment
4. Configure email notifications
5. Add more payment methods

**Happy selling! 🛍️**
