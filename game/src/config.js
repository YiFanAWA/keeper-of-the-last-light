// Keeper of the Last Light — configuration.
// One place for every constant the game shares: canvas size, palette,
// hotspot geometry, items, and every line of dialogue.

const CFG = {
  width: 1280,
  height: 720,

  // Layout bands (top to bottom).
  topBar: { y: 0, h: 44 },
  scene: { y: 44, h: 512 },
  dialogueBar: { y: 556, h: 84 },
  inventory: { y: 640, h: 80 },

  palette: {
    wallTop: '#3a2b4d',
    wallBottom: '#241a33',
    wainscot: '#4a3223',
    floor: '#5d4128',
    floorDark: '#4a3220',
    rug: '#7a2e35',
    rugEdge: '#c9a227',
    brass: '#d9a441',
    brassDark: '#9a6f22',
    glassDark: '#20263f',
    glassLit: '#ffd977',
    beam: '#ffe9a8',
    skyDusk: '#2e2a55',
    skyDeep: '#191430',
    sea: '#22414f',
    seaLight: '#3d7a8c',
    cream: '#f2e3c6',
    parchment: '#efe0bd',
    ink: '#2b2118',
    cat: '#e8913a',
    catDark: '#b96a1e',
    catCream: '#f7e3c2',
    red: '#b03a2e',
    teal: '#2e7d6b',
  },

  // The three main hotspots the screenshots must show, plus the character
  // and the two small props that can waste a match.
  hotspots: {
    window: { x: 195, y: 235, r: 118, label: 'Window' },
    lamp: { x: 640, y: 285, r: 135, label: 'Great Lamp' },
    chest: { x: 1065, y: 440, r: 95, label: 'Wooden Chest', labelAbove: true },
    momo: { x: 845, y: 425, r: 88, label: 'Momo' },
    candle: { x: 150, y: 505, r: 42, label: 'Candle' },
    stove: { x: 335, y: 505, r: 42, label: 'Stove' },
  },

  items: {
    matches: { id: 'matches', name: 'Matches', startCount: 2 },
    key: { id: 'key', name: 'Brass Key', startCount: 1 },
    lens: { id: 'lens', name: 'Star Lens', startCount: 0 },
  },

  dialogue: {
    intro:
      'The last boat is out there in the dark. Light the great lamp before the night swallows the sea — and mind the matches. I only have two.',
    hintStart:
      'The star lens is locked in the chest. The brass key should open it.',
    hintHasLens: 'The lens clicks into the lamp. Now it needs a flame.',
    hintLensFitted: 'Light the lamp — select the matches, then click the lamp.',
    hintOneMatch: 'One match left. Make it count.',
    hintWaste:
      'Careful — every match spent is one less for the lamp.',
    lampNoLens:
      'The lamp is dark. Its star lens is missing — light alone will not reach the sea.',
    lampNeedFlame:
      'The lens is in place. It needs a flame — select the matches first.',
    lampKey: "The key doesn't fit the lamp. It fits a lock, not a lamp.",
    lampLit: 'The lamp burns bright. The beam is out on the water.',
    chestLocked: 'Locked tight. The brass key should open it.',
    chestOpen:
      "The lock clicks open! Inside, wrapped in Grandma's cloth: the star lens.",
    chestEmpty: 'Empty now, except for cedar and dust.',
    chestMatches:
      'Setting the chest on fire seems unwise. Momo glares at you.',
    windowDark:
      'The last boat waits beyond the dark water, watching for our light.',
    windowLit: 'There she is — the boat, sailing home on the beam!',
    candleLit: 'A small flame blooms. Pretty — but it will not guide any boat.',
    candleAgain: 'The candle burns steady and small.',
    stoveLit: 'The stove ticks warm. The kettle will sing, but the sea stays dark.',
    stoveAgain: 'The stove hums. Tea can wait — the boat cannot.',
    momoIdle: 'Momo flicks an ear. "Well? The night is not getting any lighter."',
    win: 'The beam finds the boat! The last boat is home. The light holds.',
    lose: 'The last match is gone, and the night fell dark. The boat is still out there...',
  },

  objective: 'Light the great lamp before the last boat comes home',
  title: 'Keeper of the Last Light',
  subtitle: 'a tiny point-and-click tale',
  howto:
    'Click to look. Click an item, then click a thing, to use it. ' +
    'Keys 1-3 pick items, R starts over, M mutes.',
};
