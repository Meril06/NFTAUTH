import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Download, 
  Share, 
  QrCode,
  Copy,
  ExternalLink,
  Award,
  Calendar,
  Building
} from 'lucide-react';
import QRCode from 'qrcode';
import toast from 'react-hot-toast';

import GlassCard from '../components/GlassCard';
import CertificateCard from '../components/CertificateCard';
import Modal from '../components/Modal';

interface StudentCertificate {
  id: string;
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
  qrCode?: string;
}

const StudentInbox: React.FC = () => {
  const [certificates, setCertificates] = useState<StudentCertificate[]>([]);
  const [selectedCertificate, setSelectedCertificate] = useState<StudentCertificate | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudentCertificates();
  }, []);

  const loadStudentCertificates = async () => {
    setLoading(true);
    
    try {
      // Mock data for demo - in production this would come from API based on student wallet/email
      const mockCertificates: StudentCertificate[] = [
        {
          id: '1',
          tokenId: '1',
          certificateHash: '0x1234567890abcdef',
          ipfsURI: 'ipfs://QmExample1',
          issuer: '0xMIT_Address',
          recipient: '0xStudent_Address',
          issuedAt: '2024-01-15T10:30:00Z',
          metadata: {
            studentName: 'Your Name',
            studentEmail: 'you@email.com',
            degree: 'Bachelor of Computer Science',
            universityName: 'MIT',
            graduationDate: '2024-01-15',
            studentId: 'MIT2024001'
          }
        },
        {
          id: '2',
          tokenId: '2',
          certificateHash: '0xabcdef1234567890',
          ipfsURI: 'ipfs://QmExample2',
          issuer: '0xStanford_Address',
          recipient: '0xStudent_Address',
          issuedAt: '2024-06-20T15:45:00Z',
          metadata: {
            studentName: 'Your Name',
            studentEmail: 'you@email.com',
            degree: 'Master of Business Administration',
            universityName: 'Stanford University',
            graduationDate: '2024-06-20',
            studentId: 'STAN2024005'
          }
        }
      ];

      // Generate QR codes for each certificate
      const certificatesWithQR = await Promise.all(
        mockCertificates.map(async (cert) => {
          const verifyUrl = `${window.location.origin}/verify?hash=${cert.certificateHash}`;
          const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
            width: 256,
            margin: 2,
            color: {
              dark: '#14b8a6',
              light: '#ffffff'
            }
          });
          
          return {
            ...cert,
            qrCode: qrCodeDataUrl
          };
        })
      );

      setCertificates(certificatesWithQR);
    } catch (error) {
      console.error('Error loading certificates:', error);
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  const handleShareCertificate = (certificate: StudentCertificate) => {
    setSelectedCertificate(certificate);
    setShareModalOpen(true);
  };

  const handleShowQR = (certificate: StudentCertificate) => {
    setSelectedCertificate(certificate);
    setQrModalOpen(true);
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    toast.success('Certificate hash copied to clipboard');
  };

  const handleCopyVerifyLink = (hash: string) => {
    const verifyUrl = `${window.location.origin}/verify?hash=${hash}`;
    navigator.clipboard.writeText(verifyUrl);
    toast.success('Verification link copied to clipboard');
  };

  const handleDownloadQR = (certificate: StudentCertificate) => {
    if (!certificate.qrCode) return;

    const link = document.createElement('a');
    link.download = `certificate-qr-${certificate.tokenId}.png`;
    link.href = certificate.qrCode;
    link.click();
    
    toast.success('QR code downloaded');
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center space-x-4 mb-6">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500 to-teal-500">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-2">Your Certificates</h1>
              <p className="text-gray-600 dark:text-gray-300">
                Manage and share your verified academic credentials
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <GlassCard padding="sm">
              <div className="flex items-center space-x-3">
                <Award className="w-6 h-6 text-primary-400" />
                <div>
                  <div className="text-lg font-semibold">
                    {certificates.length}
                  </div>
                  <div className="text-sm opacity-70">Total Certificates</div>
                </div>
              </div>
            </GlassCard>

            <GlassCard padding="sm">
              <div className="flex items-center space-x-3">
                <Building className="w-6 h-6 text-blue-400" />
                <div>
                  <div className="text-lg font-semibold">
                    {new Set(certificates.map(c => c.metadata.universityName)).size}
                  </div>
                  <div className="text-sm opacity-70">Universities</div>
                </div>
              </div>
            </GlassCard>

            <GlassCard padding="sm">
              <div className="flex items-center space-x-3">
                <Calendar className="w-6 h-6 text-green-400" />
                <div>
                  <div className="text-lg font-semibold">
                    {certificates.filter(c => 
                      new Date(c.issuedAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                    ).length}
                  </div>
                  <div className="text-sm opacity-70">Recent (30 days)</div>
                </div>
              </div>
            </GlassCard>
          </div>
        </motion.div>

        {/* Certificates Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card animate-pulse">
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded mb-3"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
                <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded"></div>
              </div>
            ))}
          </div>
        ) : certificates.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map((certificate, index) => (
              <motion.div
                key={certificate.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <GlassCard className="relative">
                  {/* Certificate Header */}
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold mb-1">
                      {certificate.metadata.degree}
                    </h3>
                    <p className="text-sm opacity-70 mb-2">
                      {certificate.metadata.universityName}
                    </p>
                    <div className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium inline-block">
                      Verified ✓
                    </div>
                  </div>

                  {/* Certificate Details */}
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar className="w-4 h-4 opacity-60" />
                      <span>Issued: {formatDate(certificate.issuedAt)}</span>
                    </div>
                    
                    <div className="text-xs opacity-60">
                      Token #{certificate.tokenId}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleShareCertificate(certificate)}
                      className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 glass-button text-sm"
                    >
                      <Share className="w-4 h-4" />
                      <span>Share</span>
                    </button>

                    <button
                      onClick={() => handleShowQR(certificate)}
                      className="flex items-center justify-center px-3 py-2 glass-button text-sm"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => window.open(`/certificate/${certificate.tokenId}`, '_blank')}
                      className="flex items-center justify-center px-3 py-2 glass-button bg-primary-500/20 text-primary-400 text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No certificates found</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Your verified academic certificates will appear here once issued by your university
            </p>
          </div>
        )}

        {/* Share Modal */}
        {selectedCertificate && (
          <Modal
            isOpen={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
            size="md"
          >
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">Share Certificate</h2>
              
              <div className="space-y-6">
                {/* Certificate Info */}
                <div className="glass rounded-lg p-4">
                  <h3 className="font-semibold mb-2">
                    {selectedCertificate.metadata.degree}
                  </h3>
                  <p className="text-sm opacity-70">
                    {selectedCertificate.metadata.universityName}
                  </p>
                </div>

                {/* Sharing Options */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Sharing Options</h3>
                  
                  {/* Certificate Hash */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Certificate Hash (for verification)
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={selectedCertificate.certificateHash}
                        readOnly
                        className="flex-1 px-3 py-2 glass rounded-lg font-mono text-sm"
                      />
                      <button
                        onClick={() => handleCopyHash(selectedCertificate.certificateHash)}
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
                        value={`${window.location.origin}/verify?hash=${selectedCertificate.certificateHash}`}
                        readOnly
                        className="flex-1 px-3 py-2 glass rounded-lg text-sm"
                      />
                      <button
                        onClick={() => handleCopyVerifyLink(selectedCertificate.certificateHash)}
                        className="px-3 py-2 glass-button text-sm"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Instructions */}
                <div className="p-4 glass rounded-lg">
                  <h4 className="font-medium mb-2">How to Share</h4>
                  <ul className="text-sm opacity-70 space-y-1">
                    <li>• Share the certificate hash for quick verification</li>
                    <li>• Send the verification link for easy one-click verification</li>
                    <li>• Use the QR code for mobile sharing</li>
                  </ul>
                </div>
              </div>
            </div>
          </Modal>
        )}

        {/* QR Code Modal */}
        {selectedCertificate && (
          <Modal
            isOpen={qrModalOpen}
            onClose={() => setQrModalOpen(false)}
            size="sm"
          >
            <div className="p-6 text-center">
              <h2 className="text-2xl font-bold mb-6">QR Code</h2>
              
              {selectedCertificate.qrCode && (
                <div className="space-y-6">
                  <div className="inline-block p-4 glass rounded-2xl">
                    <img 
                      src={selectedCertificate.qrCode} 
                      alt="Certificate QR Code"
                      className="w-48 h-48"
                    />
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">
                      {selectedCertificate.metadata.degree}
                    </h3>
                    <p className="text-sm opacity-70">
                      Scan to verify this certificate
                    </p>
                  </div>

                  <button
                    onClick={() => handleDownloadQR(selectedCertificate)}
                    className="flex items-center space-x-2 px-6 py-2 glass-button bg-primary-500/20 text-primary-400 mx-auto"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download QR Code</span>
                  </button>
                </div>
              )}
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
};

export default StudentInbox;