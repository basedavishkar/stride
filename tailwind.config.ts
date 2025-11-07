import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        fg: 'var(--fg)',
        muted: 'var(--muted)',
        border: 'var(--border)',
        brand: {
          purple: 'var(--brand-purple)',
          green: 'var(--brand-green)',
          gold: 'var(--brand-gold)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-nunito)', 'Nunito', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '14px',
        lg: '12px',
        md: '10px',
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        card: '0 8px 18px rgba(17, 24, 39, 0.06)',
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(.98)' },
          '50%': { transform: 'scale(1.02)' },
          '100%': { transform: 'scale(1)' },
        },
        progress: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '40px 0' },
        },
        fly: {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(-16px)', opacity: '0' },
        },
        flame: {
          '0%': { transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgba(242,210,114,0))' },
          '50%': { transform: 'scale(1.06)', filter: 'drop-shadow(0 0 16px rgba(242,210,114,.6))' },
          '100%': { transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgba(242,210,114,0))' },
        },
        swirl: {
          '0%': { transform: 'translate(0,0) rotate(0deg) scale(.9)', opacity: '1' },
          '70%': { transform: 'translate(-14px,-26px) rotate(540deg) scale(1.1)', opacity: '.95' },
          '100%': { transform: 'translate(0,-60px) rotate(900deg) scale(.9)', opacity: '0' },
        },
        flip: {
          '0%': { transform: 'rotateY(0deg)' },
          '50%': { transform: 'rotateY(180deg)' },
          '100%': { transform: 'rotateY(360deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        liquid: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '120px 0' },
        },
        glow: {
          '0%': { filter: 'drop-shadow(0 0 0 rgba(242,210,114,0))' },
          '50%': { filter: 'drop-shadow(0 0 24px rgba(242,210,114,.6))' },
          '100%': { filter: 'drop-shadow(0 0 0 rgba(242,210,114,0))' },
        },
      },
      animation: {
        pop: 'pop .2s cubic-bezier(.2,.7,.4,1) both',
        progress: 'progress 1s linear infinite',
        fly: 'fly .9s ease-out forwards',
        flame: 'flame 1.6s ease-in-out infinite',
        swirl: 'swirl 1s ease-out forwards',
        flip: 'flip .7s ease-in-out both',
        shimmer: 'shimmer 2.2s ease-in-out infinite',
        liquid: 'liquid 1.6s linear infinite',
        glow: 'glow 1.6s ease-in-out 2',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float-coin': 'float-coin 4s ease-in-out infinite',
        'money-rain': 'money-rain 3s linear forwards',
      },
    },
  },
  plugins: [],
}
export default config
