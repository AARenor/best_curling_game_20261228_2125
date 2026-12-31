export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const STONE_RADIUS = 23;

export const SHEET = {
  left: 270, right: 1010, top: 92, bottom: 650,
  centerX: 640, houseY: 250, hackY: 580,
};
export const HOUSE = { x: 640, y: 250, radii: [158, 116, 74, 36] };
export const TEAMS = [
  { name: 'TIDELINE', short: 'TIDE', color: '#00c9b7', dark: '#07566b', pale: '#dcfff8' },
  { name: 'SOLAR FLARE', short: 'FLARE', color: '#ff6b4a', dark: '#8e3428', pale: '#fff0e8' },
];
export const MATCH = { ends: 2, stonesPerTeam: 4, throwsPerEnd: 8, aiUnitMs: 700 };
export const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Consolas, monospace';
