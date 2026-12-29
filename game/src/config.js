export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const STONE_RADIUS = 16;

export const SHEET = {
  left: 190, right: 860, top: 76, bottom: 650,
  centerX: 525, houseY: 205, hackY: 585,
};

export const HOUSE = { x: 525, y: 205, radii: [128, 96, 64, 32] };

export const TEAMS = [
  { name: 'GLACIER', short: 'GLC', color: '#55d9ff', dark: '#126581', pale: '#e4fbff' },
  { name: 'CINDER', short: 'CND', color: '#ff8b66', dark: '#8e3d32', pale: '#fff0e8' },
];

export const MATCH = { ends: 2, stonesPerTeam: 4, throwsPerEnd: 8, aiUnitMs: 700 };
export const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Consolas, monospace';
