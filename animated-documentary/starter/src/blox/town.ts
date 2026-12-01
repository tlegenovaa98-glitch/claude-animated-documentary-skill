// BLOCK TOWN: a bright plastic-brick set. Warm sun top-right (light angle LIGHT), blue shadows, black outlines on every
// block (blocks.ts). CTX.sign / CTX.at = the text on the block sign and the shot-local frame it pops in.
import type { Pen } from "../engine/pen";
import type { Layer } from "../engine/types";
import { shape, rect, lin, glow, soft, rgba, hh, hand, F, CTX, sm } from "../engine/kit";
import { blk, blockTree, blockHouse, blockCloud, px, BINK } from "../engine/blocks";

export const LIGHT = -0.45;
const GROUND = 780;
const sky = (p: Pen, f: number) => {
  shape(p, rect(-700, -500, 2620, GROUND), lin(p, 0, -500, 0, GROUND, [[0, "#3aa4ff"], [0.65, "#8fd2ff"], [1, "#d8f1ff"]]), 0);
  glow(p, 1560, 150, 520, "#fff4c8", 0.9);
  for (let i = 0; i < 5; i++) blockCloud(p, ((i * 610 + f * 0.5) % 3000) - 600, 90 + hh(i, 2) * 200, 90 + hh(i, 5) * 50, LIGHT);
};
const hills = (p: Pen) => { // far stepped green blocks, a little hazy
  for (let i = 0; i < 12; i++) { const x = -700 + i * 290, h = 120 + hh(i, 3) * 180; blk(p, x, GROUND - h, x + 300, GROUND, "#5cbf5a", { light: LIGHT, d: 30, studs: true }); }
  shape(p, rect(-700, GROUND - 320, 2620, GROUND), rgba("#cfeaff", 0.35), 0);
};
const town = (p: Pen) => {
  blockHouse(p, 520, GROUND, 420, LIGHT);
  blockHouse(p, 1380, GROUND, 360, LIGHT, "#f1d9a8", "#2d7de0", "#5a3a2a");
  for (const [x, s] of [[120, 150], [930, 170], [1790, 160], [2200, 140]]) blockTree(p, x, GROUND, s, LIGHT);
};
const ground = (p: Pen) => { // baseplate: green with a stud grid
  blk(p, -700, GROUND, 2620, 1500, "#4bb04a", { light: LIGHT, d: 0, gloss: false });
  const g = p.g; g.strokeStyle = rgba("#1e5e22", 0.35); g.lineWidth = px(p, 1.5);
  for (let x = -700; x < 2620; x += 80) { g.beginPath(); g.moveTo(x, GROUND); g.lineTo(x + (x - 960) * 0.6, 1500); g.stroke(); }
  for (let y = GROUND + 40, k = 40; y < 1500; k *= 1.25, y += k) { g.beginPath(); g.moveTo(-700, y); g.lineTo(2620, y); g.stroke(); }
  shape(p, rect(-700, GROUND, 2620, GROUND + 26), rgba(BINK, 0.18), 0); soft(p, rect(-700, GROUND - 4, 2620, GROUND + 40), 0.3, "#1a3a7a");
};
const sign = (p: Pen, f: number) => { // block sign on two posts; text lives ON the board
  for (const x of [1000, 1300]) blk(p, x - 14, 520, x + 14, GROUND + 60, "#8a5a32", { light: LIGHT, d: 10 });
  blk(p, 940, 420, 1360, 560, "#ffd23a", { light: LIGHT, d: 26, studs: true });
  const k = sm((f - (CTX.at ?? 0)) / 8); p.g.globalAlpha = k;
  hand(p, 1150, 492, CTX.sign ?? "BLOCK TOWN", 72, BINK, { font: F.sign, sh: null, maxW: 380 }); p.g.globalAlpha = 1;
};
const front = (p: Pen) => { blk(p, -260, 860, 80, 1300, "#e0402e", { light: LIGHT, d: 50, studs: true }); blk(p, 1880, 980, 2200, 1300, "#2d7de0", { light: LIGHT, d: 50, studs: true }); };

export const TOWN: Layer[] = [
  { par: 0.8, draw: sky }, { par: 0.87, draw: hills }, { par: 0.95, draw: town }, { par: 1.0, draw: ground },
  { par: 1.0, draw: sign }, { par: 1.0, cast: "walk" }, { par: 1.22, draw: front },
];
