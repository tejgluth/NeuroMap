import type { Config } from 'tailwindcss'
import forms from '@tailwindcss/forms'

// Type sizes and line heights sit on a 4px grid; layout spacing uses 8px steps.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    fontSize: {
      sm: ['0.875rem', { lineHeight: '1.25rem' }],
      base: ['1rem', { lineHeight: '1.5rem' }],
      lg: ['1.125rem', { lineHeight: '1.75rem' }],
      xl: ['1.375rem', { lineHeight: '1.75rem' }],
      '2xl': ['1.75rem', { lineHeight: '2.25rem', letterSpacing: '-0.01em' }],
      '3xl': ['2.5rem', { lineHeight: '2.75rem', letterSpacing: '-0.02em' }],
      '4xl': ['3.5rem', { lineHeight: '3.75rem', letterSpacing: '-0.025em' }],
    },
    borderRadius: {
      none: '0',
      sm: '2px',
      DEFAULT: '4px',
      md: '6px',
      lg: '12px',
      full: '9999px',
    },
    extend: {
      fontFamily: {
        sans: ['"Atkinson Hyperlegible Next Variable"', 'system-ui', 'sans-serif'],
      },
      colors: {
        mist: {
          50: '#F3F8F9',
          100: '#E7F0F2',
          200: '#D5E3E7',
        },
        ink: {
          100: '#D8E3EA',
          200: '#B3C7D6',
          400: '#6990A5',
          600: '#3C5F71',
          700: '#2B4D61',
          800: '#243E52',
          900: '#1C3444',
        },
        brand: {
          100: '#D6F0F1',
          200: '#B5E3E5',
          500: '#44A4AC',
          600: '#2E838A',
          700: '#22707A',
          800: '#1B5A63',
        },
      },
      boxShadow: {
        // Only for things that float above the page: menus, popups, suggestion lists.
        float: '0 8px 24px rgb(28 52 68 / 0.16)',
      },
    },
  },
  plugins: [forms],
} satisfies Config
