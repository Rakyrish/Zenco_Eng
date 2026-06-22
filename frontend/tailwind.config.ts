import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './features/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ── Zenco Brand ───────────────────────────────────────
        primary: {
          DEFAULT: '#0B2240',
          50:  '#F0F4F8',
          100: '#D9E2EC',
          200: '#BCCCDC',
          300: '#9FB3C8',
          400: '#829AB1',
          500: '#0B2240',
          600: '#091B33',
          700: '#071526',
          800: '#050E1A',
          900: '#03070D',
        },
        accent: {
          DEFAULT: '#E5C118',
          50:  '#FEFDF3',
          100: '#FAF6D1',
          200: '#F4ECA3',
          300: '#EEE275',
          400: '#E8D847',
          500: '#E5C118',
          600: '#BBA013',
          700: '#917F0E',
          800: '#675D0A',
          900: '#3D3B05',
        },
        // ── UI Surfaces ───────────────────────────────────────
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#0A0F1C',
          card: '#FFFFFF',
          'card-dark': '#1A2234',
          elevated: '#F8FAFC',
          'elevated-dark': '#202B3F',
          border: '#E2E8F0',
          'border-dark': '#2F3B52',
        },
        gray: {
          150: '#EEF2F7',
          250: '#DCE3EC',
          450: '#64748B',
          550: '#475569',
          650: '#334155',
          850: '#202B3F',
          905: '#1A2234',
        },
      },

      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'sans-serif'],
        display: ['var(--font-inter)', 'Inter', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'JetBrains Mono', 'monospace'],
      },

      fontSize: {
        'display-2xl': ['4.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display-xl':  ['3.75rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display-lg':  ['3rem',    { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'display-md':  ['2.25rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'display-sm':  ['1.875rem', { lineHeight: '1.25' }],
      },

      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
        '144': '36rem',
      },

      borderRadius: {
        '4xl': '2rem',
      },

      boxShadow: {
        'glow-primary': '0 0 30px rgba(11, 34, 64, 0.15)',
        'glow-accent':  '0 0 30px rgba(229, 193, 24, 0.28)',
        'card':  '0 1px 2px rgba(15,23,42,0.04), 0 10px 30px rgba(15,23,42,0.06)',
        'card-hover': '0 12px 26px rgba(15,23,42,0.10), 0 24px 60px rgba(15,23,42,0.08)',
        'card-dark': '0 18px 44px rgba(0,0,0,0.24)',
        'card-dark-hover': '0 24px 70px rgba(0,0,0,0.38)',
        'xl':    '0 8px 30px rgba(0,0,0,0.12)',
        'inner-glow': 'inset 0 1px 0 rgba(255,255,255,0.1)',
      },

      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-primary': 'linear-gradient(135deg, #0B2240 0%, #14325c 50%, #0B2240 100%)',
        'gradient-hero': 'linear-gradient(135deg, #051020 0%, #0B2240 40%, #102A45 100%)',
        'gradient-accent': 'linear-gradient(135deg, #E5C118 0%, #F5D33F 100%)',
        'mesh-primary': 'radial-gradient(ellipse at top left, rgba(229, 193, 24, 0.08) 0%, transparent 50%), radial-gradient(ellipse at bottom right, rgba(11, 34, 64, 0.05) 0%, transparent 50%)',
      },

      animation: {
        'fade-up':    'fadeUp 0.5s ease-out forwards',
        'fade-in':    'fadeIn 0.4s ease-out forwards',
        'slide-in':   'slideIn 0.4s ease-out forwards',
        'float':      'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'spin-slow':  'spin 8s linear infinite',
        'ticker':     'ticker 30s linear infinite',
      },

      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%':   { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(242, 108, 12, 0.2)' },
          '50%':      { boxShadow: '0 0 40px rgba(242, 108, 12, 0.4)' },
        },
        ticker: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },

      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}

export default config
