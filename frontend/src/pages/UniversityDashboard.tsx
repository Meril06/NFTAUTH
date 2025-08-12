import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Download,
  Users,
  Award,
  TrendingUp,
  Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';

import { apiService } from '../lib/api';
import { web3Service } from '../lib/web3';
import GlassCard from '../components/GlassCard';
import CertificateCard from '../components/CertificateCard';

interface DashboardStats {
  totalCertificates: number;
  totalStudents: number;
  recentVerifications: number;
  monthlyGrowth: number;
}

interface Certificate {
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
}

const UniversityDashboard: React.FC = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalCertificates: 0,
    totalStudents: 0,
    recentVerifications: 0,
    monthlyGrowth: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState<'all' | 'recent' | 'degree'>('all');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Mock data for demo - in production this would come from API
      const mockCertificates: Certificate[] = [
        {
          tokenId: '1',
          certificateHash: '0x1234567890abcdef',
          ipfsURI: 'ipfs://QmExample1',
          issuer: '0xUniversity1',
          recipient: '0xStudent1',
          issuedAt: '2024-01-15T10:30:00Z',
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
          ipfsURI: 'ipfs://QmExample2',
          issuer: '0xUniversity1',
          recipient: '0xStudent2',
          issuedAt: '2024-01-10T14:20:00Z',
          metadata: {
            studentName: 'Bob Smith',
            studentEmail: 'bob.smith@email.com',
            degree: 'Master of Business Administration',
            universityName: 'MIT',
            graduationDate: '2024-01-10',
            studentId: 'MIT2024002'
          }
        }
      ];

      setCertificates(mockCertificates);
      setStats({
        totalCertificates: mockCertificates.length,
        totalStudents: mockCertificates.length,
        recentVerifications: 45,
        monthlyGrowth: 12
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const filteredCertificates = certificates.filter(cert => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        cert.metadata.studentName.toLowerCase().includes(term) ||
        cert.metadata.studentEmail.toLowerCase().includes(term) ||
        cert.metadata.degree.toLowerCase().includes(term)
      );
    }
    return true;
  });

  const statCards = [
    {
      title: 'Total Certificates',
      value: stats.totalCertificates,
      icon: <Award className="w-6 h-6" />,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'Students Served',
      value: stats.totalStudents,
      icon: <Users className="w-6 h-6" />,
      color: 'from-green-500 to-teal-500'
    },
    {
      title: 'Recent Verifications',
      value: stats.recentVerifications,
      icon: <Search className="w-6 h-6" />,
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Monthly Growth',
      value: `${stats.monthlyGrowth}%`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'from-orange-500 to-red-500'
    }
  ];

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">University Dashboard</h1>
              <p className="text-gray-600 dark:text-gray-300">
                Manage your academic credentials and certificates
              </p>
            </div>
            
            <Link
              to="/mint"
              className="flex items-center space-x-2 px-6 py-3 glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30"
            >
              <Plus className="w-5 h-5" />
              <span>Mint Certificate</span>
            </Link>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <GlassCard className="text-center">
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${stat.color} mb-4`}>
                  <div className="text-white">
                    {stat.icon}
                  </div>
                </div>
                
                <div className="text-2xl font-bold mb-1">
                  {stat.value}
                </div>
                
                <div className="text-sm opacity-70">
                  {stat.title}
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Certificates Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <GlassCard
            title="Issued Certificates"
            subtitle="Manage and track all certificates issued by your institution"
            headerActions={
              <div className="flex items-center space-x-3">
                <button className="p-2 glass-button rounded-lg">
                  <Download className="w-4 h-4" />
                </button>
                <button className="p-2 glass-button rounded-lg">
                  <Filter className="w-4 h-4" />
                </button>
              </div>
            }
          >
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by student name, email, or degree..."
                  className="w-full pl-10 pr-4 py-2 glass rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-sm"
                />
              </div>
              
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value as any)}
                className="px-4 py-2 glass rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-sm"
              >
                <option value="all">All Certificates</option>
                <option value="recent">Recent (30 days)</option>
                <option value="degree">By Degree</option>
              </select>
            </div>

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
            ) : filteredCertificates.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCertificates.map((certificate, index) => (
                  <motion.div
                    key={certificate.tokenId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  >
                    <CertificateCard
                      certificate={certificate}
                      showActions={true}
                    />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No certificates found</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  {searchTerm 
                    ? 'Try adjusting your search terms'
                    : 'Start by minting your first certificate'
                  }
                </p>
                <Link
                  to="/mint"
                  className="inline-flex items-center space-x-2 px-6 py-3 glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30"
                >
                  <Plus className="w-5 h-5" />
                  <span>Mint Certificate</span>
                </Link>
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="mt-8 grid md:grid-cols-3 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <GlassCard className="text-center">
            <Calendar className="w-8 h-8 text-primary-400 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Schedule Minting</h3>
            <p className="text-sm opacity-70 mb-4">
              Set up automated certificate minting for graduation ceremonies
            </p>
            <button className="glass-button text-sm px-4 py-2">
              Coming Soon
            </button>
          </GlassCard>

          <GlassCard className="text-center">
            <Users className="w-8 h-8 text-green-400 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Bulk Import</h3>
            <p className="text-sm opacity-70 mb-4">
              Import multiple student records from CSV files
            </p>
            <button className="glass-button text-sm px-4 py-2">
              Coming Soon
            </button>
          </GlassCard>

          <GlassCard className="text-center">
            <TrendingUp className="w-8 h-8 text-purple-400 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Analytics</h3>
            <p className="text-sm opacity-70 mb-4">
              View detailed reports on certificate issuance and verification
            </p>
            <button className="glass-button text-sm px-4 py-2">
              Coming Soon
            </button>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default UniversityDashboard;