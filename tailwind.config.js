/** @type {import('tailwindcss').Config} */
const c = (v) => `rgb(var(--${v}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // theme-aware (re-scoped by [data-theme])
        bg: c('bg'),
        surface: c('surface'),
        'surface-2': c('surface-2'),
        fg: c('fg'),
        muted: c('muted'),
        line: c('line'),
        brand: c('brand'),
        accent: c('accent'),
        'accent-ink': c('accent-ink'),
        violet: c('violet'),
        warn: c('warn'),
        'warn-ink': c('warn-ink'),
        danger: c('danger'),
        // fixed palette
        ink: { DEFAULT: '#0A0A0C', 2: '#141418', 3: '#1E1E24', 950: '#060607' },
        paper: { DEFAULT: '#F2EEE6', 2: '#E8E2D6', 3: '#DCD4C5' },
        electric: { DEFAULT: '#3D5BFF', soft: '#7D92FF', deep: '#1E33C9' },
        mint: { DEFAULT: '#2EE6A6', deep: '#067A58' },
        lilac: '#B9A6FF',
        sun: '#FFB547',
        flare: '#FF5B37',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        mega: ['clamp(4rem, 15vw, 15rem)', { lineHeight: '0.82', letterSpacing: '-0.055em' }],
        giant: ['clamp(3.25rem, 10vw, 10rem)', { lineHeight: '0.86', letterSpacing: '-0.05em' }],
        huge: ['clamp(2.75rem, 7vw, 7rem)', { lineHeight: '0.9', letterSpacing: '-0.045em' }],
        big: ['clamp(2.25rem, 4.6vw, 4.5rem)', { lineHeight: '0.95', letterSpacing: '-0.04em' }],
        lead: ['clamp(1.375rem, 2.4vw, 2.25rem)', { lineHeight: '1.12', letterSpacing: '-0.025em' }],
      },
      opacity: { 3: '0.03', 4: '0.04', 6: '0.06', 8: '0.08', 12: '0.12', 14: '0.14', 18: '0.18' },
      spacing: { 13: '3.25rem', 15: '3.75rem', 18: '4.5rem', 30: '7.5rem', 34: '8.5rem', 40: '10rem' },
      borderRadius: { '4xl': '2rem', '5xl': '2.5rem' },
      boxShadow: {
        card: '0 1px 2px rgb(10 10 12 / 0.05), 0 8px 24px -8px rgb(10 10 12 / 0.12)',
        lift: '0 2px 4px rgb(10 10 12 / 0.06), 0 32px 64px -24px rgb(10 10 12 / 0.35)',
        glow: '0 0 0 1px rgb(61 91 255 / 0.4), 0 20px 60px -10px rgb(61 91 255 / 0.55)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(.16,1,.3,1)',
        'in-out': 'cubic-bezier(.76,0,.24,1)',
        expo: 'cubic-bezier(.19,1,.22,1)',
      },
      keyframes: {
        'pulse-ring': { '0%': { transform: 'scale(1)', opacity: '0.6' }, '100%': { transform: 'scale(2.4)', opacity: '0' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'marquee-y': { from: { transform: 'translateY(0)' }, to: { transform: 'translateY(-50%)' } },
        spin: { to: { transform: 'rotate(360deg)' } },
        caret: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        blob: {
          '0%,100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(8%,-6%) scale(1.12)' },
          '66%': { transform: 'translate(-6%,8%) scale(0.92)' },
        },
        eq: { '0%,100%': { transform: 'scaleY(0.25)' }, '50%': { transform: 'scaleY(1)' } },
      },
      animation: {
        'pulse-ring': 'pulse-ring 1.8s cubic-bezier(.16,1,.3,1) infinite',
        marquee: 'marquee 40s linear infinite',
        'marquee-y': 'marquee-y 40s linear infinite',
        'spin-slow': 'spin 14s linear infinite',
        caret: 'caret 1s steps(1) infinite',
        float: 'float 6s ease-in-out infinite',
        blob: 'blob 14s ease-in-out infinite',
        eq: 'eq 1.1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
