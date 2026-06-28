import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B1220',
        navy: '#0E2A47',
        cobalt: '#2563EB',
        cyan: '#0EA5E9',
        mint: '#10B981',
        brandAmber: '#F59E0B',
        danger: '#EF4444',
        slatePanel: '#F6F8FB'
      },
      boxShadow: {
        soft: '0 18px 45px rgba(15, 23, 42, 0.08)'
      }
    }
  },
  plugins: []
};

export default config;
