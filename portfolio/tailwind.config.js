/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#090A0B',
        panel: '#0F1314',
        panel2: '#13171A',
        line: '#1B2123',
        line2: '#252C2E',
        ink: '#E6E8EA',
        muted: '#9AA0A6',
        dim: '#5F6A6E',
        faint: '#3A4146',
        acc: '#A78BFA',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
