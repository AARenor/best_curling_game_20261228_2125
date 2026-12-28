export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const STONE_RADIUS = 15;

export const SHEET = {
  left: 205, right: 855, top: 62, bottom: 664,
  centerX: 530, houseY: 190, hackY: 596,
};

export const HOUSE = { x: 530, y: 190, radii: [124, 94, 64, 34] };

export const TEAMS = [
  { name: 'AURORA', short: 'BLUE', color: '#55d9ff', dark: '#147a9c', pale: '#d9f7ff' },
  { name: 'EMBER', short: 'RED', color: '#ff806c', dark: '#a83f3d', pale: '#fff0e8' },
];

export const MATCH = { ends: 2, stonesPerTeam: 4, throwsPerEnd: 8, aiUnitMs: 700 };
export const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Consolas, monospace';
