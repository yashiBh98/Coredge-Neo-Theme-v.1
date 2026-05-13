// Coredge Cloud Portal — Color Tokens (JS)
// Mirror of CSS custom properties for use in JS/TS styled components

export const colors = {
  brand: {
    teal:      '#00B09B',
    tealDark:  '#008F7E',
    tealLight: '#33C4B2',
    lime:      '#8FCC28',
    limeDark:  '#72A320',
  },

  sidebar: {
    bg:          '#141F1A',
    hover:       '#1E3028',
    activeBg:    '#1E3D2E',
    activeBar:   '#00B09B',
    text:        '#A8BDB6',
    textActive:  '#FFFFFF',
    icon:        '#5A8070',
    iconActive:  '#00B09B',
    section:     '#486058',
    border:      '#1E3028',
    logoBg:      '#0E1713',
  },

  header: {
    bg:     '#FFFFFF',
    border: '#E2E8ED',
  },

  surface: {
    bg:     '#F4F7F9',
    0:      '#FFFFFF',
    1:      '#F0F4F8',
    border: '#E2E8ED',
    focus:  '#00B09B',
  },

  text: {
    primary:   '#1A2B3C',
    secondary: '#4B6278',
    muted:     '#8FA3B1',
    link:      '#00B09B',
  },

  status: {
    success:     '#10B981',
    successBg:   '#ECFDF5',
    successText: '#065F46',
    warning:     '#F59E0B',
    warningBg:   '#FFFBEB',
    warningText: '#92400E',
    error:       '#EF4444',
    errorBg:     '#FEF2F2',
    errorText:   '#991B1B',
    info:        '#3B82F6',
    infoBg:      '#EFF6FF',
    infoText:    '#1E40AF',
  },

  category: {
    compute:      { color: '#3B82F6', bg: '#EFF6FF' },
    storage:      { color: '#F59E0B', bg: '#FFFBEB' },
    networking:   { color: '#10B981', bg: '#ECFDF5' },
    security:     { color: '#8B5CF6', bg: '#F5F3FF' },
    monitoring:   { color: '#EC4899', bg: '#FDF2F8' },
    database:     { color: '#06B6D4', bg: '#ECFEFF' },
  },

  summary: {
    gradientFrom: '#6C63FF',
    gradientTo:   '#A78BFA',
  },
};

export default colors;
