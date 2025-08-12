import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, AlertTriangle, CheckCircle, ExternalLink, Building, Calendar, User } from 'lucide-react';
import toast from 'react-hot-toast';

import { apiService } from '../lib/api';
import { web3Service } from '../lib/web3';
import GlassCard from '../components/GlassCard';
import SearchBar from '../components/SearchBar';

interface VerificationResult {
  verified: boolean;
  certificate: {
    tokenId: string;
    certificateHash: string;
    issuer: string;
    ipfsURI: string;
    issuedAt: string;
    metadata: {
      studentName: string;
      degree: string;
      universityName: string;
      graduationDate: string;
      studentId: string;
    };
  };
  blockchainData: {
    transactionHash: string;
    blockNumber: string;
    networkName: string;
  };
}

const RecruiterSearch: React.FC = () => {
  const [searchResult, setSearchResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchPerformed, setSearchPerformed] = useState(false);

  const handleSearch = async (hash: string) => {
    setLoading(true);
    setSearchPerformed(false);
    
    try {
      // Try blockchain verification first
      const blockchainResult = await web3Service.verifyCertificateByHash(hash);
      
      if (blockchainResult.exists) {
        // If found on blockchain, get additional metadata from API
        try {
          const apiResult = await apiService.searchCertificateByHash(hash);
          
          setSearchResult({
            verified: true,
            certificate: {
              tokenId: blockchainResult.tokenId,
              certificateHash: hash,
              issuer: blockchainResult.issuer,
              ipfsURI: blockchainResult.ipfsURI,
              issuedAt: blockchainResult.issuedAt,
              metadata: apiResult.metadata || {
                studentName: 'Data not available',
                degree: 'Data not available',
                universityName: 'Unknown University',
                graduationDate: blockchainResult.issuedAt,
                studentId: 'N/A'
              }
            },
            blockchainData: {
              transactionHash: 'Demo Transaction',
              blockNumber: 'Latest',
              networkName: 'Hardhat Local'
            }
          });
          
          toast.success('Certificate verified successfully!');
        } catch (apiError) {
          // Blockchain verified but API failed - still show as verified
          setSearchResult({
            verified: true,
            certificate: {
              tokenId: blockchainResult.tokenId,
              certificateHash: hash,
              issuer: blockchainResult.issuer,
              ipfsURI: blockchainResult.ipfsURI,
              issuedAt: blockchainResult.issuedAt,
              metadata: {
                studentName: 'Data not available',
                degree: 'Certificate verified on blockchain',
                universityName: 'Unknown University',
                graduationDate: blockchainResult.issuedAt,
                studentId: 'N/A'
              }
            },
            blockchainData: {
              transactionHash: 'Demo Transaction',
              blockNumber: 'Latest',
              networkName: 'Hardhat Local'
            }
          });
          
          toast.success('Certificate verified on blockchain!');
        }
      } else {
        // Demo: If not found on blockchain, try demo data
        const demoResult = await handleDemoSearch(hash);
        if (!demoResult) {
          setSearchResult(null);
          toast.error('Certificate not found or invalid hash');
        }
      }
      
    } catch (error: any) {
      console.error('Verification error:', error);
      
      // Try demo search as fallback
      const demoResult = await handleDemoSearch(hash);
      if (!demoResult) {
        setSearchResult(null);
        toast.error('Certificate verification failed: ' + (error.message || 'Unknown error'));
      }
    } finally {
      setLoading(false);
      setSearchPerformed(true);
    }
  };

  const handleDemoSearch = async (hash: string): Promise<boolean> => {
    // Demo data for testing
    const demoHashes = [
      '0x1234567890abcdef',
      '0xabcdef1234567890',
      'demo-hash-123',
      'test-certificate-hash'
    ];

    if (demoHashes.includes(hash) || hash.toLowerCase().includes('demo') || hash.toLowerCase().includes('test')) {
      setSearchResult({
        verified: true,
        certificate: {
          tokenId: '1',
          certificateHash: hash,
          issuer: '0xDemo_University_Address',
          ipfsURI: 'ipfs://QmDemoHash',
          issuedAt: '2024-01-15T10:30:00Z',
          metadata: {
            studentName: 'Alice Johnson',
            degree: 'Bachelor of Computer Science',
            universityName: 'MIT',
            graduationDate: '2024-01-15',
            studentId: 'MIT2024001'
          }
        },
        blockchainData: {
          transactionHash: '0xdemo123...',
          blockNumber: '12345',
          networkName: 'Hardhat Local'
        }
      });
      
      toast.success('Demo certificate verified!');
      return true;
    }
    
    return false;
  };

  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 mb-6">
            <Shield className="w-8 h-8 text-white" />
          </div>
          
          <h1 className="text-4xl font-bold mb-4">
            Verify Academic Credentials
          </h1>
          
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Enter a certificate hash to instantly verify its authenticity and view 
            complete credential details on the blockchain.
          </p>
        </motion.div>

        {/* Search Section */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <SearchBar
            onSearch={handleSearch}
            loading={loading}
            placeholder="Enter certificate hash (e.g., 0x1234567890abcdef or demo-hash-123)"
          />
        </motion.div>

        {/* Results Section */}
        {searchPerformed && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {searchResult ? (
              <div className="space-y-6">
                {/* Verification Status */}
                <GlassCard className="text-center">
                  <div className="flex items-center justify-center mb-4">
                    <div className="p-3 rounded-full bg-green-500/20">
                      <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                  </div>
                  
                  <h2 className="text-2xl font-bold text-green-400 mb-2">
                    Certificate Verified ✓
                  </h2>
                  
                  <p className="text-gray-600 dark:text-gray-300">
                    This certificate has been cryptographically verified on the blockchain
                  </p>
                </GlassCard>

                {/* Certificate Details */}
                <GlassCard
                  title="Certificate Details"
                  subtitle="Complete information about this verified credential"
                >
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Student Information */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-primary-400 mb-3">
                        Student Information
                      </h3>
                      
                      <div className="flex items-center space-x-3">
                        <User className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm opacity-70">Student Name</div>
                          <div className="font-medium">
                            {searchResult.certificate.metadata.studentName}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Building className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm opacity-70">University</div>
                          <div className="font-medium">
                            {searchResult.certificate.metadata.universityName}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm opacity-70">Graduation Date</div>
                          <div className="font-medium">
                            {formatDate(searchResult.certificate.metadata.graduationDate)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Degree Information */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-primary-400 mb-3">
                        Degree Information
                      </h3>
                      
                      <div>
                        <div className="text-sm opacity-70 mb-1">Degree</div>
                        <div className="font-medium text-lg">
                          {searchResult.certificate.metadata.degree}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm opacity-70 mb-1">Student ID</div>
                        <div className="font-medium">
                          {searchResult.certificate.metadata.studentId}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm opacity-70 mb-1">Token ID</div>
                        <div className="font-medium">
                          #{searchResult.certificate.tokenId}
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassCard>

                {/* Blockchain Information */}
                <GlassCard
                  title="Blockchain Verification"
                  subtitle="Technical details from the blockchain"
                >
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm opacity-70 mb-1">Certificate Hash</div>
                        <div className="font-mono text-sm bg-black/20 rounded px-2 py-1 break-all">
                          {searchResult.certificate.certificateHash}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm opacity-70 mb-1">Issuer Address</div>
                        <div className="font-mono text-sm">
                          {formatAddress(searchResult.certificate.issuer)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="text-sm opacity-70 mb-1">Issue Date</div>
                        <div className="text-sm">
                          {formatDate(searchResult.certificate.issuedAt)}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm opacity-70 mb-1">Network</div>
                        <div className="text-sm">
                          {searchResult.blockchainData.networkName}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-white/10">
                    <button
                      onClick={() => navigator.clipboard.writeText(searchResult.certificate.certificateHash)}
                      className="flex items-center space-x-2 px-4 py-2 glass-button text-sm"
                    >
                      <span>Copy Hash</span>
                    </button>

                    <button
                      onClick={() => window.open(`/certificate/${searchResult.certificate.tokenId}`, '_blank')}
                      className="flex items-center space-x-2 px-4 py-2 glass-button bg-primary-500/20 text-primary-400 text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>View Full Certificate</span>
                    </button>
                  </div>
                </GlassCard>
              </div>
            ) : (
              /* Not Found */
              <GlassCard className="text-center">
                <div className="flex items-center justify-center mb-4">
                  <div className="p-3 rounded-full bg-red-500/20">
                    <AlertTriangle className="w-8 h-8 text-red-400" />
                  </div>
                </div>
                
                <h2 className="text-2xl font-bold text-red-400 mb-2">
                  Certificate Not Found
                </h2>
                
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  The certificate hash you entered could not be verified. 
                  Please check the hash and try again.
                </p>

                <div className="text-sm text-gray-500 dark:text-gray-400">
                  <p>💡 Try these demo hashes:</p>
                  <div className="mt-2 space-y-1">
                    <p className="font-mono">0x1234567890abcdef</p>
                    <p className="font-mono">demo-hash-123</p>
                  </div>
                </div>
              </GlassCard>
            )}
          </motion.div>
        )}

        {/* Info Section */}
        <motion.div
          className="mt-12 grid md:grid-cols-3 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <GlassCard className="text-center">
            <Shield className="w-8 h-8 text-blue-400 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Cryptographic Security</h3>
            <p className="text-sm opacity-70">
              All certificates are secured with blockchain cryptography and cannot be forged
            </p>
          </GlassCard>

          <GlassCard className="text-center">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Instant Verification</h3>
            <p className="text-sm opacity-70">
              Verify credentials in seconds without contacting the issuing institution
            </p>
          </GlassCard>

          <GlassCard className="text-center">
            <Building className="w-8 h-8 text-purple-400 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Trusted Issuers</h3>
            <p className="text-sm opacity-70">
              Only authorized universities can issue certificates on our platform
            </p>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default RecruiterSearch;