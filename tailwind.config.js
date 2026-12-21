/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pateknika: {
          green: '#7fa91b',
          'green-dark': '#6d9217',
          yellow: '#ffcb2f',
          red: '#a91b38',
          slate: '#778899',
          tableHeader: '#EEF6FE',
        }
      }
    },
  },
  plugins: [],
}
