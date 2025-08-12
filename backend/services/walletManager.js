const { ethers } = require('ethers');
const crypto = require('crypto');

class WalletManager {
  constructor() {
    this.wallets = new Map(); // In production, use secure storage
  }

  // Create a deterministic wallet for a university domain
  createDomainWallet(domain) {
    try {
      // Create a deterministic seed from domain
      // WARNING: This is for demo only! In production, use proper key derivation
      const seed = crypto.createHash('sha256').update(domain + process.env.WALLET_SEED || 'demo-seed').digest();
      
      // Create wallet from seed
      const wallet = new ethers.Wallet(seed);
      
      // Store wallet info (in production, store encrypted)
      const walletInfo = {
        domain,
        address: wallet.address,
        privateKey: wallet.privateKey, // NEVER store in production!
        createdAt: new Date().toISOString()
      };

      this.wallets.set(domain, walletInfo);

      return {
        address: wallet.address,
        // Only return private key in development
        ...(process.env.NODE_ENV === 'development' && { privateKey: wallet.privateKey })
      };

    } catch (error) {
      console.error('Error creating domain wallet:', error);
      throw new Error('Failed to create domain wallet');
    }
  }

  // Get wallet for domain
  getWallet(domain) {
    return this.wallets.get(domain);
  }

  // Sign message with domain wallet
  async signMessage(domain, message) {
    try {
      const walletInfo = this.wallets.get(domain);
      if (!walletInfo) {
        throw new Error('Wallet not found for domain');
      }

      const wallet = new ethers.Wallet(walletInfo.privateKey);
      const signature = await wallet.signMessage(message);

      return signature;
    } catch (error) {
      console.error('Error signing message:', error);
      throw new Error('Failed to sign message');
    }
  }

  // Verify signature
  verifySignature(message, signature, expectedAddress) {
    try {
      const recoveredAddress = ethers.verifyMessage(message, signature);
      return recoveredAddress.toLowerCase() === expectedAddress.toLowerCase();
    } catch (error) {
      console.error('Error verifying signature:', error);
      return false;
    }
  }

  // Get all wallets (admin only)
  getAllWallets() {
    return Array.from(this.wallets.values()).map(wallet => ({
      domain: wallet.domain,
      address: wallet.address,
      createdAt: wallet.createdAt
      // Never return private keys
    }));
  }

  // Remove wallet
  removeWallet(domain) {
    return this.wallets.delete(domain);
  }

  // Generate random wallet (for testing)
  generateRandomWallet() {
    const wallet = ethers.Wallet.createRandom();
    return {
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic?.phrase
    };
  }
}

// Export singleton instance
module.exports = new WalletManager();