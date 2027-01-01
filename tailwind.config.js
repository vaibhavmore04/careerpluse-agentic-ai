import colors from 'tailwindcss/colors';

function warmInDarkMode(palette) {
  return Object.fromEntries(Object.entries(palette).map(([shade, hex]) => {
    const rgb = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16)).join(' ');
    return [shade, `rgb(var(--warm-${shade}, ${rgb}) / <alpha-value>)`];
  }));
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        surface: {
          base: 'rgb(var(--bg-base) / <alpha-value>)',
          elevated: 'rgb(var(--bg-elevated) / <alpha-value>)',
          card: 'rgb(var(--bg-card) / <alpha-value>)',
          subtle: 'rgb(var(--bg-subtle) / <alpha-value>)',
        },
        ink: {
          primary: 'rgb(var(--text-primary) / <alpha-value>)',
          secondary: 'rgb(var(--text-secondary) / <alpha-value>)',
          muted: 'rgb(var(--text-muted) / <alpha-value>)',
        },
        line: {
          DEFAULT: 'rgb(var(--border-default) / <alpha-value>)',
          strong: 'rgb(var(--border-strong) / <alpha-value>)',
        },
        blue: warmInDarkMode(colors.blue),
        cyan: warmInDarkMode(colors.cyan),
        purple: warmInDarkMode(colors.purple),
        indigo: { ...warmInDarkMode(colors.indigo), 500: 'rgb(var(--accent-indigo) / <alpha-value>)' },
        violet: {
          ...warmInDarkMode(colors.violet),
          400: 'rgb(var(--accent-soft) / <alpha-value>)',
          600: 'rgb(var(--accent-violet) / <alpha-value>)',
        },
        brand: {
          violet: 'rgb(var(--accent-violet) / <alpha-value>)',
          blue: 'rgb(var(--accent-blue) / <alpha-value>)',
          cyan: 'rgb(var(--accent-cyan) / <alpha-value>)',
        },
      },
    },
  },
  plugins: [],
};
