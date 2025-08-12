const express = require('express');
const { ethers } = require('ethers');
const { verifyToken } = require('./auth');

const router = express.Router();

// Mock university database
const universities = [
  {
    id: 'mit-1',
    domain: 'mit.edu',
    displayName: 'Massachusetts Institute of Technology',
    contactEmail: 'admin@mit.edu',
    description: 'Leading research university in technology and science',
    issuerAddress: '0xMIT_Demo_Address',
    isAuthorized: true,
    createdAt: '2024-01-01T00:00:00Z',
    apiKey: 'mit-api-key-demo'
  },
  {
    id: 'stanford-1',
    domain: 'stanford.edu',
    displayName: 'Stanford University',
    contactEmail: 'admin@stanford.edu',
    description: 'Private research university in California',
    issuerAddress: '0xStanford_Demo_Address',
    isAuthorized: true,
    createdAt: '2024-01-01T00:00:00Z',
    apiKey: 'stanford-api-key-demo'
  }
];

// Register university
router.post('/register', verifyToken, async (req, res) => {
  try {
    const { domain, displayName, contactEmail, description } = req.body;

    if (!domain || !displayName || !contactEmail) {
      return res.status(400).json({
        success: false,
        error: 'Domain, display name, and contact email are required'
      });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format'
      });
    }

    // Check if university already exists
    const existingUni = universities.find(u => u.domain === domain);
    if (existingUni) {
      return res.status(409).json({
        success: false,
        error: 'University with this domain already exists'
      });
    }

    // Create new university
    const newUniversity = {
      id: `uni-${Date.now()}`,
      domain,
      displayName,
      contactEmail,
      description: description || '',
      issuerAddress: null, // Will be set when wallet is created
      isAuthorized: false, // Admin needs to authorize
      createdAt: new Date().toISOString(),
      apiKey: `api-${Math.random().toString(36).substring(2)}-${Date.now()}`
    };

    universities.push(newUniversity);

    res.status(201).json({
      success: true,
      data: newUniversity,
      message: 'University registered successfully. Awaiting authorization.'
    });

  } catch (error) {
    console.error('University registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to register university'
    });
  }
});

// Get all universities
router.get('/', (req, res) => {
  try {
    // Return public university information
    const publicUniversities = universities.map(uni => ({
      id: uni.id,
      domain: uni.domain,
      displayName: uni.displayName,
      description: uni.description,
      isAuthorized: uni.isAuthorized,
      createdAt: uni.createdAt
    }));

    res.json({
      success: true,
      data: publicUniversities
    });

  } catch (error) {
    console.error('Get universities error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch universities'
    });
  }
});

// Create domain wallet for university
router.post('/:id/create-wallet', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Find university
    const university = universities.find(u => u.id === id);
    if (!university) {
      return res.status(404).json({
        success: false,
        error: 'University not found'
      });
    }

    if (!university.isAuthorized) {
      return res.status(403).json({
        success: false,
        error: 'University is not authorized'
      });
    }

    // Generate a deterministic wallet address based on domain
    // In production, this would be done securely with proper key management
    const wallet = ethers.Wallet.createRandom();
    
    // Update university with wallet address
    university.issuerAddress = wallet.address;

    res.json({
      success: true,
      data: {
        address: wallet.address,
        // WARNING: Never expose private keys in production!
        // This is for demo purposes only
        privateKey: wallet.privateKey
      },
      message: 'Domain wallet created successfully'
    });

  } catch (error) {
    console.error('Wallet creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create domain wallet'
    });
  }
});

// Authorize university (admin only)
router.put('/:id/authorize', verifyToken, (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required'
      });
    }

    const { id } = req.params;
    const { authorized } = req.body;

    const university = universities.find(u => u.id === id);
    if (!university) {
      return res.status(404).json({
        success: false,
        error: 'University not found'
      });
    }

    university.isAuthorized = authorized;
    university.authorizedAt = new Date().toISOString();
    university.authorizedBy = req.user.userId;

    res.json({
      success: true,
      data: university,
      message: `University ${authorized ? 'authorized' : 'deauthorized'} successfully`
    });

  } catch (error) {
    console.error('University authorization error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update university authorization'
    });
  }
});

// Get university details (authenticated)
router.get('/:id', verifyToken, (req, res) => {
  try {
    const { id } = req.params;

    const university = universities.find(u => u.id === id);
    if (!university) {
      return res.status(404).json({
        success: false,
        error: 'University not found'
      });
    }

    // Return full details for authenticated users
    res.json({
      success: true,
      data: university
    });

  } catch (error) {
    console.error('Get university error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch university details'
    });
  }
});

module.exports = router;