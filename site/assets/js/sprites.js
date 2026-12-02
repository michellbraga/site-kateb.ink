/* Kate Ink Tattoo — sprites pixel art originais (desenhados à mão, em matriz de caracteres).
   Cada sprite vira um <svg> com poucos <path>, leve e nítido em qualquer tamanho. */
(function () {
  'use strict';

  var PAL = {
    R: '#ff4455', r: '#a8142a', W: '#f2f0ee', G: '#9a9aa8', g: '#555563', C: '#36e8ff', c: '#1a8fb3',
    P: '#9b5cff', p: '#5a2db3', M: '#ff3da6', m: '#b01f6b', Y: '#ffd23f', y: '#c79200', L: '#ffd6ec',
    N: '#7dffb2', n: '#2f9e63', K: '#0a0a0c'
  };

  var TINT = {
    magenta: { C: 'M', c: 'm' },
    purple: { C: 'P', c: 'p', R: 'P', r: 'p' },
    cyan: { R: 'C', r: 'c', M: 'C', m: 'c' },
    red: { C: 'R', c: 'r', M: 'R', m: 'r' }
  };

  var S = {
    heart: [
      '.RR...RR.',
      'RLRR.RRRR',
      'RLRRRRRRR',
      'RRRRRRRRR',
      '.RRRRRRR.',
      '..rRRRr..',
      '...rRr...',
      '....r....'
    ],
    skull: [
      '..WWWWWW..',
      '.WWWWWWWW.',
      'WWWWWWWWWW',
      'WKKKWWKKKW',
      'WKKKWWKKKW',
      'WWWWKKWWWW',
      '.WWWKKWWW.',
      '..WWWWWW..',
      '..WKWKWKW.',
      '..GWGWGWG.'
    ],
    sword: [
      '...W...',
      '..WCW..',
      '..WCW..',
      '..WCW..',
      '..WCW..',
      '..WCW..',
      '..WcW..',
      'YYYYYYY',
      '...p...',
      '...P...',
      '..YyY..'
    ],
    pad: [
      '.GGGGGGGGGGGG.',
      'GGGGGGGGGGGGGG',
      'GGGWGGGGGGGCGG',
      'GGWWWGGGGGMGYG',
      'GGGWGGGGGGGNGG',
      'GGGGGGGGGGGGGG',
      'ggGGGGGGGGGGgg',
      'gggg......gggg'
    ],
    drop: [
      '...C...',
      '...C...',
      '..CCC..',
      '..CCC..',
      '.CCCCC.',
      'CCWCCCC',
      'CCWCCcC',
      'CCCCCcC',
      '.CCCcc.',
      '..ccc..'
    ],
    star: [
      '...Y...',
      '...Y...',
      '..YYY..',
      'YYYWYYY',
      '..YYY..',
      '...Y...',
      '...Y...'
    ],
    spark: [
      '..W..',
      '..W..',
      'WWCWW',
      '..W..',
      '..W..'
    ],
    coin: [
      '..YYYY..',
      '.YYWYYY.',
      'YYWYYYyY',
      'YYWYYYyY',
      'YYYYYYyY',
      'YYYYYyyY',
      '.YYyyyY.',
      '..YYYY..'
    ],
    flower: [
      '..MM.MM..',
      '.MMMMMMM.',
      '.MLMMMMM.',
      '..MMmMM..',
      '...MMM...',
      '....n....',
      '..n.n.n..',
      '...nnn...',
      '....n....'
    ],
    ghost: [
      '..PPPPP..',
      '.PPPPPPP.',
      'PPPPPPPPP',
      'PWWPPPWWP',
      'PWKPPPWKP',
      'PPPPPPPPP',
      'PPPPPPPPP',
      'PPPPPPPPP',
      'PP.PPP.PP',
      'P...P...P'
    ],
    needle: [
      '......YY',
      '.....YYy',
      '....GGy.',
      '...GWG..',
      '..GWG...',
      '.GGG....',
      'KG......'
    ]
  };

  function build(name, px, tint) {
    var rows = S[name];
    if (!rows) return null;
    var map = TINT[tint] || null;
    var h = rows.length, w = rows[0].length, paths = {}, y, x, ch, start, key, col;
    for (y = 0; y < h; y++) {
      x = 0;
      while (x < w) {
        ch = rows[y].charAt(x);
        if (ch === '.' || ch === ' ') { x++; continue; }
        start = x;
        while (x < w && rows[y].charAt(x) === ch) x++;
        key = map && map[ch] ? map[ch] : ch;
        col = PAL[key];
        if (!col) continue;
        (paths[col] = paths[col] || []).push('M' + start + ' ' + y + 'h' + (x - start) + 'v1h-' + (x - start) + 'z');
      }
    }
    var d = '';
    Object.keys(paths).forEach(function (c) { d += '<path fill="' + c + '" d="' + paths[c].join('') + '"/>'; });
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * px) + '" height="' + (h * px) + '" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' + d + '</svg>';
    return svg;
  }

  window.KateSprites = { build: build, names: Object.keys(S) };
})();
