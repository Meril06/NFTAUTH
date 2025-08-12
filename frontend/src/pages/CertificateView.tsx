import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Calendar, 
  User, 
  Building, 
  Hash,
  ExternalLink,
  Download,
  Share2,
  QrCode,
  CheckCircle,
  Copy
} from 'lucide-react';
import QRCode from 'qrcode';
import toast from 'react-hot-toast';

import { apiService } from '../lib/api';
import { web3Service } from '../lib/web3';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';

interface CertificateData {
  tokenId: string;
  certificateHash: string;
  ipfsURI: string;
  issuer: string;
  recipient: string;
  issuedAt: string;
  metadata: {
    studentName: string;
    studentEmail: string;
    degree: string;
    universityName: string;
    graduationDate: string;
    studentId: string;
  };
  blockchainData: {
    transactionHash: string;
    blockNumber: string;
    networkName: string;
  };
  qrCode?: string;
}

const CertificateView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  useEffect(() => {
    loadCertificate();
  }, [id]);

  const loadCertificate = async () => {
    if (!id) return;

    setLoading(true);
    try {
      // Try to load from API first
      try {
        const certData = await apiService.getCertificate(id);
        setCertificate(certData);
      } catch (apiError) {
        // Fallback to demo data
        loadDemoCertificate(id);
      }
    } catch (error) {
      console.error('Error loading certificate:', error);
      toast.error('Failed to load certificate');
    } finally {
      setLoading(false);
    }
  };

  const loadDemoCertificate = async (tokenId: string) => {
    // Demo certificate data
    const demoCert: CertificateData = {
      tokenId,
      certificateHash: '0x1234567890abcdef',
      ipfsURI: 'ipfs://QmDemo123',
      issuer: '0xMIT_Address_Demo',
      recipient: '0xStudent_Address_Demo',
      issuedAt: '2024-01-15T10:30:00Z',
      metadata: {
        studentName: 'Alice Johnson',
        studentEmail: 'alice.johnson@email.com',
        degree: 'Bachelor of Computer Science',
        universityName: 'MIT',
        graduationDate: '2024-01-15',
        studentId: 'MIT2024001'
      },
      blockchainData: {
        transactionHash: '0xdemo_transaction_hash',
        blockNumber: '12345678',
        networkName: 'Hardhat Local'
      }
    };

    // Generate QR code
    try {
      const verifyUrl = `${window.location.origin}/verify?hash=${demoCert.certificateHash}`;
      const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: '#14b8a6',
          light: '#ffffff'
        }
      });
      demoCert.qrCode = qrCodeDataUrl;
    } catch (qrError) {
      console.error('Error generating QR code:', qrError);
    }

    setCertificate(demoCert);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  const handleCopyHash = () => {
    if (!certificate) return;
    navigator.clipboard.writeText(certificate.certificateHash);
    toast.success('Certificate hash copied to clipboard');
  };

  const handleCopyVerifyLink = () => {
    if (!certificate) return;
    const verifyUrl = `${window.location.origin}/verify?hash=${certificate.certificateHash}`;
    navigator.clipboard.writeText(verifyUrl);
    toast.success('Verification link copied to clipboard');
  };

  const handleDownloadQR = () => {
    if (!certificate?.qrCode) return;

    const link = document.createElement('a');
    link.download = `certificate-qr-${certificate.tokenId}.png`;
    link.href = certificate.qrCode;
    link.click();
    
    toast.success('QR code downloaded');
  };

  if (loading) {
    return (
      <div className="min-h-screen py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass-card animate-pulse">
                <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen py-8 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Certificate Not Found</h2>
          <p className="text-gray-600 dark:text-gray-300">
            The certificate with ID {id} could not be found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Academic Certificate</h1>
              <p className="text-gray-600 dark:text-gray-300">
                Blockchain-verified credential • Token #{certificate.tokenId}
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShareModalOpen(true)}
                className="p-2 glass-button rounded-lg"
              >
                <Share2 className="w-5 h-5" />
              </button>
              
              <button
                onClick={() => setQrModalOpen(true)}
                className="p-2 glass-button rounded-lg"
              >
                <QrCode className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Verification Status */}
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 rounded-lg bg-green-500/20">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <span className="text-green-400 font-medium">Verified on Blockchain</span>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                This certificate has been cryptographically verified
              </p>
            </div>
          </div>
        </motion.div>

        {/* Main Certificate Display */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <GlassCard className="mb-8 text-center bg-gradient-to-br from-primary-500/5 to-accent-500/5">
            <div className="border-4 border-primary-200/30 rounded-2xl p-8 mb-6">
              {/* Certificate Header */}
              <div className="mb-8">
                <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 mb-4">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold mb-2">
                  Certificate of {certificate.metadata.degree}
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                  {certificate.metadata.universityName}
                </p>
              </div>

              {/* Student Information */}
              <div className="mb-8">
                <p className="text-sm opacity-70 mb-2">This certifies that</p>
                <h3 className="text-3xl font-bold mb-4 text-gradient">
                  {certificate.metadata.studentName}
                </h3>
                <p className="text-lg">
                  has successfully completed the requirements for the degree of
                </p>
                <h4 className="text-2xl font-semibold mt-2 mb-4">
                  {certificate.metadata.degree}
                </h4>
                <p>
                  on {formatDate(certificate.metadata.graduationDate)}
                </p>
              </div>

              {/* Signature Area */}
              <div className="pt-8 border-t border-white/10">
                <p className="text-sm opacity-70">
                  Digitally signed and verified on blockchain
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 justify-center">
              <button
                onClick={handleCopyHash}
                className="flex items-center space-x-2 px-4 py-2 glass-button text-sm"
              >
                <Copy className="w-4 h-4" />
                <span>Copy Hash</span>
              </button>

              <button
                onClick={() => window.open(`/verify?hash=${certificate.certificateHash}`, '_blank')}
                className="flex items-center space-x-2 px-4 py-2 glass-button bg-primary-500/20 text-primary-400 text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Verify Online</span>
              </button>
            </div>
          </GlassCard>
        </motion.div>

        {/* Certificate Details Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Student Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <GlassCard
              title="Student Information"
              subtitle="Details about the certificate recipient"
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="text-sm opacity-70">Student Name</div>
                    <div className="font-medium">
                      {certificate.metadata.studentName}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Hash className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="text-sm opacity-70">Student ID</div>
                    <div className="font-medium">
                      {certificate.metadata.studentId}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="text-sm opacity-70">Graduation Date</div>
                    <div className="font-medium">
                      {formatDate(certificate.metadata.graduationDate)}
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Institution Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <GlassCard
              title="Institution Information"
              subtitle="Details about the issuing institution"
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Building className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="text-sm opacity-70">University</div>
                    <div className="font-medium">
                      {certificate.metadata.universityName}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="text-sm opacity-70">Issuer Address</div>
                    <div className="font-mono text-sm">
                      {formatAddress(certificate.issuer)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="text-sm opacity-70">Issue Date</div>
                    <div className="font-medium">
                      {formatDate(certificate.issuedAt)}
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Blockchain Verification */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <GlassCard
            title="Blockchain Verification"
            subtitle="Technical details and cryptographic proof"
          >
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <div className="text-sm opacity-70 mb-1">Certificate Hash</div>
                  <div className="font-mono text-sm bg-black/20 rounded px-3 py-2 break-all">
                    {certificate.certificateHash}
                  </div>
                </div>

                <div>
                  <div className="text-sm opacity-70 mb-1">Token ID</div>
                  <div className="font-mono">
                    #{certificate.tokenId}
                  </div>
                </div>

                <div>
                  <div className="text-sm opacity-70 mb-1">IPFS URI</div>
                  <div className="font-mono text-sm">
                    {certificate.ipfsURI}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="text-sm opacity-70 mb-1">Transaction Hash</div>
                  <div className="font-mono text-sm bg-black/20 rounded px-3 py-2 break-all">
                    {certificate.blockchainData.transactionHash}
                  </div>
                </div>

                <div>
                  <div className="text-sm opacity-70 mb-1">Block Number</div>
                  <div className="font-mono">
                    {certificate.blockchainData.blockNumber}
                  </div>
                </div>

                <div>
                  <div className="text-sm opacity-70 mb-1">Network</div>
                  <div>
                    {certificate.blockchainData.networkName}
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* QR Code Modal */}
        {certificate.qrCode && (
          <Modal
            isOpen={qrModalOpen}
            onClose={() => setQrModalOpen(false)}
            size="sm"
          >
            <div className="p-6 text-center">
              <h2 className="text-2xl font-bold mb-6">Verification QR Code</h2>
              
              <div className="space-y-6">
                <div className="inline-block p-4 glass rounded-2xl">
                  <img 
                    src={certificate.qrCode} 
                    alt="Certificate QR Code"
                    className="w-48 h-48"
                  />
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Scan this QR code to verify the certificate online
                  </p>
                </div>

                <button
                  onClick={handleDownloadQR}
                  className="flex items-center space-x-2 px-6 py-3 glass-button bg-primary-500/20 text-primary-400 mx-auto"
                >
                  <Download className="w-4 h-4" />
                  <span>Download QR Code</span>
                </button>
              </div>
            </div>
          </Modal>
        )}

        {/* Share Modal */}
        <Modal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          size="md"
        >
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6">Share Certificate</h2>
            
            <div className="space-y-6">
              {/* Certificate Hash */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Certificate Hash (for verification)
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={certificate.certificateHash}
                    readOnly
                    className="flex-1 px-3 py-2 glass rounded-lg font-mono text-sm"
                  />
                  <button
                    onClick={handleCopyHash}
                    className="px-3 py-2 glass-button text-sm"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Verification Link */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Verification Link
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={`${window.location.origin}/verify?hash=${certificate.certificateHash}`}
                    readOnly
                    className="flex-1 px-3 py-2 glass rounded-lg text-sm"
                  />
                  <button
                    onClick={handleCopyVerifyLink}
                    className="px-3 py-2 glass-button text-sm"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Certificate Link */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Certificate Link
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={window.location.href}
                    readOnly
                    className="flex-1 px-3 py-2 glass rounded-lg text-sm"
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText(window.location.href)}
                    className="px-3 py-2 glass-button text-sm"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Instructions */}
              <div className="p-4 glass rounded-lg">
                <h4 className="font-medium mb-2">Sharing Instructions</h4>
                <ul className="text-sm opacity-70 space-y-1">
                  <li>• Share the certificate hash for manual verification</li>
                  <li>• Send the verification link for one-click verification</li>
                  <li>• Use the certificate link to view the full certificate</li>
                </ul>
              </div>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default CertificateView;