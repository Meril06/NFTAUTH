import React from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  headerActions?: React.ReactNode;
  title?: string;
  subtitle?: string;
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  hover = true,
  padding = 'md',
  headerActions,
  title,
  subtitle,
}) => {
  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
  };

  return (
    <motion.div
      className={`glass-card ${hover ? 'glass-hover cursor-pointer' : ''} ${paddingClasses[padding]} ${className}`}
      whileHover={hover ? { y: -4 } : {}}
      transition={{ duration: 0.2 }}
    >
      {/* Header Section */}
      {(title || headerActions) && (
        <div className="flex justify-between items-start mb-6">
          <div>
            {title && (
              <h3 className="text-xl font-semibold mb-1">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm opacity-70">
                {subtitle}
              </p>
            )}
          </div>
          {headerActions && (
            <div className="flex items-center space-x-2">
              {headerActions}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      {children}
    </motion.div>
  );
};

export default GlassCard;