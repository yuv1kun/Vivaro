/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary Clinical Palette
        'deep-charcoal': '#263238',
        'neon-teal': '#26a69a',
        'soft-teal': '#80cbc4',
        'clinical-white': '#fafafa',
        'soft-grey': '#eceff1',
        'neutral-grey': '#37474f',
        'text-secondary': '#607d8b',
        
        // Alert & Status Palette
        'critical-red': '#ff1744',
        'warning-orange': '#ff8a65',
        'success-green': '#4caf50',
        'info-blue': '#2979ff',
        
        // Chart Colors (ICU Monitor Style)
        'chart-heart': '#ff5252',
        'chart-respiratory': '#76ff03',
        'chart-oxygen': '#00b0ff',
        'chart-labs': '#ffea00',
        'chart-interventions': '#e040fb',
        'chart-cyan': '#00e5ff',
      },
      fontFamily: {
        sans: ['Inter', 'Source Sans Pro', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Roboto Mono', 'monospace'],
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0,0,0,0.08)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.12)',
        'modal': '0 8px 32px rgba(0,0,0,0.24)',
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
