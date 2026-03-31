export const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['Menlo', 'Monaco', 'Courier New', 'monospace'],
  },
  fontSize: {
    xs: ['0.75rem', { lineHeight: '1rem' }],        // 12px - Small text, captions
    sm: ['0.875rem', { lineHeight: '1.25rem' }],    // 14px - Body small, helper text
    base: ['1rem', { lineHeight: '1.5rem' }],       // 16px - Body text
    lg: ['1.125rem', { lineHeight: '1.75rem' }],    // 18px - Large body text
    xl: ['1.25rem', { lineHeight: '1.875rem' }],    // 20px - H6, Small headings
    '2xl': ['1.5rem', { lineHeight: '2rem' }],      // 24px - H5
    '3xl': ['1.875rem', { lineHeight: '2.375rem' }], // 30px - H4
    '4xl': ['2.25rem', { lineHeight: '2.75rem' }],  // 36px - H3
    '5xl': ['3rem', { lineHeight: '3.5rem' }],      // 48px - H2
    '6xl': ['3.75rem', { lineHeight: '4.5rem' }],   // 60px - H1, Display
    '7xl': ['4.5rem', { lineHeight: '5rem' }],      // 72px - Display large
    '8xl': ['6rem', { lineHeight: '6.5rem' }],      // 96px - Display extra large
    '9xl': ['8rem', { lineHeight: '8.5rem' }],      // 128px - Hero text
  },
  fontWeight: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },
} as const;

export type FontSize = keyof typeof typography.fontSize;
export type FontWeight = keyof typeof typography.fontWeight;
