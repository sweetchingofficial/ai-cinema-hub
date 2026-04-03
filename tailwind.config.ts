import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class', // enable manual dark mode
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#e50914',
          hover: '#b20710',
          light: '#ff4d4d'
        },
        dark: {
          bg: '#141414',
          surface: '#1f1f1f',
          border: '#333333'
        },
        light: {
          bg: '#f5f5f5',
          surface: '#ffffff',
          border: '#e0e0e0',
          text: '#171717'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif']
      }
    },
  },
  plugins: [],
}
export default config
