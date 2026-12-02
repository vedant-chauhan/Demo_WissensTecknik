/** @type {import('tailwindcss').Config} */
const c = (v) => `rgb(var(--${v}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' } },
    extend: {
      colors: {
        bg: c('bg'),
        surface: c('surface'),
        'surface-2': c('surface-2'),
        fg: c('fg'),
        muted: c('muted'),
        line: c('line'),
        brand: c('brand'),
        violet: c('violet'),
        accent: c('accent'),
        'accent-ink': c('accent-ink'),
        warn: c('warn'),
        'warn-ink': c('warn-ink'),
        danger: c('danger'),
        'series-1': c('series-1'),
        'series-2': c('series-2'),
        'series-3': c('series-3'),
        ink: {
          950: '#070A16',
          900: '#0B1022',
          800: '#121935',
          700: '#1C2448',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans Variable"', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'display-xl': ['clamp(3.25rem, 8.4vw, 6.75rem)', { lineHeight: '0.95', letterSpacing: '-0.045em' }],
        'display-lg': ['clamp(2.5rem, 5.6vw, 4.5rem)', { lineHeight: '1', letterSpacing: '-0.04em' }],
        'display-md': ['clamp(2rem, 3.6vw, 3rem)', { lineHeight: '1.05', letterSpacing: '-0.035em' }],
        'display-sm': ['clamp(1.5rem, 2.4vw, 2rem)', { lineHeight: '1.15', letterSpacing: '-0.03em' }],
      },
      maxWidth: { content: '1240px' },
      opacity: { 3: '0.03', 4: '0.04', 6: '0.06', 8: '0.08', 12: '0.12', 14: '0.14', 18: '0.18' },
      spacing: { 13: '3.25rem', 15: '3.75rem', 18: '4.5rem' },
      borderRadius: { '4xl': '2rem' },
      boxShadow: {
        card: '0 1px 2px rgb(10 14 31 / 0.04), 0 4px 16px -4px rgb(10 14 31 / 0.06)',
        lift: '0 2px 4px rgb(10 14 31 / 0.04), 0 24px 48px -16px rgb(10 14 31 / 0.18)',
        glow: '0 0 0 1px rgb(var(--brand) / 0.35), 0 12px 40px -8px rgb(var(--brand) / 0.45)',
        'inner-hi': 'inset 0 1px 0 0 rgb(255 255 255 / 0.06)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(.16,1,.3,1)',
        'in-out': 'cubic-bezier(.65,0,.35,1)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '0.6' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        caret: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } },
      },
      animation: {
        'pulse-ring': 'pulse-ring 1.8s cubic-bezier(.16,1,.3,1) infinite',
        marquee: 'marquee 40s linear infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        caret: 'caret 1s steps(1) infinite',
      },
    },
  },
  plugins: [],
}
