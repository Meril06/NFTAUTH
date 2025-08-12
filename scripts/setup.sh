#!/bin/bash

# Credify Setup Script
# This script sets up the complete development environment

echo "🚀 Setting up Credify development environment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ and try again."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

print_success "Node.js $(node -v) detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm and try again."
    exit 1
fi

print_success "npm $(npm -v) detected"

# Install dependencies
print_status "Installing dependencies..."

# Root dependencies
print_status "Installing root dependencies..."
npm install

# Frontend dependencies
print_status "Installing frontend dependencies..."
cd frontend && npm install
cd ..

# Backend dependencies
print_status "Installing backend dependencies..."
cd backend && npm install
cd ..

# Contract dependencies
print_status "Installing contract dependencies..."
cd contracts && npm install
cd ..

print_success "All dependencies installed"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_status "Creating .env file..."
    cp .env.example .env
    print_success ".env file created"
else
    print_warning ".env file already exists"
fi

# Create backend .env if it doesn't exist
if [ ! -f backend/.env ]; then
    print_status "Creating backend .env file..."
    cp .env.example backend/.env
    print_success "Backend .env file created"
else
    print_warning "Backend .env file already exists"
fi

# Create frontend .env if it doesn't exist
if [ ! -f frontend/.env ]; then
    print_status "Creating frontend .env file..."
    cp .env.example frontend/.env
    print_success "Frontend .env file created"
else
    print_warning "Frontend .env file already exists"
fi

# Create contracts .env if it doesn't exist
if [ ! -f contracts/.env ]; then
    print_status "Creating contracts .env file..."
    cp .env.example contracts/.env
    print_success "Contracts .env file created"
else
    print_warning "Contracts .env file already exists"
fi

# Compile smart contracts
print_status "Compiling smart contracts..."
cd contracts
npm run compile
if [ $? -eq 0 ]; then
    print_success "Smart contracts compiled successfully"
else
    print_error "Failed to compile smart contracts"
    exit 1
fi
cd ..

# Start Hardhat node in background
print_status "Starting Hardhat local blockchain..."
cd contracts
npx hardhat node > ../hardhat.log 2>&1 &
HARDHAT_PID=$!
cd ..

# Wait for Hardhat node to start
print_status "Waiting for Hardhat node to start..."
sleep 5

# Check if Hardhat node is running
if ps -p $HARDHAT_PID > /dev/null; then
    print_success "Hardhat node started (PID: $HARDHAT_PID)"
else
    print_error "Failed to start Hardhat node"
    exit 1
fi

# Deploy contracts
print_status "Deploying smart contracts..."
cd contracts
npm run deploy:localhost
if [ $? -eq 0 ]; then
    print_success "Smart contracts deployed successfully"
else
    print_error "Failed to deploy smart contracts"
    kill $HARDHAT_PID
    exit 1
fi
cd ..

# Run contract tests
print_status "Running smart contract tests..."
cd contracts
npm test
if [ $? -eq 0 ]; then
    print_success "All contract tests passed"
else
    print_warning "Some contract tests failed"
fi
cd ..

# Seed demo data
print_status "Seeding demo data..."
./scripts/seed-demo.sh
if [ $? -eq 0 ]; then
    print_success "Demo data seeded successfully"
else
    print_warning "Failed to seed demo data"
fi

# Stop Hardhat node
print_status "Stopping Hardhat node..."
kill $HARDHAT_PID
print_success "Hardhat node stopped"

# Final instructions
echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Start the development environment:"
echo "   npm run dev"
echo ""
echo "2. Open your browser and navigate to:"
echo "   Frontend: http://localhost:5173"
echo "   Backend API: http://localhost:3001"
echo ""
echo "3. Connect MetaMask to the local Hardhat network:"
echo "   Network Name: Hardhat Local"
echo "   RPC URL: http://127.0.0.1:8545"
echo "   Chain ID: 31337"
echo "   Currency Symbol: ETH"
echo ""
echo "4. Import a test account to MetaMask:"
echo "   Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
echo "   (This account has 10,000 ETH for testing)"
echo ""
echo "5. Try the demo:"
echo "   - Login as admin: admin@credify.io / admin123"
echo "   - Mint a certificate"
echo "   - Verify with hash: 0x1234567890abcdef or demo-hash-123"
echo ""
echo "📚 Documentation:"
echo "   - README.md for detailed instructions"
echo "   - Check the /docs folder for API documentation"
echo ""
echo "🐛 Troubleshooting:"
echo "   - Check hardhat.log for blockchain logs"
echo "   - Ensure all ports (3001, 5173, 8545) are available"
echo "   - Run 'npm run clean' if you encounter issues"
echo ""
print_success "Happy coding! 🚀"