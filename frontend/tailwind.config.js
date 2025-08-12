/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter Variable', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Light theme colors
        light: {
          bg: '#f6f8fb',
          'bg-secondary': '#f3f7fa',
          surface: 'rgba(255, 255, 255, 0.55)',
          'surface-hover': 'rgba(255, 255, 255, 0.75)',
          border: 'rgba(255, 255, 255, 0.2)',
          text: '#1f2937',
          'text-secondary': '#6b7280',
          'text-muted': '#9ca3af'
        },
        // Dark theme colors  
        dark: {
          bg: '#060814',
          'bg-secondary': '#0b1020',
          surface: 'rgba(255, 255, 255, 0.06)',
          'surface-hover': 'rgba(255, 255, 255, 0.12)',
          border: 'rgba(255, 255, 255, 0.1)',
          text: '#f9fafb',
          'text-secondary': '#d1d5db',
          'text-muted': '#9ca3af'
        },
        // Brand colors
        primary: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a'
        },
        accent: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7c3aed',
          800: '#6b21a8',
          900: '#581c87'
        }
      },
      backdropBlur: {
        'glass': '12px'
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-glow': 'pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        pulseGlow: {
          '0%, 100%': { 
            boxShadow: '0 0 5px rgba(20, 184, 166, 0.5)',
            transform: 'scale(1)'
          },
          '50%': { 
            boxShadow: '0 0 20px rgba(20, 184, 166, 0.8)',
            transform: 'scale(1.02)'
          }
        }
      }
    },
  },
  plugins: [],
};