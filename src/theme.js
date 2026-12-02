import { Platform } from 'react-native';

// Study journal palette: warm paper, ink, terracotta accent
export const colors = {
  primary: '#C2542D',
  primaryDark: '#8F3A1B',
  primaryLight: '#F6E3D8',
  accent: '#D9A441',
  accentLight: '#F8EBCB',
  background: '#FAF6EF',
  card: '#FFFDF8',
  text: '#2B2520',
  textMuted: '#7A6F63',
  border: '#E6DCCB',
  success: '#4F7A52',
  successLight: '#E1ECD9',
  danger: '#B3302F',
  dangerLight: '#F6DAD6',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

// Smaller corners, like paper cards instead of bubbles
export const radius = { sm: 6, md: 10, lg: 14, pill: 999 };

// Flat style: a thin border instead of a floating shadow
export const shadow = {
  borderWidth: 1,
  borderColor: colors.border,
  shadowOpacity: 0,
  elevation: 0,
};

// Serif for headings (system fonts, no install needed)
export const fonts = {
  heading: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
};
// Each subject gets a stable color from the palette, based on its name
export const SUBJECT_COLORS = [
  '#C2542D', '#4F7A52', '#3F6C8C', '#9A6B12', '#8A4F7D', '#B3302F', '#5B7F7A',
];
export const subjectColor = (name = '') => {
  const s = name.trim().toLowerCase();
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
  return SUBJECT_COLORS[h % SUBJECT_COLORS.length];
};