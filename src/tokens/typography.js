// Coredge Cloud Portal — Typography Tokens

export const typography = {
  fonts: {
    heading: "'Montserrat', system-ui, -apple-system, sans-serif",
    body:    "'Nunito', system-ui, -apple-system, sans-serif",
    mono:    "'Fira Code', 'Courier New', monospace",
  },

  sizes: {
    xs:   '11px',
    sm:   '12px',
    base: '14px',
    md:   '15px',
    lg:   '18px',
    xl:   '22px',
    '2xl':'28px',
  },

  weights: {
    regular:   400,
    medium:    500,
    semibold:  600,
    bold:      700,
  },

  lineHeights: {
    tight:   1.25,
    normal:  1.5,
    relaxed: 1.625,
  },

  letterSpacings: {
    normal: '0',
    wide:   '0.05em',
    wider:  '0.08em',
  },
};

// Semantic text styles
export const textStyles = {
  pageTitle: {
    fontFamily: typography.fonts.heading,
    fontSize:   typography.sizes.xl,
    fontWeight: typography.weights.bold,
    lineHeight: typography.lineHeights.tight,
  },
  sectionTitle: {
    fontFamily: typography.fonts.heading,
    fontSize:   typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    lineHeight: typography.lineHeights.tight,
  },
  cardTitle: {
    fontFamily: typography.fonts.heading,
    fontSize:   typography.sizes.md,
    fontWeight: typography.weights.semibold,
    lineHeight: typography.lineHeights.normal,
  },
  label: {
    fontFamily:    typography.fonts.heading,
    fontSize:      typography.sizes.xs,
    fontWeight:    typography.weights.medium,
    letterSpacing: typography.letterSpacings.wider,
    textTransform: 'uppercase',
  },
  body: {
    fontFamily: typography.fonts.body,
    fontSize:   typography.sizes.base,
    fontWeight: typography.weights.regular,
    lineHeight: typography.lineHeights.normal,
  },
  caption: {
    fontFamily: typography.fonts.body,
    fontSize:   typography.sizes.sm,
    fontWeight: typography.weights.regular,
    lineHeight: typography.lineHeights.normal,
  },
  navItem: {
    fontFamily: typography.fonts.body,
    fontSize:   typography.sizes.md,
    fontWeight: typography.weights.medium,
    lineHeight: typography.lineHeights.normal,
  },
};

export default typography;
