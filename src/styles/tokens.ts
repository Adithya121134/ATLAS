/**
 * Talent Intelligence Design System Tokens
 * AAA Enterprise Quality: Precision, Calm, Evidence-First
 */

export const tokens = {
  colors: {
    bg: {
      canvas: '#fafafa', // Primary background (calm warm/cool neutral)
      surface: '#ffffff', // High-contrast crisp surface
      subtle: '#f4f4f5', // Secondary neutral surface
      muted: '#e4e4e7', // Dividers and structural borders
    },
    text: {
      primary: '#18181b', // Deep charcoal / near-black
      secondary: '#52525b', // Slate for descriptions and context
      tertiary: '#71717a', // Muted timestamps and labels
      disabled: '#a1a1aa',
      inverse: '#ffffff',
    },
    border: {
      subtle: '#f4f4f5',
      default: '#e4e4e7',
      hover: '#d4d4d8',
      focus: '#4f46e5',
    },
    accent: {
      DEFAULT: '#4f46e5', // Deep indigo (used with strategic restraint)
      hover: '#4338ca',
      subtle: '#eef2ff',
      text: '#4338ca',
    },
    status: {
      success: {
        DEFAULT: '#059669',
        subtle: '#ecfdf5',
        border: '#a7f3d0',
      },
      warning: {
        DEFAULT: '#d97706',
        subtle: '#fffbeb',
        border: '#fde68a',
      },
      error: {
        DEFAULT: '#dc2626',
        subtle: '#fef2f2',
        border: '#fecaca',
      },
      info: {
        DEFAULT: '#2563eb',
        subtle: '#eff6ff',
        border: '#bfdbfe',
      },
    },
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    base: '16px',
    lg: '24px',
    xl: '32px',
    '2xl': '48px',
    '3xl': '64px',
    '4xl': '96px',
  },
  radius: {
    sm: '6px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
  shadow: {
    none: 'none',
    subtle: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
    card: '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.04)',
    elevated: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
    modal: '0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)',
  },
  typography: {
    fontFamily:
      "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
} as const;

export default tokens;
