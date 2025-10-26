#!/bin/bash

# Amazon Clone - DynamoDB + Redis Setup Script
# This script sets up the Amazon Clone application with DynamoDB and Redis

echo "🚀 Setting up Amazon Clone with DynamoDB + Redis"
echo "================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

print_status "Node.js $(node -v) is installed"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

print_status "npm $(npm -v) is installed"

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    print_warning "AWS CLI is not installed. You'll need to configure AWS credentials manually."
    print_info "Install AWS CLI: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html"
else
    print_status "AWS CLI is installed"
fi

# Check if Redis is installed
if ! command -v redis-server &> /dev/null; then
    print_warning "Redis is not installed. Installing Redis..."
    
    # Detect OS and install Redis
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        if command -v brew &> /dev/null; then
            brew install redis
        else
            print_error "Homebrew is not installed. Please install Redis manually."
            exit 1
        fi
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        if command -v apt-get &> /dev/null; then
            sudo apt-get update
            sudo apt-get install redis-server
        elif command -v yum &> /dev/null; then
            sudo yum install redis
        else
            print_error "Package manager not found. Please install Redis manually."
            exit 1
        fi
    else
        print_error "Unsupported OS. Please install Redis manually."
        exit 1
    fi
else
    print_status "Redis is installed"
fi

# Start Redis server
print_info "Starting Redis server..."
if command -v redis-server &> /dev/null; then
    # Start Redis in background
    redis-server --daemonize yes
    print_status "Redis server started"
else
    print_warning "Could not start Redis server. Please start it manually."
fi

# Install server dependencies
print_info "Installing server dependencies..."
cd server

if [ ! -f "package.json" ]; then
    print_error "package.json not found in server directory"
    exit 1
fi

# Install dependencies
npm install

if [ $? -eq 0 ]; then
    print_status "Server dependencies installed successfully"
else
    print_error "Failed to install server dependencies"
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    print_info "Creating .env file from template..."
    cp env.example .env
    print_status ".env file created"
    print_warning "Please update .env file with your AWS and Redis credentials"
else
    print_status ".env file already exists"
fi

# Install client dependencies
print_info "Installing client dependencies..."
cd ../client

if [ ! -f "package.json" ]; then
    print_error "package.json not found in client directory"
    exit 1
fi

npm install

if [ $? -eq 0 ]; then
    print_status "Client dependencies installed successfully"
else
    print_error "Failed to install client dependencies"
    exit 1
fi

cd ..

# Create uploads directory
print_info "Creating uploads directory..."
mkdir -p server/uploads/products
mkdir -p server/uploads/categories
mkdir -p server/uploads/avatars
mkdir -p server/uploads/temp
print_status "Uploads directory created"

# Set up AWS credentials (if AWS CLI is available)
if command -v aws &> /dev/null; then
    print_info "Checking AWS credentials..."
    if aws sts get-caller-identity &> /dev/null; then
        print_status "AWS credentials are configured"
    else
        print_warning "AWS credentials not configured. Please run 'aws configure'"
    fi
fi

# Create DynamoDB tables
print_info "Initializing DynamoDB tables..."
cd server
node -e "
const { initializeTables } = require('./config/dynamodb');
initializeTables().then(() => {
    console.log('✅ DynamoDB tables initialized');
    process.exit(0);
}).catch(err => {
    console.error('❌ Error initializing DynamoDB tables:', err.message);
    process.exit(1);
});
"

if [ $? -eq 0 ]; then
    print_status "DynamoDB tables initialized successfully"
else
    print_error "Failed to initialize DynamoDB tables"
    print_info "Make sure your AWS credentials are configured correctly"
fi

# Seed database
print_info "Seeding database with sample data..."
npm run seed

if [ $? -eq 0 ]; then
    print_status "Database seeded successfully"
else
    print_warning "Failed to seed database. You can run 'npm run seed' manually later."
fi

cd ..

# Create startup scripts
print_info "Creating startup scripts..."

# Server startup script
cat > start-server.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Amazon Clone Server..."
cd server
npm run dev
EOF

chmod +x start-server.sh

# Client startup script
cat > start-client.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Amazon Clone Client..."
cd client
npm start
EOF

chmod +x start-client.sh

# Full startup script
cat > start-all.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Amazon Clone Full Stack..."

# Start Redis
redis-server --daemonize yes
echo "✅ Redis started"

# Start server in background
cd server
npm run dev &
SERVER_PID=$!
echo "✅ Server started (PID: $SERVER_PID)"

# Wait a moment for server to start
sleep 3

# Start client
cd ../client
npm start &
CLIENT_PID=$!
echo "✅ Client started (PID: $CLIENT_PID)"

echo ""
echo "🎉 Amazon Clone is running!"
echo "📱 Client: http://localhost:3000"
echo "🔧 Server: http://localhost:5000"
echo "📊 Health: http://localhost:5000/api/health"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for user to stop
wait
EOF

chmod +x start-all.sh

print_status "Startup scripts created"

# Create Docker setup for production
print_info "Creating Docker configuration..."

cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - REDIS_HOST=redis
      - AWS_REGION=${AWS_REGION}
      - AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
      - AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
    depends_on:
      - redis
    volumes:
      - ./uploads:/app/uploads

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  client:
    build: ./client
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:5000
    depends_on:
      - app

volumes:
  redis_data:
EOF

cat > Dockerfile << 'EOF'
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Create uploads directory
RUN mkdir -p uploads/products uploads/categories uploads/avatars uploads/temp

EXPOSE 5000

CMD ["npm", "start"]
EOF

print_status "Docker configuration created"

# Create production deployment script
cat > deploy.sh << 'EOF'
#!/bin/bash
echo "🚀 Deploying Amazon Clone to Production"

# Build Docker images
docker-compose build

# Start services
docker-compose up -d

echo "✅ Amazon Clone deployed successfully!"
echo "📱 Client: http://localhost:3000"
echo "🔧 Server: http://localhost:5000"
EOF

chmod +x deploy.sh

print_status "Deployment script created"

# Final instructions
echo ""
echo "🎉 Amazon Clone Setup Complete!"
echo "================================"
echo ""
echo "📋 Next Steps:"
echo "1. Update server/.env with your AWS and Redis credentials"
echo "2. Configure AWS DynamoDB tables (they will be created automatically)"
echo "3. Start the application:"
echo "   - Quick start: ./start-all.sh"
echo "   - Server only: ./start-server.sh"
echo "   - Client only: ./start-client.sh"
echo ""
echo "🔧 Configuration:"
echo "- Server: http://localhost:5000"
echo "- Client: http://localhost:3000"
echo "- Redis: localhost:6379"
echo "- DynamoDB: AWS Console"
echo ""
echo "📚 Documentation:"
echo "- API Testing: Use the provided Postman collection"
echo "- Load Testing: node load-test.js"
echo "- System Architecture: SYSTEM-ARCHITECTURE.md"
echo ""
echo "🚀 Production Deployment:"
echo "- Docker: ./deploy.sh"
echo "- Manual: Follow SYSTEM-ARCHITECTURE.md"
echo ""
print_status "Setup completed successfully!"
