/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts,scss}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'bg-void':     '#080c14',
        'bg-deep':     '#0d1220',
        'bg-surface':  '#111827',
        'bg-elevated': '#1a2235',
        'accent-cyan':    '#00e5ff',
        'accent-violet':  '#7c3aed',
        'accent-emerald': '#10b981',
        'accent-amber':   '#f59e0b',
        'accent-rose':    '#f43f5e',
        'text-primary':   '#f0f4ff',
        'text-secondary': '#8892a4',
        'text-muted':     '#4b5563',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body:    ['DM Sans', 'sans-serif'],
        mono:    ['Fira Code', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-glass': 'linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
      },
      backdropBlur: {
        'xs': '2px',
      },
      animation: {
        'fade-in':    'fadeIn 0.5s ease both',
        'fade-up':    'fadeUp 0.5s ease both',
        'slide-in':   'slideIn 0.3s ease both',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float':      'float 6s ease-in-out infinite',
        'shimmer':    'shimmer 2s linear infinite',
        'spin-slow':  'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn:   { from: { opacity: '0' }, to: { opacity: '1' } },
        fadeUp:   { from: { opacity: '0', transform: 'translateY(24px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideIn:  { from: { opacity: '0', transform: 'translateX(40px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        pulseGlow:{ '0%,100%': { opacity: '1' }, '50%': { opacity: '.6' } },
        float:    { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        shimmer:  { '0%': { backgroundPosition: '200% 0' }, '100%': { backgroundPosition: '-200% 0' } },
      },
      boxShadow: {
        'glow-cyan':   '0 0 40px rgba(0, 229, 255, 0.15)',
        'glow-violet': '0 0 40px rgba(124, 58, 237, 0.20)',
        'card':        '0 4px 24px rgba(0, 0, 0, 0.4)',
        'glass':       'inset 0 1px 0 rgba(255,255,255,0.05)',
      },
      borderRadius: {
        'xl2': '20px',
        'xl3': '28px',
      },
    },
  },
  plugins: [],
}
