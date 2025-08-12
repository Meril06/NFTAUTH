import React from 'react';
import { Heart, Github, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="glass border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-lg font-bold text-gradient mb-3">
              Credify
            </h3>
            <p className="text-sm opacity-70 mb-4 max-w-md">
              Secure, verifiable academic credentials powered by blockchain technology. 
              Empowering universities, students, and employers with trusted certification.
            </p>
            <div className="flex items-center space-x-4">
              <a
                href="https://github.com/credify"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 glass-button rounded-lg hover:text-primary-400 transition-colors"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com/credify"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 glass-button rounded-lg hover:text-primary-400 transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold mb-3">Product</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li>
                <a href="#" className="hover:text-primary-400 transition-colors">
                  For Universities
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-400 transition-colors">
                  For Students
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-400 transition-colors">
                  For Recruiters
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-400 transition-colors">
                  API Documentation
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-3">Support</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li>
                <a href="#" className="hover:text-primary-400 transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-400 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-400 transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-400 transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-white/10 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm opacity-60 mb-4 md:mb-0">
            © 2024 Credify Team. All rights reserved.
          </p>
          
          <div className="flex items-center space-x-2 text-sm opacity-60">
            <span>Made with</span>
            <Heart className="w-4 h-4 text-red-400" />
            <span>for secure education</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;