/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        campus: {
          bg: '#f8fafc',
          surface: '#ffffff',
          muted: '#f1f5f9',
          border: '#e2e8f0',
          dark: '#0f172a',
          // 3 Red Shades
          red: {
            light: '#fef2f2', // Shade 3: Soft tint (Red-50/100)
            tint: '#fee2e2',  // Soft background tint
            primary: '#dc2626', // Shade 1: Signature University Crimson (Red-600)
            deep: '#991b1b', // Shade 2: Deep Maroon / Ruby (Red-800)
            hover: '#b91c1c', // Red-700
          },
          text: {
            main: '#0f172a',
            sub: '#475569',
            muted: '#64748b',
          }
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Hind Siliguri', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'soft-sm': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        'soft-md': '0 4px 6px -1px rgba(15, 23, 42, 0.06), 0 2px 4px -2px rgba(15, 23, 42, 0.06)',
        'soft-lg': '0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)',
        'red-soft': '0 4px 14px 0 rgba(220, 38, 38, 0.15)',
      }
    },
  },
  plugins: [],
}
