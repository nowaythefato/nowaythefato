// Single source of truth for the visual identity (mirrors the portfolio).

export const WIDTH = 846; // README content width on desktop
export const MIN_TEXT = 22; // smallest text size allowed in a 846-wide viewBox

export const themes = {
  dark: {
    name: 'dark',
    bg: '#0e0d0b',
    bgElev: '#171512',
    bgSunk: '#1f1c18',
    ink: '#ede9e0',
    ink2: '#b4aea2',
    ink3: '#9a9488',
    line: '#ede9e01f',
    lineStrong: '#ede9e04d',
    accent: '#98202a',
    accentInk: '#e2575f',
    accentSoft: '#e2575f1f',
    onAccent: '#fff4f0',
    glow: 0.34,
    // ASCII field: [color, opacity], faintest first
    glyphs: [['#a8323b', 0.22], ['#a8323b', 0.38], ['#e2575f', 0.28], ['#e2575f', 0.46]],
    // Contribution heat map: empty day, then four levels
    heat: ['#1f1c18', '#4a1a1f', '#72202a', '#a8323b', '#e2575f'],
  },
  light: {
    name: 'light',
    bg: '#f4f1ea',
    bgElev: '#fbf9f5',
    bgSunk: '#ebe6db',
    ink: '#17150f',
    ink2: '#4f4a40',
    ink3: '#686257',
    line: '#17150f1f',
    lineStrong: '#17150f4d',
    accent: '#8e1b22',
    accentInk: '#8e1b22',
    accentSoft: '#8e1b2214',
    onAccent: '#fff4f0',
    glow: 0.14,
    glyphs: [['#5b1a20', 0.09], ['#5b1a20', 0.15], ['#8e1b22', 0.24], ['#8e1b22', 0.38]],
    heat: ['#ebe6db', '#dfb5b1', '#c4767a', '#a8434a', '#8e1b22'],
  },
};

// Font files, resolved from node_modules. All OFL.
export const fonts = {
  serif: '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff',
  italic: '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff',
  sans: '@fontsource/geist-sans/files/geist-sans-latin-400-normal.woff',
  mono: '@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff',
  monoMedium: '@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff',
};
