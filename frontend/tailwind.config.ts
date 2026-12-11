import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'

const token = (name: string) => `hsl(var(--${name}) / <alpha-value>)`

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    fontSize: {
      '2xs': ['10.5px', '14px'],
      xs: ['11.5px', '16px'],
      sm: ['12.5px', '18px'],
      base: ['13.5px', '20px'],
      lg: ['15px', '22px'],
      xl: ['17px', '24px'],
      '2xl': ['20px', '26px'],
      '3xl': ['24px', '30px'],
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        border: token('border'),
        input: token('input'),
        ring: token('ring'),
        background: token('background'),
        foreground: token('foreground'),
        surface: {
          DEFAULT: token('surface'),
          raised: token('surface-raised'),
          sunken: token('surface-sunken'),
        },
        primary: {
          DEFAULT: token('primary'),
          foreground: token('primary-foreground'),
          dark: token('primary-dark'),
          accent: token('primary-accent'),
          soft: token('primary-soft'),
        },
        secondary: { DEFAULT: token('secondary'), foreground: token('secondary-foreground') },
        muted: { DEFAULT: token('muted'), foreground: token('muted-foreground') },
        accent: { DEFAULT: token('accent'), foreground: token('accent-foreground') },
        destructive: { DEFAULT: token('destructive'), foreground: token('destructive-foreground') },
        card: { DEFAULT: token('card'), foreground: token('card-foreground') },
        popover: { DEFAULT: token('popover'), foreground: token('popover-foreground') },
        status: {
          todo: token('status-todo'),
          progress: token('status-progress'),
          review: token('status-review'),
          done: token('status-done'),
          critical: token('status-critical'),
        },
        sidebar: {
          DEFAULT: token('sidebar'),
          foreground: token('sidebar-foreground'),
          muted: token('sidebar-muted'),
          border: token('sidebar-border'),
          active: token('sidebar-active'),
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        card: '0 1px 2px hsl(var(--shadow) / 0.06)',
        pop: '0 8px 24px -4px hsl(var(--shadow) / 0.18), 0 2px 6px hsl(var(--shadow) / 0.08)',
        lift: '0 4px 14px -2px hsl(var(--shadow) / 0.14)',
      },
      keyframes: {
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'slide-out-right': {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(100%)' },
        },
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(8px) scale(.98)' },
          to: { opacity: '1', transform: 'none' },
        },
        // The individual `translate` property is used on purpose: dnd-kit drives `transform` on cards.
        'board-col-in': {
          from: { opacity: '0', translate: '0 14px' },
          to: { opacity: '1', translate: '0 0' },
        },
        'board-card-in': {
          from: { opacity: '0', translate: '0 10px' },
          to: { opacity: '1', translate: '0 0' },
        },
      },
      animation: {
        'slide-in-right': 'slide-in-right .22s cubic-bezier(.22,1,.36,1)',
        'slide-out-right': 'slide-out-right .16s ease-in',
        'toast-in': 'toast-in .2s ease-out',
        'board-col-in': 'board-col-in .4s cubic-bezier(.22,1,.36,1) both',
        'board-card-in': 'board-card-in .32s cubic-bezier(.22,1,.36,1) both',
      },
    },
  },
  plugins: [animate],
} satisfies Config
