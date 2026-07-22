import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette — "work-made-easy": trustworthy blue → teal with a "done" green.
        brand: {
          blue: '#2563EB',
          teal: '#0D9488',
          green: '#22C55E',
        },
        // Legacy aliases (kept so existing genie-* utilities keep working, now re-mapped
        // to the new palette). Prefer brand-* in new code.
        genie: {
          violet: '#2563EB',
          magenta: '#0D9488',
          gold: '#22C55E',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(120deg, #2563EB 0%, #0D9488 100%)',
        'genie-gradient': 'linear-gradient(120deg, #2563EB 0%, #0D9488 100%)',
      },
      boxShadow: {
        glow: '0 8px 40px -8px rgba(37, 99, 235, 0.45)',
      },
      screens: {
        xs: '360px',
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
