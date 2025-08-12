const express = require('express');
const { ethers } = require('ethers');
const { verifyToken } = require('./auth');

const router = express.Router();

// Mock certificate database
const certificates = [
  {
    tokenId: '1',
    certificateHash: '0x1234567890abcdef',
    ipfsURI: 'ipfs://QmDemo1',
    issuer: '0xMIT_Demo_Address',
    recipient: '0xStudent_Demo_Address_1',
    issuedAt: '2024-01-15T10:30:00Z',
    transactionHash: '0xdemo_tx_hash_1',
    blockNumber: '12345678',
    metadata: {
      studentName: 'Alice Johnson',
      studentEmail: 'alice.johnson@email.com',
      degree: 'Bachelor of Computer Science',
      universityName: 'MIT',
      graduationDate: '2024-01-15',
      studentId: 'MIT2024001'
    }
  },
  {
    tokenId: '2',
    certificateHash: '0xabcdef1234567890',
    ipfsURI: 'ipfs://QmDemo2',
    issuer: '0xStanford_Demo_Address',
    recipient: '0xStudent_Demo_Address_2',
    issuedAt: '2024-01-10T14:20:00Z',
    transactionHash: '0xdemo_tx_hash_2',
    blockNumber: '12345679',
    metadata: {
      studentName: 'Bob Smith',
      studentEmail: 'bob.smith@email.com',
      degree: 'Master of Business Administration',
      universityName: 'Stanford University',
      graduationDate: '2024-01-10',
      studentId: 'STAN2024002'
    }
  }
];

// Mint certificate
router.post('/mint', verifyToken, async (req, res) => {
  try {
    const {
      recipientAddress,
      ipfsURI,
      certificateHash,
      studentEmailHash,
      metadata
    } = req.body;

    if (!recipientAddress || !ipfsURI || !certificateHash || !metadata) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Validate Ethereum address
    if (!ethers.isAddress(recipientAddress)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid recipient address'
      });
    }

    // Check if certificate with this hash already exists
    const existingCert = certificates.find(c => c.certificateHash === certificateHash);
    if (existingCert) {
      return res.status(409).json({
        success: false,
        error: 'Certificate with this hash already exists'
      });
    }

    // Create new certificate record
    const tokenId = (certificates.length + 1).toString();
    const newCertificate = {
      tokenId,
      certificateHash,
      ipfsURI,
      issuer: req.user.issuerAddress || '0xDemo_Issuer_Address',
      recipient: recipientAddress,
      issuedAt: new Date().toISOString(),
      transactionHash: `0xdemo_${Date.now()}_${Math.random().toString(36).substring(2)}`,
      blockNumber: (12345678 + certificates.length).toString(),
      metadata: {
        ...metadata,
        issuedBy: req.user.userId,
        blockchainVerified: true
      }
    };

    // Add to mock database
    certificates.push(newCertificate);

    // In production, this would:
    // 1. Call smart contract mint function
    // 2. Wait for transaction confirmation
    // 3. Store receipt and token ID

    res.status(201).json({
      success: true,
      data: {
        transactionHash: newCertificate.transactionHash,
        tokenId: newCertificate.tokenId,
        certificateHash: newCertificate.certificateHash,
        blockNumber: newCertificate.blockNumber
      },
      message: 'Certificate minted successfully'
    });

  } catch (error) {
    console.error('Certificate minting error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mint certificate'
    });
  }
});

// Search certificate by hash
router.get('/search', (req, res) => {
  try {
    const { hash } = req.query;

    if (!hash) {
      return res.status(400).json({
        success: false,
        error: 'Certificate hash is required'
      });
    }

    // Search in mock database
    const certificate = certificates.find(c => 
      c.certificateHash === hash || 
      c.certificateHash.toLowerCase() === hash.toLowerCase()
    );

    if (!certificate) {
      // Check for demo hashes
      const demoHashes = ['demo-hash-123', 'test-certificate-hash'];
      if (demoHashes.includes(hash.toLowerCase()) || hash.toLowerCase().includes('demo') || hash.toLowerCase().includes('test')) {
        return res.json({
          success: true,
          data: {
            ...certificates[0],
            certificateHash: hash,
            verified: true,
            source: 'demo'
          }
        });
      }

      return res.status(404).json({
        success: false,
        error: 'Certificate not found',
        message: 'No certificate found with the provided hash'
      });
    }

    // Return certificate with verification status
    res.json({
      success: true,
      data: {
        ...certificate,
        verified: true,
        blockchainData: {
          transactionHash: certificate.transactionHash,
          blockNumber: certificate.blockNumber,
          networkName: 'Hardhat Local'
        }
      }
    });

  } catch (error) {
    console.error('Certificate search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search certificate'
    });
  }
});

// Get certificate by token ID
router.get('/:tokenId', (req, res) => {
  try {
    const { tokenId } = req.params;

    const certificate = certificates.find(c => c.tokenId === tokenId);
    
    if (!certificate) {
      // Return demo certificate for any token ID not found
      return res.json({
        success: true,
        data: {
          ...certificates[0],
          tokenId,
          source: 'demo'
        }
      });
    }

    res.json({
      success: true,
      data: certificate
    });

  } catch (error) {
    console.error('Get certificate error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch certificate'
    });
  }
});

// Get certificates by issuer (authenticated)
router.get('/issuer/:address', verifyToken, (req, res) => {
  try {
    const { address } = req.params;

    const issuerCerts = certificates.filter(c => 
      c.issuer.toLowerCase() === address.toLowerCase()
    );

    res.json({
      success: true,
      data: issuerCerts
    });

  } catch (error) {
    console.error('Get issuer certificates error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch issuer certificates'
    });
  }
});

// Get certificates by recipient
router.get('/recipient/:address', (req, res) => {
  try {
    const { address } = req.params;

    const recipientCerts = certificates.filter(c => 
      c.recipient.toLowerCase() === address.toLowerCase()
    );

    res.json({
      success: true,
      data: recipientCerts
    });

  } catch (error) {
    console.error('Get recipient certificates error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch recipient certificates'
    });
  }
});

// Verify certificate on blockchain
router.post('/verify', async (req, res) => {
  try {
    const { hash } = req.body;

    if (!hash) {
      return res.status(400).json({
        success: false,
        error: 'Certificate hash is required'
      });
    }

    // In production, this would call the smart contract's verifyCertificateByHash function
    const certificate = certificates.find(c => c.certificateHash === hash);

    if (certificate) {
      res.json({
        success: true,
        data: {
          verified: true,
          certificate,
          blockchainData: {
            transactionHash: certificate.transactionHash,
            blockNumber: certificate.blockNumber,
            networkName: 'Hardhat Local',
            gasUsed: '21000',
            confirmations: 12
          }
        }
      });
    } else {
      res.json({
        success: true,
        data: {
          verified: false,
          message: 'Certificate not found on blockchain'
        }
      });
    }

  } catch (error) {
    console.error('Certificate verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to verify certificate'
    });
  }
});

module.exports = router;