/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue:     '#046BD2',
          blueDark: '#045CB4',
          slate:    '#1e293b',
          gray:     '#334155',
          light:    '#F0F5FA',
        },
      },
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        ops:     ['"Black Ops One"', 'Impact', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
