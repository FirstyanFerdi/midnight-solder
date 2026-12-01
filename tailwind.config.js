/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        indigoRain: '#0F1423',
        amberGlow: '#F5A623',
        cuttingMat: '#1A3B3A',
        emeraldPcb: '#1E5631',
        crtCyan: '#4EF0D0',
        coralWarn: '#E05A47',
        paperCream: '#EAE4D3',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
