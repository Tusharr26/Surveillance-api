/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        new: "#ef4444",
        acknowledged: "#eab308",
        resolved: "#22c55e",
      }
    },
  },
  plugins: [],
}
