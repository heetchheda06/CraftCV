import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          page: 'var(--bg-page)',
          surface: 'var(--bg-surface)',
          subtle: 'var(--bg-subtle)',
          preview: 'var(--bg-canvas)',
        },
        hairline: {
          DEFAULT: 'var(--border-hairline)',
          strong: 'var(--border-strong)',
        },
        ink: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          subtle: 'var(--text-subtle)',
        },
        accent: {
          DEFAULT: 'var(--accent-primary)',
          hover: 'var(--accent-primary-hover)',
          tint: 'var(--accent-tint)',
          teal: 'var(--accent-teal)',
        },
      },
      fontFamily: {
        sans: ['var(--font-ui)'],
        display: ['var(--font-display)'],
      },
      fontSize: {
        label: ['0.75rem', { lineHeight: '1.35', fontWeight: '500' }], // 12px
        caption: ['0.8125rem', { lineHeight: '1.4', fontWeight: '400' }], // 13px
        body: ['0.875rem', { lineHeight: '1.5', fontWeight: '400' }], // 14px
        section: ['1rem', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '600' }], // 16px
        'section-lg': ['1.125rem', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '600' }], // 18px
        page: ['1.5rem', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '600' }], // 24px
        'page-lg': ['1.75rem', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '600' }], // 28px
        'hero-sm': ['1.875rem', { lineHeight: '1.15', letterSpacing: '-0.01em', fontWeight: '600' }], // 30px
        hero: ['2.75rem', { lineHeight: '1.12', letterSpacing: '-0.015em', fontWeight: '600' }], // 44px
      },
      spacing: {
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '14': '56px',
        '16': '64px',
        '20': '80px',
        '24': '96px',
      },
      borderRadius: {
        control: '8px',
        card: '12px',
      },
      maxWidth: {
        app: '1200px',
        prose: '65ch',
      },
      transitionDuration: {
        ui: '175ms',
      },
      boxShadow: {
        'glass-3d': '0 14px 40px -14px rgba(79, 70, 229, 0.2)',
        'glow-indigo': '0 24px 60px -12px rgba(79, 70, 229, 0.35)',
        'paper-float': '0 30px 60px -20px rgba(99, 102, 241, 0.35)',
      },
      keyframes: {
        shimmer: {
          '0%': { opacity: '0.55' },
          '50%': { opacity: '1' },
          '100%': { opacity: '0.55' },
        },
      },
      animation: {
        shimmer: 'shimmer 2.2s ease-in-out infinite',
      },
    },
  },
};

export default config;
