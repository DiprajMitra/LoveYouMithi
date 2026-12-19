/** Shared warm palette. Kept small so every sprite reads as the same "world". */
export const PAL = {
  // skin
  skin: '#d99a6c',
  skinLight: '#eab184',
  skinShade: '#b9774c',
  skinDeep: '#8f5636',
  blush: '#e8786a',

  // hair
  hair: '#1b1622',
  hairHi: '#35303f',
  hairShade: '#0e0b13',

  // neutrals
  ink: '#231a2e',
  white: '#fff8ee',
  cream: '#f6e7c8',
  paper: '#fbf3e2',
  grey: '#9a93a6',
  greyDark: '#5a5468',
  shadow: 'rgba(22, 12, 32, 0.35)',

  // warm
  marigold: '#ffb62e',
  marigoldDeep: '#e8861a',
  amber: '#ff9d3c',
  rose: '#f25f7a',
  roseDeep: '#c73a5c',
  crimson: '#b3203a',
  maroon: '#7a1830',
  pink: '#f7a8c0',
  pinkSoft: '#fbd3de',
  heart: '#ff4f73',

  // greens
  grass: '#4f9a4a',
  grassLight: '#6dba58',
  grassDark: '#3b7a40',
  leaf: '#2f6b46',
  leafDark: '#1f4a35',
  mint: '#a8d8a0',
  sage: '#9fc08a',
  teal: '#3fb6a8',
  tealDeep: '#237a78',
  ocean: '#3a8fc9',
  oceanDeep: '#1f5c96',
  oceanFoam: '#d6f3f5',

  // blues
  sky: '#1b2148',
  night: '#12132e',
  nightDeep: '#0a0b1c',
  dusk: '#3b2a5c',
  plum: '#5b3b7a',
  royal: '#2f4fb3',
  navy: '#1d2a5a',
  denim: '#3a4f86',
  baby: '#8fd0f5',

  // browns
  wood: '#8a5a3a',
  woodLight: '#b98352',
  woodDark: '#5c3824',
  brick: '#b5483a',
  brickDark: '#8a2f2b',
  brickLight: '#d06a4c',
  sand: '#f0d9a4',
  sandDark: '#d9b877',

  // lights
  glow: '#ffe9a8',
  candle: '#ffd86b',
  flame: '#ff8a2a',
  firefly: '#f4ff9a',
} as const;

export type Dir = 'down' | 'up' | 'left' | 'right';
export const DIRS: readonly Dir[] = ['down', 'up', 'left', 'right'];
