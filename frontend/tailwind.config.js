/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        foundation: {
          primary: '#2563eb',    // Blue for trust
          secondary: '#059669',  // Green for hope
          accent: '#f59e0b',     // Amber for warmth
          danger: '#dc2626',     // Red
          light: '#f8fafc',      // Light gray
          dark: '#1e293b'        // Dark slate
        }
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}