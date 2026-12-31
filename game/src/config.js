export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const STONE_RADIUS = 24;

export const NAME = 'SIXTEEN STONES';
export const HOOK = 'THE ICE CHANGES ITS MIND EVERY END';
export const HOOK_SUB = 'true, swing or grip · read it, then bend the stone';
export const FOOTER_COUNTS = '2 ENDS · 16 STONES · 3 ICE READS · 8 THROWS AN END · 700 MS A RIVAL READ · SEEDED PHYSICS · OFFLINE';
export const FOOTER_CONTROLS = 'MOUSE AIM · 1 DRAW · 2 TAKEOUT · Q / E CURL · HOLD SPACE OR MOUSE TO THROW · F SWEEP · P PAUSE · R RESTART';

export const SHEET = {
  left: 252, right: 928, top: 100, bottom: 650,
  centerX: 590, houseY: 306, hackY: 584,
};
export const HOUSE = { x: 590, y: 306, radii: [148, 108, 68, 31] };
export const TEAMS = [
  { name: 'TIDELINE', short: 'TIDE', color: '#14c8b4', dark: '#0b6e64', pale: '#dcfbf6' },
  { name: 'SOLAR FLARE', short: 'FLARE', color: '#ff8a4c', dark: '#a34a1c', pale: '#ffece0' },
];
export const MATCH = { ends: 2, stonesPerTeam: 4, throwsPerEnd: 8, aiUnitMs: 700 };
export const ICE_READS = [
  { name: 'TRUE ICE', short: 'TRUE', curl: 1, drag: 0.982, advice: 'Neutral read · trust your line' },
  { name: 'SWING ICE', short: 'SWING', curl: 1.38, drag: 0.982, advice: 'Extra bend · start wider' },
  { name: 'GRIP ICE', short: 'GRIP', curl: 0.68, drag: 0.986, advice: 'Holds line · carry weight' },
];

// Broadcast palette: bright ice, warm boards, deep arena, amber accents.
export const ARENA_TOP = '#0d2440';
export const ARENA_BOTTOM = '#061423';
export const PANEL_FILL = 'rgba(9, 30, 52, 0.94)';
export const PANEL_EDGE = 'rgba(110, 176, 246, 0.38)';
export const AMBER = '#ffc24b';
export const ICE_TOP = '#f4fcff';
export const ICE_BOTTOM = '#c9e7fa';
export const BOARD_TOP = '#8a5a30';
export const BOARD_BOTTOM = '#5d3a1c';
export const RING_COLORS = ['#3b82d6', '#ffffff', '#e05252', '#ffffff'];
export const HOG_COLOR = '#d05a5a';
export const INK = '#eaf4ff';
export const DIM = '#9db8d2';

export const TOP_H = 96;
export const FOOTER_Y = 652;
export const LEFT_X = 12;
export const LEFT_W = 228;
export const RIGHT_X = 940;
export const RIGHT_W = 328;

export const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Consolas, monospace';
