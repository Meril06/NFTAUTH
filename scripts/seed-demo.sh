#!/bin/bash

# Credify Demo Data Seeding Script
# Seeds the application with demo universities and certificates

echo "🌱 Seeding Credify with demo data..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[SEED]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if backend is running
print_status "Checking if backend is running..."
if curl -s http://localhost:3001/health > /dev/null; then
    print_success "Backend is running"
else
    print_error "Backend is not running. Please start it first with 'npm run start:backend'"
    exit 1
fi

# API base URL
API_URL="http://localhost:3001"

# Demo admin credentials
ADMIN_EMAIL="admin@credify.io"
ADMIN_PASSWORD="admin123"

print_status "Logging in as demo admin..."

# Login and get token
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/admin/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}")

# Extract token from response
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    print_error "Failed to login as admin. Response: $LOGIN_RESPONSE"
    exit 1
fi

print_success "Admin login successful"

# Seed universities
print_status "Seeding demo universities..."

# MIT
print_status "Adding MIT..."
MIT_RESPONSE=$(curl -s -X POST "$API_URL/university/register" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "domain": "mit.edu",
    "displayName": "Massachusetts Institute of Technology",
    "contactEmail": "admin@mit.edu",
    "description": "Leading research university in technology and science"
  }')

echo "MIT Response: $MIT_RESPONSE"

# Stanford
print_status "Adding Stanford University..."
STANFORD_RESPONSE=$(curl -s -X POST "$API_URL/university/register" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "domain": "stanford.edu",
    "displayName": "Stanford University", 
    "contactEmail": "admin@stanford.edu",
    "description": "Private research university in California"
  }')

echo "Stanford Response: $STANFORD_RESPONSE"

# Harvard
print_status "Adding Harvard University..."
HARVARD_RESPONSE=$(curl -s -X POST "$API_URL/university/register" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "domain": "harvard.edu",
    "displayName": "Harvard University",
    "contactEmail": "admin@harvard.edu", 
    "description": "Ivy League research university in Massachusetts"
  }')

echo "Harvard Response: $HARVARD_RESPONSE"

print_success "Demo universities added"

# Get list of universities to authorize them
print_status "Getting university list..."
UNIVERSITIES_RESPONSE=$(curl -s -X GET "$API_URL/universities" \
  -H "Authorization: Bearer $TOKEN")

echo "Universities: $UNIVERSITIES_RESPONSE"

# Note: In a real implementation, you would parse the JSON response
# and authorize each university. For demo purposes, we'll assume
# the universities are auto-authorized or manually authorized.

print_success "University seeding completed"

# Seed demo certificates
print_status "Seeding demo certificates..."

# Demo certificate 1 - Alice Johnson from MIT
print_status "Adding certificate for Alice Johnson (MIT)..."
CERT1_RESPONSE=$(curl -s -X POST "$API_URL/certs/mint" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "recipientAddress": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    "ipfsURI": "ipfs://QmDemo1234567890abcdef",
    "certificateHash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
    "studentEmailHash": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    "metadata": {
      "studentName": "Alice Johnson",
      "studentEmail": "alice.johnson@email.com",
      "degree": "Bachelor of Computer Science",
      "universityName": "MIT",
      "graduationDate": "2024-01-15",
      "studentId": "MIT2024001"
    }
  }')

echo "Certificate 1 Response: $CERT1_RESPONSE"

# Demo certificate 2 - Bob Smith from Stanford
print_status "Adding certificate for Bob Smith (Stanford)..."
CERT2_RESPONSE=$(curl -s -X POST "$API_URL/certs/mint" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "recipientAddress": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "ipfsURI": "ipfs://QmDemo0987654321fedcba", 
    "certificateHash": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    "studentEmailHash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
    "metadata": {
      "studentName": "Bob Smith",
      "studentEmail": "bob.smith@email.com", 
      "degree": "Master of Business Administration",
      "universityName": "Stanford University",
      "graduationDate": "2024-01-10",
      "studentId": "STAN2024002"
    }
  }')

echo "Certificate 2 Response: $CERT2_RESPONSE"

print_success "Demo certificates added"

# Test verification
print_status "Testing certificate verification..."

# Test hash verification
VERIFY_RESPONSE=$(curl -s -X GET "$API_URL/certs/search?hash=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef")
echo "Verification Response: $VERIFY_RESPONSE"

print_success "Certificate verification test completed"

# Summary
echo ""
echo "🎉 Demo data seeding completed!"
echo ""
echo "📋 Demo Data Summary:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "👤 Admin Account:"
echo "   Email: admin@credify.io"
echo "   Password: admin123"
echo ""
echo "🏛️ Universities:"
echo "   • MIT (mit.edu)"
echo "   • Stanford University (stanford.edu)" 
echo "   • Harvard University (harvard.edu)"
echo ""
echo "📜 Demo Certificates:"
echo "   • Alice Johnson - Bachelor of Computer Science (MIT)"
echo "     Hash: 0x1234567890abcdef..."
echo "   • Bob Smith - Master of Business Administration (Stanford)"
echo "     Hash: 0xabcdef1234567890..."
echo ""
echo "🔍 Test Verification:"
echo "   Try these hashes in the verification page:"
echo "   • 0x1234567890abcdef"
echo "   • demo-hash-123"
echo "   • test-certificate-hash"
echo ""
echo "🌐 Access Points:"
echo "   • Frontend: http://localhost:5173"
echo "   • Backend API: http://localhost:3001"
echo "   • API Health: http://localhost:3001/health"
echo ""
print_success "Ready to demo! 🚀"