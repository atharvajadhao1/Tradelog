/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        surface: {
          DEFAULT: 'rgb(var(--bg-surface) / <alpha-value>)',
          elevated: 'rgb(var(--bg-elevated) / <alpha-value>)',
          subtle: 'rgb(var(--bg-subtle) / <alpha-value>)',
          canvas: 'rgb(var(--bg-canvas) / <alpha-value>)',
        },
        line: 'rgb(var(--border-line) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--text-primary) / <alpha-value>)',
          secondary: 'rgb(var(--text-secondary) / <alpha-value>)',
          muted: 'rgb(var(--text-muted) / <alpha-value>)',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
        profit: {
          DEFAULT: '#10b981',
          soft: 'rgb(16 185 129 / 0.12)',
        },
        loss: {
          DEFAULT: '#f43f5e',
          soft: 'rgb(244 63 94 / 0.12)',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(0, 0, 0, 0.08), 0 8px 24px -16px rgba(0, 0, 0, 0.35)',
        glow: '0 0 0 1px rgb(var(--border-line) / 0.6), 0 12px 32px -12px rgba(99, 102, 241, 0.25)',
      },
    },
  },
  plugins: [],
};
