import { ethers } from 'ethers';
import toast from 'react-hot-toast';

// Contract ABI (simplified for demo)
const CONTRACT_ABI = [
  "function mintCertificate(address to, string memory ipfsURI, bytes32 certificateHash, string memory studentEmailHash) external",
  "function verifyCertificateByHash(bytes32 hash) external view returns (uint256 tokenId, address issuer, string memory ipfsURI, uint256 issuedAt, bool exists)",
  "function addAuthorizedIssuer(address issuer) external",
  "function authorizedIssuers(address) external view returns (bool)",
  "event CertificateMinted(uint256 indexed tokenId, address indexed issuer, address indexed to, bytes32 certificateHash, string ipfsURI)"
];

class Web3Service {
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.JsonRpcSigner | null = null;
  private contract: ethers.Contract | null = null;
  private contractAddress: string = '';

  async initialize() {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
    }

    this.provider = new ethers.BrowserProvider(window.ethereum);
    
    // Set contract address from environment
    this.contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';
  }

  async connectWallet(): Promise<string> {
    try {
      if (!this.provider) {
        await this.initialize();
      }

      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      this.signer = await this.provider!.getSigner();
      const address = await this.signer.getAddress();

      // Initialize contract
      this.contract = new ethers.Contract(this.contractAddress, CONTRACT_ABI, this.signer);

      toast.success('Wallet connected successfully!');
      return address;
    } catch (error) {
      console.error('Error connecting wallet:', error);
      toast.error('Failed to connect wallet. Please try again.');
      throw error;
    }
  }

  async disconnectWallet() {
    this.signer = null;
    this.contract = null;
    toast.success('Wallet disconnected');
  }

  async getAccount(): Promise<string | null> {
    try {
      if (!this.provider) return null;

      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      return accounts.length > 0 ? accounts[0] : null;
    } catch (error) {
      console.error('Error getting account:', error);
      return null;
    }
  }

  async switchToHardhatNetwork() {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x7A69' }], // Hardhat default chain ID (31337)
      });
    } catch (switchError: any) {
      // Chain hasn't been added to MetaMask, add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0x7A69',
                chainName: 'Hardhat Local',
                nativeCurrency: {
                  name: 'Ethereum',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: ['http://127.0.0.1:8545'],
                blockExplorerUrls: null,
              },
            ],
          });
        } catch (addError) {
          throw new Error('Failed to add Hardhat network to MetaMask');
        }
      } else {
        throw switchError;
      }
    }
  }

  async mintCertificate(
    recipientAddress: string,
    ipfsURI: string,
    certificateHash: string,
    studentEmailHash: string
  ): Promise<string> {
    try {
      if (!this.contract || !this.signer) {
        throw new Error('Wallet not connected');
      }

      const hashBytes = ethers.keccak256(ethers.toUtf8Bytes(certificateHash));
      
      toast.loading('Minting certificate... Please confirm the transaction in MetaMask.');
      
      const tx = await this.contract.mintCertificate(
        recipientAddress,
        ipfsURI,
        hashBytes,
        studentEmailHash
      );

      toast.loading('Transaction submitted. Waiting for confirmation...');
      
      const receipt = await tx.wait();
      
      toast.success('Certificate minted successfully!');
      
      return receipt.hash;
    } catch (error: any) {
      console.error('Error minting certificate:', error);
      
      if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected by user');
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        toast.error('Insufficient funds to complete transaction');
      } else {
        toast.error('Failed to mint certificate: ' + (error.message || 'Unknown error'));
      }
      
      throw error;
    }
  }

  async verifyCertificateByHash(hash: string): Promise<{
    tokenId: string;
    issuer: string;
    ipfsURI: string;
    issuedAt: string;
    exists: boolean;
  }> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const hashBytes = ethers.keccak256(ethers.toUtf8Bytes(hash));
      const result = await this.contract.verifyCertificateByHash(hashBytes);

      return {
        tokenId: result.tokenId.toString(),
        issuer: result.issuer,
        ipfsURI: result.ipfsURI,
        issuedAt: new Date(Number(result.issuedAt) * 1000).toISOString(),
        exists: result.exists
      };
    } catch (error) {
      console.error('Error verifying certificate:', error);
      throw error;
    }
  }

  async isAuthorizedIssuer(address: string): Promise<boolean> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      return await this.contract.authorizedIssuers(address);
    } catch (error) {
      console.error('Error checking issuer authorization:', error);
      return false;
    }
  }

  // Utility function to format address for display
  formatAddress(address: string): string {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  // Utility function to generate certificate hash
  generateCertificateHash(metadata: any): string {
    const dataString = JSON.stringify(metadata, Object.keys(metadata).sort());
    return ethers.keccak256(ethers.toUtf8Bytes(dataString));
  }
}

// Export singleton instance
export const web3Service = new Web3Service();

// TypeScript declarations for window.ethereum
declare global {
  interface Window {
    ethereum?: {
      request: (request: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeListener: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}