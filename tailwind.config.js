export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void:    '#020408',
        deep:    '#060d14',
        surface: '#0a1520',
        panel:   '#0d1e2e',
        hover:   '#112233',
        'border-dim':    '#1a3050',
        'border-bright': '#0d6efd',
        gold:    '#c8a84b',
        'gold-dim': '#7a6230',
        cyan:    '#00d4ff',
        'cyan-dim': '#005f72',
        'stat-red':   '#ff4d4d',
        'stat-green': '#39d353',
        'text-primary':   '#e8edf2',
        'text-secondary': '#8ba3be',
        'text-muted':     '#3d5a73',
        'text-mono':      '#a8d8ea',
      },
      fontFamily: {
        display: ['Rajdhani', 'sans-serif'],
        mono:    ['"Share Tech Mono"', 'monospace'],
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite',
        pulse:   'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
        slideIn: 'slideIn 300ms ease',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideIn: {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to:   { transform: 'translateX(0)',    opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
