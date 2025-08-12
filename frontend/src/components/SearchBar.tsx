import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Loader } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  loading?: boolean;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder = 'Enter certificate hash to verify...',
  loading = false,
  className = '',
}) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className={`relative ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative">
        {/* Search Icon */}
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          {loading ? (
            <Loader className="w-5 h-5 text-primary-400 animate-spin" />
          ) : (
            <Search className="w-5 h-5 text-gray-400" />
          )}
        </div>

        {/* Input Field */}
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          placeholder={placeholder}
          className="w-full pl-12 pr-4 py-4 glass rounded-2xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-base placeholder-gray-400 transition-all duration-200"
          disabled={loading}
        />

        {/* Search Button */}
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="absolute inset-y-0 right-2 px-6 my-2 glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          <span className="font-medium">
            {loading ? 'Searching...' : 'Verify'}
          </span>
        </button>
      </div>

      {/* Helpful hints */}
      <div className="mt-3 text-sm text-gray-500 dark:text-gray-400">
        <p>
          💡 Tip: Certificate hashes are typically 64-character hexadecimal strings
        </p>
      </div>
    </motion.form>
  );
};

export default SearchBar;