/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 농장 테마 색상
        farm: {
          bg: '#F6F0E6',      // 베이지 배경
          soil: '#C9A27D',    // 흙색
          plant: '#6FA36F',   // 녹색
          carrot: '#E07A3F',  // 당근색
          water: '#7EC8E3',   // 물색
        },
        // 게임 UI 색상
        game: {
          primary: '#FF6B35',     // 주황 (강조)
          secondary: '#4ECDC4',   // 청록
          accent: '#FFE66D',      // 노랑
          wood: '#8B4513',        // 나무 테두리
          woodLight: '#DEB887',   // 밝은 나무
          woodDark: '#6B3410',    // 어두운 나무
          gold: '#FFD700',        // 금색
          cream: '#FFFDD0',       // 크림색
          success: '#27AE60',     // 성공 초록
          danger: '#E74C3C',      // 위험 빨강
        }
      },
      fontFamily: {
        game: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'game': '4px 4px 0 #6B3410',
        'game-hover': '6px 6px 0 #6B3410',
        'game-active': '2px 2px 0 #6B3410',
        'game-inset': '-2px -2px 0 #DEB887 inset',
        'pixel': '0 4px 0 #6B3410, 4px 4px 0 #6B3410, -2px -2px 0 #DEB887 inset',
      },
      animation: {
        'fab-float': 'fab-float 3s ease-in-out infinite',
        'bubble-pop': 'bubble-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'pixel-pulse': 'pixel-pulse 1.5s ease-in-out infinite',
        'hint-glow': 'hint-glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
