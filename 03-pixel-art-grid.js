'use strict';

/**
 * @file 03-pixel-art-grid.js
 * @description Renders terminal pixel art from 2D sprite arrays of single
 * characters, mapping each character to an ANSI background colour. Supports
 * horizontal scaling and side-by-side sprite sheets.
 * Run with `node 20-unique-codes/03-pixel-art-grid.js`.
 */

const ANSI = { reset: '\x1b[0m' };

/**
 * ANSI background escape codes keyed by sprite character.
 * @type {Object<string, string>}
 */
const PALETTE = {
  '.': null, // transparent
  R: '\x1b[41m', // red
  G: '\x1b[42m', // green
  Y: '\x1b[43m', // yellow
  B: '\x1b[44m', // blue
  M: '\x1b[45m', // magenta
  C: '\x1b[46m', // cyan
  W: '\x1b[47m', // white
  K: '\x1b[100m', // bright black / grey
  O: '\x1b[101m', // bright red (orange substitute)
  P: '\x1b[105m', // bright magenta (pink)
};

/**
 * Built-in sprite catalogue. Each sprite is an array of equal-length rows;
 * `.` means transparent.
 * @type {Object<string, string[]>}
 */
const SPRITES = {
  heart: [
    '.RR.RR.',
    'RRRRRRR',
    'RWWRRRR',
    '.RRRRR.',
    '..RRR..',
    '...R...',
  ],
  rocket: [
    '...W...',
    '..WBW..',
    '..WBW..',
    '.BWWWB.',
    'B.BBB.B',
    '..YYY..',
    '...O...',
    '..O.O..',
  ],
  mushroom: [
    '...RRRR...',
    '.RRWWRRRR.',
    'RRRRRRRRRR',
    'RRWRRRRWRR',
    '.RRRRRRRR.',
    '...WWWW...',
    '...WKKW...',
    '...WWWW...',
  ],
  spaceInvader: [
    '..K....K..',
    '...K..K...',
    '..KKKKKK..',
    '.KKKPPKKK.',
    'KKPPPPPPKK',
    'K.KPPPPK.K',
    'K..K..K..K',
    '...K..K...',
  ],
};

/**
 * Validate that a sprite is a non-empty rectangle.
 * @param {string[]} sprite - Sprite rows.
 * @returns {void}
 */
function validateSprite(sprite) {
  if (!Array.isArray(sprite) || sprite.length === 0 || sprite.some((r) => typeof r !== 'string')) {
    throw new TypeError('sprite must be a non-empty array of strings');
  }
  const width = sprite[0].length;
  if (width === 0 || sprite.some((r) => r.length !== width)) {
    throw new RangeError('all sprite rows must have the same non-zero length');
  }
}

/**
 * Render one sprite to a terminal string with ANSI background colours.
 * @param {string[]} sprite - Sprite rows using palette characters.
 * @param {{scale?: number, useColour?: boolean}} [options] - Horizontal pixel
 *   repetition (`scale`) and whether to emit ANSI codes (`useColour`, default true).
 * @returns {string} Rendered sprite, one line per sprite row.
 */
function renderSprite(sprite, options = {}) {
  validateSprite(sprite);
  const { scale = 2, useColour = true } = options;
  if (!Number.isInteger(scale) || scale < 1 || scale > 8) {
    throw new RangeError('scale must be an integer between 1 and 8');
  }
  const lines = sprite.map((row) => {
    let line = '';
    let active = null;
    for (const ch of row) {
      if (!(ch in PALETTE)) throw new Error(`unknown palette character: ${JSON.stringify(ch)}`);
      const code = PALETTE[ch];
      if (useColour && code !== active) {
        line += code === null ? ANSI.reset : code;
        active = code;
      }
      line += ' '.repeat(scale);
    }
    return line + (useColour ? ANSI.reset : '');
  });
  return lines.join('\n');
}

/**
 * Render several sprites side-by-side with a gap, padding shorter sprites.
 * @param {string[][]} sprites - Sprite arrays to compose horizontally.
 * @param {{scale?: number, gap?: number, useColour?: boolean}} [options] - Rendering options.
 * @returns {string} Composed sprite sheet.
 */
function renderSpritesSideBySide(sprites, options = {}) {
  const { scale = 2, gap = 4, useColour = true } = options;
  sprites.forEach(validateSprite);
  const height = Math.max(...sprites.map((s) => s.length));
  const rendered = sprites.map((s) => renderSprite(s, { scale, useColour }).split('\n'));
  const widths = rendered.map((lines) => {
    let plain = '';
    lines.forEach((line) => { plain += line.replace(/\x1b\[[0-9;]*m/g, '') + '\n'; });
    return plain.split('\n')[0].length;
  });
  const out = [];
  for (let y = 0; y < height; y++) {
    const parts = rendered.map((lines, i) => {
      if (y < lines.length) return lines[y] + ' '.repeat(widths[i] - lines[y].replace(/\x1b\[[0-9;]*m/g, '').length);
      return ' '.repeat(widths[i]);
    });
    out.push(parts.join(' '.repeat(gap)));
  }
  return out.join('\n');
}

/**
 * Demo entry point printed when run directly with Node.js.
 * @returns {void}
 */
function main() {
  console.log('=== Pixel art (ANSI background colours) ===');
  console.log(renderSpritesSideBySide([SPRITES.heart, SPRITES.rocket, SPRITES.mushroom, SPRITES.spaceInvader], { scale: 2, gap: 3 }));
  console.log('\n=== Plain-text heart (useColour: false) ===');
  console.log(renderSprite(SPRITES.heart, { scale: 1, useColour: false }));
  console.log('\nLegend: each character becomes `scale` coloured spaces; "." is transparent.');
}

if (require.main === module) main();

module.exports = { PALETTE, SPRITES, renderSprite, renderSpritesSideBySide };
