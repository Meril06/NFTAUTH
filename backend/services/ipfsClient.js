// Mock IPFS client for demo purposes
// In production, replace with real IPFS client (Infura, Pinata, web3.storage)

class MockIPFSClient {
  constructor() {
    this.files = new Map();
    this.pins = new Set();
  }

  // Upload file to IPFS
  async add(fileBuffer, options = {}) {
    try {
      // Generate mock IPFS hash
      const hash = `QmDemo${Date.now()}${Math.random().toString(36).substring(2)}`;
      
      // Store file info
      this.files.set(hash, {
        hash,
        size: fileBuffer.length,
        data: fileBuffer,
        name: options.name || 'untitled',
        uploadedAt: new Date().toISOString(),
        pinned: false
      });

      return {
        hash,
        size: fileBuffer.length,
        path: hash
      };

    } catch (error) {
      console.error('Mock IPFS add error:', error);
      throw new Error('Failed to add file to IPFS');
    }
  }

  // Get file from IPFS
  async get(hash) {
    try {
      const file = this.files.get(hash);
      if (!file) {
        throw new Error('File not found');
      }

      return {
        hash: file.hash,
        data: file.data,
        size: file.size,
        name: file.name
      };

    } catch (error) {
      console.error('Mock IPFS get error:', error);
      throw new Error('Failed to get file from IPFS');
    }
  }

  // Pin file to ensure persistence
  async pin(hash) {
    try {
      const file = this.files.get(hash);
      if (!file) {
        throw new Error('File not found');
      }

      file.pinned = true;
      file.pinnedAt = new Date().toISOString();
      this.pins.add(hash);

      return {
        hash,
        pinned: true,
        pinnedAt: file.pinnedAt
      };

    } catch (error) {
      console.error('Mock IPFS pin error:', error);
      throw new Error('Failed to pin file');
    }
  }

  // Unpin file
  async unpin(hash) {
    try {
      const file = this.files.get(hash);
      if (file) {
        file.pinned = false;
        file.pinnedAt = null;
      }
      
      this.pins.delete(hash);

      return {
        hash,
        pinned: false
      };

    } catch (error) {
      console.error('Mock IPFS unpin error:', error);
      throw new Error('Failed to unpin file');
    }
  }

  // List pinned files
  async listPins() {
    try {
      const pinnedFiles = [];
      
      for (const hash of this.pins) {
        const file = this.files.get(hash);
        if (file) {
          pinnedFiles.push({
            hash: file.hash,
            size: file.size,
            name: file.name,
            pinnedAt: file.pinnedAt
          });
        }
      }

      return pinnedFiles;

    } catch (error) {
      console.error('Mock IPFS list pins error:', error);
      throw new Error('Failed to list pinned files');
    }
  }

  // Get IPFS node status
  async getStatus() {
    return {
      connected: true,
      mode: 'mock',
      provider: 'Demo IPFS Service',
      peers: Math.floor(Math.random() * 100) + 10,
      version: '0.20.0',
      uptime: '99.9%',
      totalFiles: this.files.size,
      totalPins: this.pins.size,
      notes: [
        'This is a mock IPFS implementation for demo purposes',
        'Files are stored in memory and will be lost on restart',
        'In production, use Infura IPFS, Pinata, or web3.storage'
      ]
    };
  }

  // Generate gateway URL
  getGatewayUrl(hash, gateway = 'https://gateway.pinata.cloud') {
    return `${gateway}/ipfs/${hash}`;
  }

  // Clear all files (for testing)
  clear() {
    this.files.clear();
    this.pins.clear();
  }
}

// Production IPFS client examples:

// Example with Infura IPFS
/*
const { create } = require('ipfs-http-client');

const infuraClient = create({
  host: 'ipfs.infura.io',
  port: 5001,
  protocol: 'https',
  headers: {
    authorization: `Basic ${Buffer.from(
      `${process.env.INFURA_IPFS_PROJECT_ID}:${process.env.INFURA_IPFS_PROJECT_SECRET}`
    ).toString('base64')}`
  }
});
*/

// Example with Pinata
/*
const pinataSDK = require('@pinata/sdk');
const pinata = pinataSDK(process.env.PINATA_API_KEY, process.env.PINATA_SECRET_KEY);

class PinataIPFSClient {
  async add(fileBuffer, options = {}) {
    const result = await pinata.pinFileToIPFS(fileBuffer, {
      pinataMetadata: {
        name: options.name || 'untitled'
      }
    });
    return {
      hash: result.IpfsHash,
      size: result.PinSize,
      path: result.IpfsHash
    };
  }

  async pin(hash) {
    const result = await pinata.pinByHash(hash);
    return {
      hash: result.hashToPin,
      pinned: true
    };
  }
}
*/

// Export mock client for demo
module.exports = new MockIPFSClient();