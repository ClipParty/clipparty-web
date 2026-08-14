import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0A10',
        panel: '#14141F',
        panel2: '#1B1B29',
        line: '#2A2A3D',
        ink: '#F2F0FF',
        'ink-dim': '#8A87A6',
        pink: '#FF3D81',
        cyan: '#35F0C8',
        violet: '#7C5CFF',
        amber: '#FFC93D',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(255, 61, 129, 0.45)',
        'glow-cyan': '0 0 40px -10px rgba(53, 240, 200, 0.45)',
      },
      backgroundImage: {
        scanlines:
          'repeating-linear-gradient(180deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 3px)',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        dockIn: {
          '0%': { transform: 'translateY(12px) scale(0.9)', opacity: '0' },
          '100%': { transform: 'translateY(0) scale(1)', opacity: '1' },
        },
      },
      animation: {
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
        dockIn: 'dockIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
