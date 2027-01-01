const token = name => `var(--${name})`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './index.tsx', './App.tsx', './components/**/*.tsx'],
  theme: { extend: {
    // Colors live in index.css, once for light and once for dark.
    colors: Object.fromEntries(['canvas', 'rail', 'raised', 'sunken', 'hover', 'line', 'edge', 'ink', 'muted', 'accent', 'accent-hover', 'on-accent', 'soft', 'warn'].map(n => [n, token(n)])),
    // Atkinson Hyperlegible was drawn for readers with low vision.
    fontFamily: { sans: ['Atkinson Hyperlegible Next Variable', 'system-ui', 'sans-serif'] },
  } },
};
