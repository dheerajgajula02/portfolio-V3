/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // chassis — near-black, cool, slightly blue like anodised rack metal
        bg: '#06070A',
        bg2: '#080A0E',
        panel: '#0B0E13',
        panel2: '#0F131A',
        line: '#191E27',
        line2: '#232A35',

        // ink — every step below passes WCAG AA (4.5:1) on bg and panel
        ink: '#E9ECF1',
        muted: '#A7B0BE',
        dim: '#7E8797',
        faint: '#767F8D',
        // decoration only: borders, rules, aria-hidden glyphs. never plain text.
        deco: '#3A4250',

        // color is state, never decoration
        up: '#3DD68C',       // link up / operational
        traffic: '#38BDF8',  // packets in motion
        warn: '#F5B944',     // degraded / in progress
        down: '#F2555A',     // down / error
        cap: '#C4B5FD',      // capability advertisement (the proverbs)
      },
      fontFamily: {
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
        '3xs': ['0.625rem', { lineHeight: '0.9rem' }],
      },
      letterSpacing: {
        widest2: '0.24em',
      },
      keyframes: {
        blink: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } },
        pulseLed: {
          '0%,100%': { opacity: '0.35', transform: 'scale(0.9)' },
          '50%': { opacity: '1', transform: 'scale(1)' },
        },
        sweep: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(300%)' } },
        rise: { from: { opacity: '0', transform: 'translateY(14px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        blink: 'blink 1.05s steps(1) infinite',
        led: 'pulseLed 2.4s ease-in-out infinite',
        sweep: 'sweep 2.8s linear infinite',
      },
    },
  },
  plugins: [],
};
