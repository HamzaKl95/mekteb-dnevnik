import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#eef6f2',
          100: '#d8e9e1',
          200: '#b3d3c4',
          300: '#84b5a0',
          400: '#57937d',
          500: '#397662',
          600: '#2a5e4e',
          700: '#234c40',
          800: '#1d3d34',
          900: '#123f32',
          950: '#0b271f'
        },
        gold: {
          50: '#fbf8ed',
          100: '#f5edce',
          200: '#ebd99f',
          300: '#dec066',
          400: '#cda23b',
          500: '#b98a2f',
          600: '#966a26'
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        card: '0 10px 28px rgba(18, 63, 50, 0.07)',
        nav: '0 -8px 30px rgba(18, 63, 50, 0.10)'
      }
    }
  },
  plugins: []
} satisfies Config
