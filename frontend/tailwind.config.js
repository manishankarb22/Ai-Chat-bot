/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // NVIDIA Brand Colors
        'nvidia-green': '#76b900',
        'nvidia-dark': '#1a1a1a',
        'nvidia-light': '#f8f9fa',
        // ChatGPT-style Colors
        'chatgpt': {
          50: '#f7f7f8',
          100: '#ececec',
          200: '#d1d1d6',
          300: '#b4b4be',
          400: '#8e8ea0',
          500: '#676773',
          600: '#565869',
          700: '#40414f',
          800: '#2f2f2f',
          900: '#212121',
          950: '#0d0d0d'
        },
        // Chat specific colors
        'chat': {
          'user-bg': '#f7f7f8',
          'user-bg-dark': '#2f2f2f',
          'assistant-bg': '#ffffff',
          'assistant-bg-dark': '#444654',
          'sidebar-bg': '#f7f7f8',
          'sidebar-bg-dark': '#202123',
          'input-bg': '#ffffff',
          'input-bg-dark': '#40414f'
        }
      },
      fontFamily: {
        'sohne': ['Söhne', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'mono': ['SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', 'monospace']
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '112': '28rem'
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'typing': 'typing 1.5s steps(40, end)',
        'blink': 'blink 0.75s step-end infinite',
        'message-slide': 'messageSlide 0.3s ease-out',
        'loading-dots': 'loadingDots 1.4s ease-in-out infinite both',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        typing: {
          '0%': { width: '0' },
          '100%': { width: '100%' }
        },
        blink: {
          '0%, 50%': { opacity: '1' },
          '51%, 100%': { opacity: '0' }
        },
        messageSlide: {
          '0%': { transform: 'translateY(20px) scale(0.95)', opacity: '0' },
          '100%': { transform: 'translateY(0) scale(1)', opacity: '1' }
        },
        loadingDots: {
          '0%, 80%, 100%': { transform: 'scale(0)' },
          '40%': { transform: 'scale(1)' }
        }
      },
      backdropBlur: {
        xs: '2px'
      },
      boxShadow: {
        'chat': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'chat-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'message': '0 2px 8px rgba(0, 0, 0, 0.1)',
        'dropdown': '0 10px 25px rgba(0, 0, 0, 0.1), 0 2px 6px rgba(0, 0, 0, 0.05)'
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem'
      }
    },
  },
  plugins: [
    function({ addUtilities }) {
      const newUtilities = {
        '.scrollbar-hide': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
          '&::-webkit-scrollbar': {
            display: 'none'
          }
        },
        '.scrollbar-thin': {
          'scrollbar-width': 'thin',
          'scrollbar-color': 'rgba(155, 155, 155, 0.5) transparent',
          '&::-webkit-scrollbar': {
            width: '6px',
            height: '6px'
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent'
          },
          '&::-webkit-scrollbar-thumb': {
            'background-color': 'rgba(155, 155, 155, 0.5)',
            'border-radius': '20px',
            border: 'transparent'
          },
          '&::-webkit-scrollbar-thumb:hover': {
            'background-color': 'rgba(155, 155, 155, 0.7)'
          }
        }
      }
      addUtilities(newUtilities)
    }
  ],
}
