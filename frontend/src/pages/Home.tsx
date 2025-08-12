import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  GraduationCap, 
  Users, 
  Search,
  ArrowRight,
  CheckCircle,
  Globe,
  Lock,
  Zap
} from 'lucide-react';
import GlassCard from '../components/GlassCard';

const Home: React.FC = () => {
  const features = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Secure & Immutable',
      description: 'Certificates stored on blockchain with cryptographic proof, ensuring they cannot be forged or altered.',
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: 'Global Verification',
      description: 'Instantly verify credentials from anywhere in the world with just a certificate hash.',
    },
    {
      icon: <Lock className="w-8 h-8" />,
      title: 'Privacy First',
      description: 'Student data is protected with advanced encryption and privacy-preserving technology.',
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Instant Verification',
      description: 'Real-time certificate verification for employers and institutions worldwide.',
    },
  ];

  const userTypes = [
    {
      icon: <GraduationCap className="w-12 h-12" />,
      title: 'Universities',
      description: 'Issue tamper-proof digital certificates and manage your credentials ecosystem.',
      link: '/admin',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: <Users className="w-12 h-12" />,
      title: 'Students',
      description: 'Receive, store, and share your verified academic credentials securely.',
      link: '/student',
      color: 'from-green-500 to-teal-500',
    },
    {
      icon: <Search className="w-12 h-12" />,
      title: 'Recruiters',
      description: 'Instantly verify candidate credentials with cryptographic certainty.',
      link: '/verify',
      color: 'from-purple-500 to-pink-500',
    },
  ];

  const stats = [
    { number: '1000+', label: 'Certificates Issued' },
    { number: '50+', label: 'Universities' },
    { number: '10K+', label: 'Verifications' },
    { number: '99.9%', label: 'Uptime' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.h1
              className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              The Future of
              <span className="text-gradient block mt-2">
                Academic Credentials
              </span>
            </motion.h1>

            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Secure, verifiable, and tamper-proof academic certificates powered by blockchain technology. 
              Empowering universities, students, and employers with trusted digital credentials.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <Link
                to="/verify"
                className="flex items-center space-x-2 px-8 py-4 glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 text-lg font-medium"
              >
                <span>Verify Certificate</span>
                <ArrowRight className="w-5 h-5" />
              </Link>

              <Link
                to="/admin"
                className="flex items-center space-x-2 px-8 py-4 glass-button text-lg font-medium"
              >
                <span>For Universities</span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary-500/20 to-accent-500/20 rounded-full blur-3xl -z-10" />
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className="text-3xl lg:text-4xl font-bold text-gradient mb-2">
                  {stat.number}
                </div>
                <div className="text-sm opacity-70">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* User Types Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Built for Everyone in Education
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Whether you're issuing, receiving, or verifying credentials, 
              Credify provides the tools you need.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {userTypes.map((userType, index) => (
              <motion.div
                key={userType.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
              >
                <Link to={userType.link}>
                  <GlassCard className="h-full group">
                    <div className="text-center">
                      <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${userType.color} mb-6`}>
                        <div className="text-white">
                          {userType.icon}
                        </div>
                      </div>

                      <h3 className="text-xl font-semibold mb-4">
                        {userType.title}
                      </h3>

                      <p className="text-gray-600 dark:text-gray-300 mb-6">
                        {userType.description}
                      </p>

                      <div className="inline-flex items-center space-x-2 text-primary-400 group-hover:text-primary-300 transition-colors">
                        <span className="font-medium">Get Started</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </GlassCard>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Why Choose Credify?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Advanced blockchain technology meets intuitive design for the ultimate 
              credential verification experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <GlassCard className="text-center h-full">
                  <div className="text-primary-400 mb-4 flex justify-center">
                    {feature.icon}
                  </div>

                  <h3 className="text-lg font-semibold mb-3">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {feature.description}
                  </p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Simple, secure, and transparent credential management in three steps.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'University Issues',
                description: 'Authorized universities mint NFT certificates with cryptographic hashes and store them on the blockchain.',
              },
              {
                step: '02',
                title: 'Student Receives',
                description: 'Students receive their certificate hash and can share it securely with employers or other institutions.',
              },
              {
                step: '03',
                title: 'Instant Verification',
                description: 'Anyone can verify the authenticity of a certificate using just the hash - no need to contact the university.',
              },
            ].map((step, index) => (
              <motion.div
                key={step.step}
                className="text-center"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 text-white font-bold text-xl mb-6">
                  {step.step}
                </div>

                <h3 className="text-xl font-semibold mb-4">
                  {step.title}
                </h3>

                <p className="text-gray-600 dark:text-gray-300">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <GlassCard className="bg-gradient-to-br from-primary-500/10 to-accent-500/10">
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                Ready to Get Started?
              </h2>

              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
                Join the future of academic credentials. Secure, verifiable, and trusted by institutions worldwide.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link
                  to="/admin"
                  className="flex items-center space-x-2 px-8 py-4 glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 text-lg font-medium"
                >
                  <span>Start Issuing</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <Link
                  to="/verify"
                  className="flex items-center space-x-2 px-8 py-4 glass-button text-lg font-medium"
                >
                  <span>Verify Certificate</span>
                </Link>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;