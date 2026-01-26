const colors = require('tailwindcss/colors')
module.exports = {
  purge: {
    enabled: true,
    content: ['./src/**/*.{html,ts}']
  },

  darkMode: 'class',
  theme: {
    extend: { colors: {
        app:   "#F5F6FA",
        panel: "#FFFFFF",
        brand: { DEFAULT:"#0A6ED1", dark:"#004990" },
        border:"#E1E5EA",
        ok:    "#2e7d32",
        warn:  "#b26a00",
        error: "#b00020"
      },
      boxShadow: { panel: "0 1px 2px rgba(0,0,0,.05)" },
      borderRadius: { xl: "12px" },},
    colors:{

      dazzle:{
          medium:"#c9d8e7",
          strong:"#3b6e99",
          light:"#e2eaf3",
          small:"#a9c6de"
      },
      sidebar:"#29347a",
      transparent: 'transparent',
      current: 'currentColor',
      black: colors.black,
      white: colors.white,
      gray: colors.trueGray,
      indigo: colors.indigo,
      red: colors.rose,
      yellow: colors.amber,

    },

    screens: {
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      '2lg':'1140px',
      'xl': '1280px',
      '2xl': '1400px',
    }
  },
  variants: {
    extend: {
      animation: ['motion-safe'],
      opacity:['disabled']
    },
  },
  plugins: [],
}

