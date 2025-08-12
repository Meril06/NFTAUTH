import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, User, School, ExternalLink, Copy, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';

interface CertificateCardProps {
  certificate: {
    tokenId: string;
    certificateHash: string;
    ipfsURI: string;
    issuer: string;
    recipient: string;
    issuedAt: string;
    metadata: {
      studentName: string;
      degree: string;
      universityName: string;
      graduationDate: string;
    };
  };
  showActions?: boolean;
  compact?: boolean;
}

const CertificateCard: React.FC<CertificateCardProps> = ({
  certificate,
  showActions = true,
  compact = false,
}) => {
  const handleCopyHash = () => {
    navigator.clipboard.writeText(certificate.certificateHash);
    toast.success('Certificate hash copied to clipboard');
  };

  const handleViewCertificate = () => {
    window.open(`/certificate/${certificate.tokenId}`, '_blank');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <motion.div
      className="glass-card glass-hover"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold mb-1">
            {certificate.metadata.degree}
          </h3>
          <p className="text-sm opacity-70">
            Token #{certificate.tokenId}
          </p>
        </div>
        
        {!compact && (
          <div className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium">
            Verified
          </div>
        )}
      </div>

      {/* Certificate Details */}
      <div className="space-y-3 mb-6">
        <div className="flex items-center space-x-3">
          <User className="w-4 h-4 opacity-60" />
          <span className="text-sm">
            {certificate.metadata.studentName}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <School className="w-4 h-4 opacity-60" />
          <span className="text-sm">
            {certificate.metadata.universityName}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <Calendar className="w-4 h-4 opacity-60" />
          <span className="text-sm">
            Graduated: {formatDate(certificate.metadata.graduationDate)}
          </span>
        </div>

        {!compact && (
          <div className="pt-2 border-t border-white/10">
            <div className="text-xs opacity-60 mb-1">Certificate Hash</div>
            <div className="font-mono text-xs bg-black/20 rounded px-2 py-1 break-all">
              {certificate.certificateHash}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      {showActions && (
        <div className="flex space-x-2">
          <button
            onClick={handleCopyHash}
            className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 glass-button text-sm"
          >
            <Copy className="w-4 h-4" />
            <span>Copy Hash</span>
          </button>

          <button
            onClick={handleViewCertificate}
            className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 glass-button bg-primary-500/20 text-primary-400 text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Details</span>
          </button>
        </div>
      )}

      {/* Compact mode - show hash */}
      {compact && (
        <div className="pt-3 border-t border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-xs opacity-60">
              Issued: {formatDate(certificate.issuedAt)}
            </span>
            <button
              onClick={handleCopyHash}
              className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
            >
              Copy Hash
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default CertificateCard;