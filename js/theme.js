window.ThemeEngine = (function() {
  const themes = {
    kuromi: {
      name: 'Kuromi',
      bgPrimary: '#1a1a2e',
      bgSecondary: '#3e1e68',
      textPrimary: '#f5f6fa',
      textSecondary: '#a5b1c2',
      cardBg: 'rgba(26, 26, 46, 0.85)',
      cardBorder: '#ff69b4',
      cardRadius: '8px',
      accentPrimary: '#ff69b4',
      accentHover: '#c71585',
      inputBg: '#2f3640',
      inputText: '#f5f6fa',
      buttonRadius: '8px',
      stickers: ['🦇', '🎀', '🖤', '😈'],
      fontFamily: '"Nunito", sans-serif'
    },
    kpop: {
      name: 'K-pop Demon',
      bgPrimary: '#000000',
      bgSecondary: '#00cec9',
      textPrimary: '#dfe6e9',
      textSecondary: '#b2bec3',
      cardBg: 'rgba(0, 0, 0, 0.8)',
      cardBorder: '#e84393',
      cardRadius: '0px',
      accentPrimary: '#00cec9',
      accentHover: '#e84393',
      inputBg: '#2d3436',
      inputText: '#00cec9',
      buttonRadius: '0px',
      stickers: ['⚡', '🎤', '✨', '🗡️'],
      fontFamily: '"Inter", sans-serif'
    },
    flowers: {
      name: 'Cute Flowers',
      bgPrimary: '#fff0f5',
      bgSecondary: '#ffb6c1',
      textPrimary: '#2d3436',
      textSecondary: '#636e72',
      cardBg: 'rgba(255, 255, 255, 0.85)',
      cardBorder: '#ffffff',
      cardRadius: '24px',
      accentPrimary: '#ff69b4',
      accentHover: '#ff1493',
      inputBg: '#ffffff',
      inputText: '#2d3436',
      buttonRadius: '30px',
      stickers: ['🌸', '🌿', '🍬', '🍓'],
      fontFamily: '"Comic Sans MS", "Nunito", cursive'
    },
    brainrot: {
      name: 'Italian Brainrot',
      bgPrimary: '#fffa65',
      bgSecondary: '#ffaf40',
      textPrimary: '#c23616',
      textSecondary: '#e1b12c',
      cardBg: 'rgba(255, 255, 255, 0.95)',
      cardBorder: '#ff4d4d',
      cardRadius: '16px',
      accentPrimary: '#c23616',
      accentHover: '#e84118',
      inputBg: '#fff200',
      inputText: '#c23616',
      buttonRadius: '16px',
      stickers: ['🍕', '🤌', '🍝', '🗿'],
      fontFamily: '"Impact", "Nunito", sans-serif'
    }
  };

  const themeKeys = Object.keys(themes);

  function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getContrastYIQ(colorStr) {
    let r, g, b;
    if (colorStr.startsWith('#')) {
      const hex = colorStr.replace('#', '');
      if (hex.length === 3) {
        r = parseInt(hex[0]+hex[0], 16);
        g = parseInt(hex[1]+hex[1], 16);
        b = parseInt(hex[2]+hex[2], 16);
      } else {
        r = parseInt(hex.substring(0,2), 16);
        g = parseInt(hex.substring(2,4), 16);
        b = parseInt(hex.substring(4,6), 16);
      }
    } else {
      const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!match) return '#1f2937'; // default dark text
      r = parseInt(match[1], 10);
      g = parseInt(match[2], 10);
      b = parseInt(match[3], 10);
    }
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#1f2937' : '#ffffff'; // returns dark gray for light bg, white for dark bg
  }

  function applyRandomTheme() {
    const shuffled = shuffle(themeKeys);
    
    // Main Theme: controls backgrounds & main text
    const mainTheme = themes[shuffled[0]];
    // Sub Theme 1: controls card shapes & borders
    const subTheme1 = themes[shuffled[1]];
    // Sub Theme 2: controls accents & inputs
    const subTheme2 = themes[shuffled[2]];
    // Accent Theme: controls stickers & font
    const accentTheme = themes[shuffled[3]];

    const root = document.documentElement;

    // Apply Main
    root.style.setProperty('--bg-primary', mainTheme.bgPrimary);
    root.style.setProperty('--bg-secondary', mainTheme.bgSecondary);
    root.style.setProperty('--text-primary', mainTheme.textPrimary);
    root.style.setProperty('--text-secondary', mainTheme.textSecondary);

    // Apply Sub 1
    root.style.setProperty('--card-bg', subTheme1.cardBg);
    root.style.setProperty('--card-border', subTheme1.cardBorder);
    root.style.setProperty('--card-radius', subTheme1.cardRadius);

    // Generate contrast text for card
    const cardTextContrast = getContrastYIQ(subTheme1.cardBg);
    root.style.setProperty('--card-text-contrast', cardTextContrast);

    // Generate contrast text for input
    const inputTextContrast = getContrastYIQ(subTheme2.inputBg);
    root.style.setProperty('--input-text-contrast', inputTextContrast);

    // Apply Sub 2
    root.style.setProperty('--accent-primary', subTheme2.accentPrimary);
    root.style.setProperty('--accent-hover', subTheme2.accentHover);
    root.style.setProperty('--input-bg', subTheme2.inputBg);
    root.style.setProperty('--input-text', subTheme2.inputText);
    root.style.setProperty('--button-radius', subTheme2.buttonRadius);

    // Apply Accent
    root.style.setProperty('--font-family', accentTheme.fontFamily);

    // Record the active tags
    const activeTags = [
      { role: 'Main (50%)', name: mainTheme.name, color: mainTheme.accentPrimary },
      { role: 'Sub 1 (20%)', name: subTheme1.name, color: subTheme1.accentPrimary },
      { role: 'Sub 2 (20%)', name: subTheme2.name, color: subTheme2.accentPrimary },
      { role: 'Accent (10%)', name: accentTheme.name, color: accentTheme.accentPrimary }
    ];

    // Generate Stickers
    generateStickers(accentTheme.stickers);

    return activeTags;
  }

  function generateStickers(emojiList) {
    const container = document.getElementById('sticker-container');
    if (!container) return;
    container.innerHTML = '';
    
    const qty = Math.floor(Math.random() * 8) + 5; // 5 to 12 stickers
    
    for (let i = 0; i < qty; i++) {
        const span = document.createElement('span');
        span.className = 'sticker';
        span.innerText = emojiList[Math.floor(Math.random() * emojiList.length)];
        
        // Random placement constrained to edges to avoid covering cards
        const isSideEdge = Math.random() > 0.5;
        if (isSideEdge) {
            span.style.left = (Math.random() > 0.5 ? Math.random() * 10 : 85 + Math.random() * 10) + 'vw';
            span.style.top = Math.random() * 80 + 10 + 'vh';
        } else {
            span.style.left = Math.random() * 90 + 'vw';
            span.style.top = (Math.random() > 0.5 ? Math.random() * 10 : 85 + Math.random() * 10) + 'vh';
        }
        span.style.fontSize = (Math.random() * 2 + 1.5) + 'rem';
        
        // Random float duration and delay
        span.style.animationDuration = (Math.random() * 4 + 4) + 's';
        span.style.animationDelay = (Math.random() * 2) + 's';
        
        container.appendChild(span);
    }
  }

  return { applyRandomTheme };
})();
