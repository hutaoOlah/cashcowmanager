export default {
  content: [
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      screens:{
        "mobile":{'max':'767px'}
      },
      fontFamily:{
        'family-bold': 'FontBold',
        'family-semi-bold' : 'FontSemiBold',
        'family-medium': 'FontMedium',
        'family-regular': 'FontRegular',
        'family-light': 'FontLight',
      },
      colors:{
        "color-bg":'var(--bg)',
        "color-normal":'var(--normal)',
        "color-border":'var(--border)',
        "color-primary-80":'var(--primary-80)',
        "color-primary":'var(--primary)',
        "color-disable":'var(--disable)',
        "color-disable-text":'var(--disable-text)',
        "color-secondary":'var(--secondary)',
        "color-secondary-80":'var(--secondary-80)',
        "color-loading":'var(--loading)',

        
      },
      height:{
        "0.5":'2px'
      },
      width:{
        "0.5":'2px',
        "custom-width":'150px'
      },
      margin:{

      },
      fontSize:{
        'xxs':'0.625rem'
      },
      animation:{
        "line-top-bottom":'line-top-bottom 0.25s linear forwards',
        "line-right-left":'line-right-left 0.25s linear forwards',
        "line-left-right":'line-left-right 0.25s linear forwards',
        "line-bottom-top":'line-bottom-top 0.25s linear forwards',
        "header-bg-transparnet":"header-bg-transparnet 0.25s linear forwards",
        'header-bg-color': 'header-bg-color 0.25s linear forwards',
      },
      keyframes:{
        'header-bg-color':{
          '0%': { backgroundColor: 'transparent' },
          '100%': { backgroundColor: 'var(--bg)' }
        },
        'header-bg-transparnet':{
          '0%': { backgroundColor: 'var(--bg)' },
          '100%': { backgroundColor: 'transparent' }
        },
        "line-top-bottom":{
          '0%':{ bottom:'100%'},
          '100%':{ bottom:'0'}
        },
        "line-right-left":{
          '0%':{ left:'100%'},
          '100%':{ left:'0'}
        },
        "line-left-right":{
          '0%':{ right:'100%'},
          '100%':{ right:'0'}
        },
        "line-bottom-top":{
          '0%':{ top:'100%'},
          '100%':{ top:'0'}
        },
      },
      backgroundImage:{
        // "page-bg-web":"url('@/assets/svg/web_bg.svg')",
        // 'home-button-primary-border': 'linear-gradient(to bottom, #FFFFFF, #5ED4FF, #ffffff)',
      }
    }
  }
}
