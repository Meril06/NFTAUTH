import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  GraduationCap, 
  Sun, 
  Moon, 
  Wallet,
  Menu,
  X,
  LogOut,
  Settings
} from 'lucide-react';

import { useTheme } from '../lib/theme';
import { web3Service } from '../lib/web3';
import { apiService } from '../lib/api';
import WalletConnect from './WalletConnect';
import toast from 'react-hot-toast';

const TopNav: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    try {
      const address = await web3Service.getAccount();
      if (address) {
        setWalletAddress(address);
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
    }
  };

  const handleWalletConnect = async (address: string) => {
    setWalletAddress(address);
    setIsWalletModalOpen(false);
  };

  const handleWalletDisconnect = async () => {
    await web3Service.disconnectWallet();
    setWalletAddress('');
    apiService.logout();
  };

  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/verify', label: 'Verify' },
    { to: '/student', label: 'Students' },
    { to: '/admin', label: 'Universities' },
  ];

  return (
    <motion.nav 
      className="glass border-b border-white/10 backdrop-blur-xl sticky top-0 z-50"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient">
              Credify
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActivePath(link.to)
                    ? 'bg-primary-500/20 text-primary-400 shadow-lg'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-white/10 hover:text-primary-400'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side actions */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg glass-hover transition-all duration-200"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </button>

            {/* Wallet Section */}
            {walletAddress ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 px-4 py-2 glass-button">
                  <Wallet className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {formatAddress(walletAddress)}
                  </span>
                </button>
                
                {/* Wallet Dropdown */}
                <div className="absolute right-0 mt-2 w-48 glass rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <div className="p-2">
                    <button 
                      onClick={() => navigator.clipboard.writeText(walletAddress)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-sm flex items-center space-x-2"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Copy Address</span>
                    </button>
                    <button 
                      onClick={handleWalletDisconnect}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors text-sm flex items-center space-x-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Disconnect</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsWalletModalOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 glass-button animate-pulse-glow"
              >
                <Wallet className="w-4 h-4" />
                <span className="text-sm font-medium">Connect Wallet</span>
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg glass-hover transition-all duration-200"
              aria-label="Toggle mobile menu"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <motion.div 
          className={`md:hidden ${isMenuOpen ? 'block' : 'hidden'}`}
          initial={{ opacity: 0, height: 0 }}
          animate={{ 
            opacity: isMenuOpen ? 1 : 0, 
            height: isMenuOpen ? 'auto' : 0 
          }}
          transition={{ duration: 0.2 }}
        >
          <div className="px-2 pt-2 pb-3 space-y-1 border-t border-white/10">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`block px-3 py-2 rounded-lg text-base font-medium transition-all duration-200 ${
                  isActivePath(link.to)
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-white/10 hover:text-primary-400'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Wallet Connection Modal */}
      {isWalletModalOpen && (
        <WalletConnect
          isOpen={isWalletModalOpen}
          onClose={() => setIsWalletModalOpen(false)}
          onConnect={handleWalletConnect}
        />
      )}
    </motion.nav>
  );
};

export default TopNav;