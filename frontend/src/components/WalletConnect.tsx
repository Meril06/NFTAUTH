import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wallet, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

import { web3Service } from '../lib/web3';
import Modal from './Modal';

interface WalletConnectProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (address: string) => void;
}

const WalletConnect: React.FC<WalletConnectProps> = ({
  isOpen,
  onClose,
  onConnect,
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStep, setConnectionStep] = useState<'wallet' | 'network' | 'success'>('wallet');

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    
    try {
      // Step 1: Connect to MetaMask
      setConnectionStep('wallet');
      await new Promise(resolve => setTimeout(resolve, 1000)); // UI feedback delay
      
      const address = await web3Service.connectWallet();
      
      // Step 2: Switch to Hardhat network
      setConnectionStep('network');
      await new Promise(resolve => setTimeout(resolve, 1000)); // UI feedback delay
      
      await web3Service.switchToHardhatNetwork();
      
      // Step 3: Success
      setConnectionStep('success');
      await new Promise(resolve => setTimeout(resolve, 1500)); // Show success state
      
      onConnect(address);
      
    } catch (error: any) {
      console.error('Wallet connection failed:', error);
      
      if (error.message.includes('MetaMask is not installed')) {
        toast.error('Please install MetaMask to continue');
      } else if (error.code === 4001) {
        toast.error('Connection rejected by user');
      } else {
        toast.error('Failed to connect wallet: ' + error.message);
      }
      
      setConnectionStep('wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  const connectionSteps = {
    wallet: {
      title: 'Connect Your Wallet',
      description: 'Connect with MetaMask to start using Credify',
      icon: <Wallet className="w-12 h-12 text-primary-500" />,
      action: 'Connect MetaMask'
    },
    network: {
      title: 'Switch Network',
      description: 'Switching to Hardhat local network...',
      icon: <div className="w-12 h-12 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />,
      action: 'Switching Network...'
    },
    success: {
      title: 'Connected Successfully!',
      description: 'Your wallet is now connected to Credify',
      icon: <CheckCircle className="w-12 h-12 text-green-500" />,
      action: 'Connected'
    }
  };

  const currentStep = connectionSteps[connectionStep];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Wallet Connection</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            disabled={isConnecting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={connectionStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            {/* Icon */}
            <div className="flex justify-center mb-6">
              {currentStep.icon}
            </div>

            {/* Title */}
            <h3 className="text-xl font-semibold mb-2">
              {currentStep.title}
            </h3>

            {/* Description */}
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              {currentStep.description}
            </p>

            {/* Action Button */}
            {connectionStep === 'wallet' && (
              <button
                onClick={handleConnectWallet}
                disabled={isConnecting}
                className="w-full glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {currentStep.action}
              </button>
            )}

            {connectionStep === 'network' && (
              <div className="text-primary-400 font-medium">
                {currentStep.action}
              </div>
            )}

            {connectionStep === 'success' && (
              <div className="text-green-500 font-medium">
                {currentStep.action}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Info Box */}
        <div className="mt-8 p-4 glass rounded-lg border border-blue-200/20">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <p className="font-medium text-blue-400 mb-1">Demo Environment</p>
              <p>
                This demo uses a local Hardhat network. MetaMask will automatically
                add the network configuration when you connect.
              </p>
            </div>
          </div>
        </div>

        {/* Troubleshooting */}
        <details className="mt-4">
          <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            Having trouble connecting?
          </summary>
          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400 space-y-2">
            <p>• Make sure MetaMask is installed and unlocked</p>
            <p>• Try refreshing the page if connection fails</p>
            <p>• Ensure you're using a supported browser (Chrome, Firefox, Edge)</p>
          </div>
        </details>
      </div>
    </Modal>
  );
};

export default WalletConnect;