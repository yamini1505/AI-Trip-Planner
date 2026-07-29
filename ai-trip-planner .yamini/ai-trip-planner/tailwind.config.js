/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        harbor: {
          950: 'rgba(var(--site-text), <alpha-value>)',
          900: 'rgba(var(--hero-heading), <alpha-value>)',
          700: 'rgba(var(--hero-subtitle), <alpha-value>)',
          500: 'rgba(var(--hero-description), <alpha-value>)',
        },
        sand: {
          50: 'rgba(var(--site-bg), <alpha-value>)',
          100: 'rgba(var(--sky-top), <alpha-value>)',
          200: 'rgba(var(--hero-selection), <alpha-value>)',
        },
        coral: {
          400: 'rgba(var(--hero-accent), <alpha-value>)',
          500: 'rgba(var(--hero-accent), <alpha-value>)',
          600: 'rgba(var(--hero-accent), <alpha-value>)',
        },
        visited: 'var(--visited-color)',
        sky: {
          main: 'rgba(var(--sky-main), <alpha-value>)',
          top: 'rgba(var(--sky-top), <alpha-value>)',
          bottom: 'rgba(var(--sky-bottom), <alpha-value>)',
        },
        hero: {
          heading: 'rgba(var(--hero-heading), <alpha-value>)',
          subtitle: 'rgba(var(--hero-subtitle), <alpha-value>)',
          description: 'rgba(var(--hero-description), <alpha-value>)',
          accent: 'rgba(var(--hero-accent), <alpha-value>)',
          buttonBg: 'rgba(var(--hero-button-bg), <alpha-value>)',
          buttonHover: 'rgba(var(--hero-button-hover), <alpha-value>)',
          buttonText: 'rgba(var(--hero-button-text), <alpha-value>)',
        },
        toggle: {
          bg: 'var(--toggle-bg)',
          border: 'var(--toggle-border)',
          icon: 'var(--toggle-icon)',
        },
        glass: {
          bg: 'var(--glass-card-bg)',
          border: 'var(--glass-card-border)',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(11, 32, 39, 0.06), 0 10px 28px -10px rgba(11, 32, 39, 0.22)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
      },
    },
  },
  plugins: [],
};
