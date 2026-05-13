// Coredge Cloud Portal — Spacing & Layout Tokens

export const spacing = {
  1:  '4px',
  2:  '8px',
  3:  '12px',
  4:  '16px',
  5:  '20px',
  6:  '24px',
  8:  '32px',
  10: '40px',
  12: '48px',
  16: '64px',
};

export const radius = {
  sm:   '4px',
  base: '8px',
  card: '10px',
  lg:   '14px',
  full: '9999px',
};

export const layout = {
  sidebarWidth:          '240px',
  sidebarCollapsedWidth: '60px',
  headerHeight:          '60px',
  contentMaxWidth:       '1280px',
  contentPadding:        '24px',
};

export const shadows = {
  sm:    '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
  md:    '0 4px 12px rgba(0,0,0,0.08)',
  lg:    '0 8px 24px rgba(0,0,0,0.12)',
  focus: '0 0 0 3px rgba(0,176,155,0.22)',
};

export const transitions = {
  fast: '100ms ease',
  base: '200ms ease',
  slow: '300ms ease-in-out',
};

export const zIndex = {
  sidebar:  100,
  header:   200,
  dropdown: 300,
  modal:    400,
  toast:    500,
};

export default { spacing, radius, layout, shadows, transitions, zIndex };
