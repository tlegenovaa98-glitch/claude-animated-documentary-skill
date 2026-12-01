// TOWN SQUARE: plaza of studded paving tiles, a studded grass strip, shops, a fountain, tall blocks behind.
// Two cast slots: "crowd" (behind, gets the depth-of-field blur when the shot sets ctx.dof) and "hero".
import type { Pen } from "../engine/pen";
import type { Layer } from "../engine/types";
import { shape, rect, lin, glow, rgba, hh } from "../engine/kit";
import { blk, blockTree, blockHouse, blockCloud, castShadow, groundStuds, px, BINK } from "../engine/blocks";

export const LIGHT = -0.5;
const G = 760; // horizon / back edge of the plaza
const sky = (p: Pen, f: number) => {
  shape(p, rect(-900, -900, 2820, G), lin(p, 0, -900, 0, G, [[0, "#1f8cff"], [0.6, "#6cc4ff"], [1, "#cdeeff"]]), 0);
  glow(p, 1560, -40, 640, "#fff1c0", 0.95);
  for (let i = 0; i < 7; i++) blockCloud(p, ((i * 520 + f * 0.4) % 3400) - 900, -560 + hh(i, 2) * 620, 110 + hh(i, 5) * 70, LIGHT);
};
const towers = (p: Pen) => { // tall blocks behind the shops
  const cols = ["#e9e4da", "#9fc6e8", "#f0c27a", "#d4d8e0", "#c7e0b0"];
  for (let i = 0; i < 11; i++) { const x = -800 + i * 330, h = 380 + hh(i, 7) * 460, c = cols[i % 5];
    blk(p, x, G - h, x + 270, G, c, { light: LIGHT, d: 40, studs: true });
    for (let r = 0; r < Math.floor(h / 110); r++) for (let k = 0; k < 3; k++) blk(p, x + 30 + k * 80, G - h + 40 + r * 110, x + 80 + k * 80, G - h + 100 + r * 110, "#7fcfff", { light: LIGHT, d: 4, lw: px(p, 2) }); }
};
const shops = (p: Pen) => {
  blockHouse(p, 330, G + 10, 440, LIGHT, "#f4ead8", "#d8402f");
  blockHouse(p, 1600, G + 10, 420, LIGHT, "#f1d9a8", "#2d7de0", "#5a3a2a");
  for (const [x, s] of [[-80, 170], [760, 150], [1180, 150], [2050, 170]]) blockTree(p, x, G + 10, s, LIGHT);
};
const plaza = (p: Pen) => {
  blk(p, -900, G, 2820, G + 70, "#4bb04a", { light: LIGHT, d: 0, gloss: false }); groundStuds(p, -900, 2820, G, G + 70, 960, "#4bb04a", 60); // grass strip
  shape(p, rect(-900, G + 70, 2820, 2200), lin(p, 0, G + 70, 0, 2200, [[0, "#c9c3b8"], [1, "#a29a90"]]), 0);
  const g = p.g; g.strokeStyle = rgba(BINK, 0.45); g.lineWidth = px(p, 2);
  for (let x = -2600; x < 4600; x += 150) { g.beginPath(); g.moveTo(960 + (x - 960) * 0.35, G + 70); g.lineTo(x, 2200); g.stroke(); }
  for (let y = G + 90, k = 24; y < 2200; k *= 1.18, y += k) { g.beginPath(); g.moveTo(-900, y); g.lineTo(2820, y); g.stroke(); }
  groundStuds(p, -900, 2820, G + 70, 2200, 960, "#bdb6aa", 150);
  shape(p, rect(-900, G + 70, 2820, G + 90), rgba(BINK, 0.25), 0);
};
const fountain = (p: Pen, f: number) => { // stepped block fountain in the middle of the square
  castShadow(p, 700, 1220, 930, 260, LIGHT);
  blk(p, 700, 860, 1220, 930, "#b8b0a4", { light: LIGHT, d: 30, studs: true });
  blk(p, 760, 800, 1160, 862, "#3aa0ff", { light: LIGHT, d: 26 });
  blk(p, 900, 640, 1020, 802, "#b8b0a4", { light: LIGHT, d: 22 });
  const g = p.g; g.fillStyle = rgba("#bfe8ff", 0.75); for (let i = 0; i < 6; i++) { const t = ((f * 0.04 + i / 6) % 1); g.fillRect(940 + Math.sin(i * 2) * 30, 620 - 120 * Math.sin(t * Math.PI), 18, 18); }
};
const lamps = (p: Pen) => { for (const x of [120, 1800]) { castShadow(p, x - 20, x + 20, 1180, 600, LIGHT);
  blk(p, x - 18, 600, x + 18, 1180, "#2a2a34", { light: LIGHT, d: 12 }); blk(p, x - 50, 550, x + 50, 610, "#fff2b0", { light: LIGHT, d: 20 }); } };

export const PLAZA: Layer[] = [
  { par: 0.78, draw: sky }, { par: 0.86, draw: towers }, { par: 0.93, draw: plaza }, { par: 0.93, draw: shops },
  { par: 0.96, draw: fountain }, { par: 0.96, cast: "crowd" }, { par: 1.0, draw: lamps }, { par: 1.0, cast: "hero" },
];
