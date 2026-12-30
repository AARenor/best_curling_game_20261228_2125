export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const STONE_RADIUS = 20;

export const SHEET = {
  left: 282, right: 998, top: 88, bottom: 656,
  centerX: 640, houseY: 248, hackY: 584,
};
export const HOUSE = { x: 640, y: 248, radii: [148, 110, 72, 34] };
export const TEAMS = [
  { name: 'TIDELINE', short: 'TIDE', color: '#20d5c2', dark: '#0b6f73', pale: '#dcfff8' },
  { name: 'SOLAR FLARE', short: 'FLARE', color: '#ff7b5c', dark: '#9e4038', pale: '#fff0e8' },
];
export const MATCH = { ends: 2, stonesPerTeam: 4, throwsPerEnd: 8, aiUnitMs: 700 };
export const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Consolas, monospace';
