export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const STONE_RADIUS = 20;

export const SHEET = {
  left: 252, right: 928, top: 100, bottom: 650,
  centerX: 590, houseY: 306, hackY: 584,
};
export const HOUSE = { x: 590, y: 306, radii: [148, 108, 68, 31] };
export const TEAMS = [
  { name: 'TIDELINE', short: 'TIDE', color: '#00c9b7', dark: '#07566b', pale: '#dcfff8' },
  { name: 'SOLAR FLARE', short: 'FLARE', color: '#ff6b4a', dark: '#8e3428', pale: '#fff0e8' },
];
export const MATCH = { ends: 2, stonesPerTeam: 4, throwsPerEnd: 8, aiUnitMs: 700 };
export const ICE_READS = [
  { name: 'TRUE ICE', short: 'TRUE', curl: 1, drag: 0.982, advice: 'Neutral read · trust your line' },
  { name: 'SWING ICE', short: 'SWING', curl: 1.38, drag: 0.982, advice: 'Extra bend · start wider' },
  { name: 'GRIP ICE', short: 'GRIP', curl: 0.68, drag: 0.986, advice: 'Holds line · carry weight' },
];
export const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Consolas, monospace';
