import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, AlertTriangle } from 'lucide-react';

import GlassCard from '../components/GlassCard';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center py-20">
      <div className="max-w-md w-full mx-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <GlassCard className="text-center">
            {/* 404 Illustration */}
            <div className="mb-8">
              <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-red-500 to-pink-500 mb-6">
                <AlertTriangle className="w-12 h-12 text-white" />
              </div>
              
              <h1 className="text-6xl font-bold text-gradient mb-4">
                404
              </h1>
              
              <h2 className="text-2xl font-semibold mb-4">
                Page Not Found
              </h2>
              
              <p className="text-gray-600 dark:text-gray-300 mb-8">
                The page you're looking for doesn't exist or has been moved. 
                Don't worry, let's get you back on track.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/"
                className="flex items-center justify-center space-x-2 px-6 py-3 glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30"
              >
                <Home className="w-5 h-5" />
                <span>Go Home</span>
              </Link>

              <Link
                to="/verify"
                className="flex items-center justify-center space-x-2 px-6 py-3 glass-button"
              >
                <Search className="w-5 h-5" />
                <span>Verify Certificate</span>
              </Link>
            </div>

            {/* Helpful Links */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <h3 className="text-sm font-medium mb-4 opacity-70">
                Or try these pages:
              </h3>
              
              <div className="grid grid-cols-2 gap-2 text-sm">
                <Link
                  to="/admin"
                  className="text-primary-400 hover:text-primary-300 transition-colors"
                >
                  Universities
                </Link>
                <Link
                  to="/student"
                  className="text-primary-400 hover:text-primary-300 transition-colors"
                >
                  Students
                </Link>
                <Link
                  to="/verify"
                  className="text-primary-400 hover:text-primary-300 transition-colors"
                >
                  Verify
                </Link>
                <Link
                  to="/"
                  className="text-primary-400 hover:text-primary-300 transition-colors"
                >
                  Home
                </Link>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default NotFound;