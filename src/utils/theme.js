// theme.js - Design tokens

export const colors = {
  bg: '#0f0f14',
  surface: '#1a1a24',
  surfaceAlt: '#14141e',
  border: '#2a2a3a',
  borderLight: '#3a3a50',
  
  // Accent - electric indigo + gold
  accent: '#6c63ff',
  accentLight: '#8b83ff',
  accentGold: '#f5c842',
  accentGoldDark: '#d4a820',
  
  // Text
  text: '#e8e8f0',
  textMuted: '#8080a0',
  textFaint: '#50506a',
  
  // Status
  recette: '#4ade80',
  recetteBg: 'rgba(74,222,128,0.08)',
  depense: '#f87171',
  depenseBg: 'rgba(248,113,113,0.08)',
  
  // Buttons
  btnPrimary: '#6c63ff',
  btnDanger: '#f87171',
  btnWarning: '#f5c842',
  btnSuccess: '#4ade80',
  
  // Solde row
  reportBg: 'rgba(108,99,255,0.12)',
  
  // Input
  inputBg: '#1e1e2e',
  inputBorder: '#3a3a55',
  
  white: '#ffffff',
  black: '#000000',
};

export const fonts = {
  mono: 'Courier New',
  sans: 'System',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 999,
};

export const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  md: {
    shadowColor: '#6c63ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
};
