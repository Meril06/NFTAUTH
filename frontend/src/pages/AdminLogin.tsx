import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, UserPlus, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { apiService } from '../lib/api';
import GlassCard from '../components/GlassCard';

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    confirmPassword: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Login
        await apiService.adminLogin(formData.email, formData.password);
        toast.success('Login successful!');
        navigate('/dashboard');
      } else {
        // Register
        if (formData.password !== formData.confirmPassword) {
          toast.error('Passwords do not match');
          return;
        }

        await apiService.adminRegister(formData.email, formData.password, formData.name);
        toast.success('Account created successfully!');
        navigate('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.message || `${isLogin ? 'Login' : 'Registration'} failed`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleDemoLogin = async () => {
    setFormData({
      email: 'admin@credify.io',
      password: 'admin123',
      name: '',
      confirmPassword: ''
    });

    setLoading(true);
    try {
      await apiService.adminLogin('admin@credify.io', 'admin123');
      toast.success('Demo login successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Demo login failed - starting in demo mode');
      // In demo mode, just navigate
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-20">
      <div className="max-w-md w-full mx-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 mb-4">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {isLogin ? 'University Admin' : 'Create Admin Account'}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              {isLogin 
                ? 'Access your university credential dashboard' 
                : 'Set up your university admin account'
              }
            </p>
          </div>

          {/* Form */}
          <GlassCard>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name (Register only) */}
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserPlus className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                    placeholder="admin@university.edu"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-12 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password (Register only) */}
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                      placeholder="Confirm your password"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading 
                  ? `${isLogin ? 'Signing in...' : 'Creating Account...'}` 
                  : `${isLogin ? 'Sign In' : 'Create Account'}`
                }
              </button>

              {/* Demo Button */}
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="w-full glass-button py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Try Demo Account
              </button>
            </form>

            {/* Toggle */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {isLogin ? "Don't have an account?" : "Already have an account?"}
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="ml-2 text-primary-400 hover:text-primary-300 font-medium"
                >
                  {isLogin ? 'Create Account' : 'Sign In'}
                </button>
              </p>
            </div>
          </GlassCard>

          {/* Info */}
          <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            <p>🔒 Demo credentials: admin@credify.io / admin123</p>
            <p className="mt-1">This demo uses local blockchain network</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLogin;