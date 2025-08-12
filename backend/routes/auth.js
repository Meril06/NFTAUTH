const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDB } = require('../services/database');

const router = express.Router();

// Demo admin credentials
const DEMO_ADMIN = {
  id: 'admin-1',
  email: 'admin@credify.io',
  password: '$2b$10$rQZ1KZ3tZ3tZ3tZ3tZ3tZuJ7X7X7X7X7X7X7X7X7X7X7X7X7X7X7X7', // admin123
  name: 'Demo Administrator',
  role: 'admin',
  createdAt: new Date().toISOString()
};

// Register admin
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: 'Email, password, and name are required'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format'
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create admin user (in demo mode, just return success)
    const admin = {
      id: `admin-${Date.now()}`,
      email,
      name,
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date().toISOString()
    };

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: admin.id, 
        email: admin.email, 
        role: admin.role 
      },
      process.env.JWT_SECRET || 'demo-secret',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      success: true,
      data: {
        token,
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role
        }
      },
      message: 'Admin account created successfully'
    });

  } catch (error) {
    console.error('Admin registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create admin account'
    });
  }
});

// Login admin
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    // Demo login - check against demo admin
    if (email === DEMO_ADMIN.email) {
      const isValidPassword = password === 'admin123'; // Demo password

      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: DEMO_ADMIN.id, 
          email: DEMO_ADMIN.email, 
          role: DEMO_ADMIN.role 
        },
        process.env.JWT_SECRET || 'demo-secret',
        { expiresIn: '24h' }
      );

      return res.json({
        success: true,
        data: {
          token,
          admin: {
            id: DEMO_ADMIN.id,
            email: DEMO_ADMIN.email,
            name: DEMO_ADMIN.name,
            role: DEMO_ADMIN.role
          }
        },
        message: 'Login successful'
      });
    }

    // For non-demo accounts, return error
    res.status(401).json({
      success: false,
      error: 'Invalid credentials'
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed'
    });
  }
});

// Verify token (middleware)
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Access token required'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'demo-secret');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }
};

// Get current user
router.get('/me', verifyToken, (req, res) => {
  res.json({
    success: true,
    data: {
      user: {
        id: req.user.userId,
        email: req.user.email,
        role: req.user.role
      }
    }
  });
});

module.exports = router;
module.exports.verifyToken = verifyToken;