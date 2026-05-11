import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg:               'rgb(var(--bg) / <alpha-value>)',
        'surface-1':      'rgb(var(--surface-1) / <alpha-value>)',
        'surface-2':      'rgb(var(--surface-2) / <alpha-value>)',
        'text-primary':   'rgb(var(--text-primary) / <alpha-value>)',
        'text-secondary': 'rgb(var(--text-secondary) / <alpha-value>)',
        'text-tertiary':  'rgb(var(--text-tertiary) / <alpha-value>)',
        vermilion:        'rgb(var(--vermilion) / <alpha-value>)',
        'vermilion-d':    'rgb(var(--vermilion-d) / <alpha-value>)',
        'vermilion-l':    'rgb(var(--vermilion-l) / <alpha-value>)',
        gold:             'rgb(var(--gold) / <alpha-value>)',
        matcha:           'rgb(var(--matcha) / <alpha-value>)',
        indigo:           'rgb(var(--indigo) / <alpha-value>)',
        sakura:           'rgb(var(--sakura) / <alpha-value>)',
        border:           'rgb(var(--border) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['"Shippori Mincho"', '"Noto Serif JP"', 'Georgia', 'serif'],
        sans:  ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        jp:    ['"Noto Serif JP"', '"Shippori Mincho"', 'serif'],
        mono:  ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        'xs':  '6px', 'sm':  '10px', 'md':  '16px',
        'lg':  '24px', 'xl':  '32px', '2xl': '44px',
      },
      boxShadow: {
        paper: '0 1px 2px rgba(26,24,20,0.04), 0 8px 24px -12px rgba(26,24,20,0.18)',
        card:  '0 1px 2px rgba(26,24,20,0.05), 0 16px 36px -18px rgba(26,24,20,0.28)',
        lift:  '0 4px 12px rgba(26,24,20,0.08), 0 32px 60px -24px rgba(26,24,20,0.40)',
        deep:  '0 24px 60px -12px rgba(26,24,20,0.55)',
      },
      keyframes: {
        'fade-up':    { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'line-rise':  { '0%': { opacity: '0', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'dot-glow':   { '0%,100%': { boxShadow: '0 0 0 0 rgb(var(--matcha) / 0.6)' }, '50%': { boxShadow: '0 0 0 6px rgb(var(--matcha) / 0)' } },
        'spin-slow':  { to: { transform: 'rotate(360deg)' } },
        'shimmer':    { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      animation: {
        'fade-up':   'fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both',
        'line-rise': 'line-rise 0.8s cubic-bezier(0.22,1,0.36,1) both',
        'dot-glow':  'dot-glow 2s infinite',
        'spin-slow': 'spin-slow 60s linear infinite',
        'shimmer':   'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      addUtilities({
        '.pb-safe': { paddingBottom: 'env(safe-area-inset-bottom)' },
        '.pt-safe': { paddingTop: 'env(safe-area-inset-top)' },
        '.pl-safe': { paddingLeft: 'env(safe-area-inset-left)' },
        '.pr-safe': { paddingRight: 'env(safe-area-inset-right)' },
      });
    }),
  ],
} satisfies Config;
