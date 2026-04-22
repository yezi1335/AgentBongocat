import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/renderer/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        chat: {
          bg: '#1a1b26',
          panel: '#24283b',
          input: '#1f2335',
          user: '#7aa2f7',
          assistant: '#9ece6a',
          text: '#c0caf5',
          muted: '#565f89',
          border: '#3b4261',
        },
      },
    },
  },
  plugins: [],
} satisfies Config
