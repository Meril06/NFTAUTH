const express = require('express');
const multer = require('multer');
const { verifyToken } = require('./auth');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images and PDFs
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images and PDFs are allowed.'));
    }
  }
});

// Upload file to IPFS (mock implementation)
router.post('/upload', verifyToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file provided'
      });
    }

    // Mock IPFS upload
    // In production, this would upload to a real IPFS provider:
    // - Infura IPFS: https://docs.infura.io/infura/networks/ipfs
    // - Pinata: https://docs.pinata.cloud/
    // - web3.storage: https://web3.storage/
    
    const mockIPFSHash = `QmDemo${Date.now()}${Math.random().toString(36).substring(2)}`;
    const ipfsURI = `ipfs://${mockIPFSHash}`;

    // TODO: Replace with real IPFS upload
    // Example with Pinata:
    /*
    const FormData = require('form-data');
    const pinataSDK = require('@pinata/sdk');
    const pinata = pinataSDK(process.env.PINATA_API_KEY, process.env.PINATA_SECRET_KEY);
    
    const options = {
      pinataMetadata: {
        name: req.file.originalname,
        keyvalues: {
          uploadedBy: req.user.userId,
          uploadedAt: new Date().toISOString()
        }
      }
    };
    
    const result = await pinata.pinFileToIPFS(req.file.buffer, options);
    const ipfsHash = result.IpfsHash;
    const ipfsURI = `ipfs://${ipfsHash}`;
    */

    res.json({
      success: true,
      data: {
        ipfsHash: mockIPFSHash,
        ipfsURI,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        gatewayUrl: `https://gateway.pinata.cloud/ipfs/${mockIPFSHash}` // Mock gateway URL
      },
      message: 'File uploaded to IPFS successfully'
    });

  } catch (error) {
    console.error('IPFS upload error:', error);
    
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File size exceeds 10MB limit'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to upload file to IPFS'
    });
  }
});

// Get file from IPFS (mock implementation)
router.get('/file/:hash', async (req, res) => {
  try {
    const { hash } = req.params;

    if (!hash || !hash.startsWith('Qm')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid IPFS hash'
      });
    }

    // Mock IPFS retrieval
    // In production, this would fetch from IPFS gateway
    const gatewayUrl = `https://gateway.pinata.cloud/ipfs/${hash}`;

    res.json({
      success: true,
      data: {
        ipfsHash: hash,
        ipfsURI: `ipfs://${hash}`,
        gatewayUrl,
        // In production, you might proxy the actual file content
        message: 'File available at gateway URL'
      }
    });

  } catch (error) {
    console.error('IPFS retrieval error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve file from IPFS'
    });
  }
});

// Pin file to IPFS (ensure persistence)
router.post('/pin/:hash', verifyToken, async (req, res) => {
  try {
    const { hash } = req.params;

    if (!hash || !hash.startsWith('Qm')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid IPFS hash'
      });
    }

    // Mock pinning operation
    // In production, this would ensure the file is pinned by your IPFS node
    // or pinning service to prevent garbage collection

    res.json({
      success: true,
      data: {
        ipfsHash: hash,
        pinned: true,
        pinnedAt: new Date().toISOString()
      },
      message: 'File pinned successfully'
    });

  } catch (error) {
    console.error('IPFS pinning error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to pin file'
    });
  }
});

// Get IPFS node status
router.get('/status', (req, res) => {
  // Mock IPFS status
  res.json({
    success: true,
    data: {
      connected: true,
      mode: 'mock',
      provider: 'Demo IPFS Service',
      peers: 42,
      version: '0.20.0',
      uptime: '99.9%',
      notes: [
        'This is a mock IPFS implementation for demo purposes',
        'In production, connect to Infura, Pinata, or web3.storage',
        'Files are not actually stored on IPFS in demo mode'
      ]
    }
  });
});

module.exports = router;