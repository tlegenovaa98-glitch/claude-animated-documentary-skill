// Blocky plastic-brick world (Roblox-like look, our own drawings). One primitive, `blk`: a box seen from slightly above
// with a warm lit top face, a cool blue shaded side face, a glossy plastic front and a crisp 3px black outline.
// Side faces sit on the side AWAY from the key light, so pass the set's light angle (Seg.light / SetDef.light).
import type { Pen } from "./pen";
import { mix, shade } from "./pen";
import { rrect, rect, rgba, CTX } from "./kit";

type P2 = [number, number];
export const BINK = "#0e0e12";
export const WARM = "#fff1c8", COOL = "#2f4fae";
/** outline colour: black, or invisible when the shot sets ctx.ink = false (soft "3D render" finish) */
export const OL = () => (CTX.ink === false ? "rgba(0,0,0,0)" : BINK);
/** line width that is exactly `px` screen pixels whatever the camera zoom / actor scale */
export const px = (p: Pen, n = 3) => { const m = p.g.getTransform(); return n / (Math.hypot(m.a, m.b) || 1); };
/** extrusion vector: up, and sideways away from the light (light = angle the key light comes FROM) */
export const depth = (light: number, d: number): P2 => [-Math.sign(Math.cos(light) || 1) * d * 0.7, -d];

const fillLine = (p: Pen, pts: P2[], fill: string | CanvasGradient, lw: number) => {
  const g = p.g; p.path(pts, true); g.fillStyle = fill; g.fill(); g.lineJoin = "round"; g.lineWidth = lw; g.strokeStyle = OL(); g.stroke();
};
export type BlkO = { d?: number; light?: number; r?: number; studs?: boolean; gloss?: boolean; lw?: number };
/** a plastic block x0..x1, y0..y1 (front face), depth d toward the back */
export const blk = (p: Pen, x0: number, y0: number, x1: number, y1: number, col: string, o: BlkO = {}) => {
  const lw = o.lw ?? px(p), d = o.d ?? Math.min(x1 - x0, y1 - y0) * 0.22, [dx, dy] = depth(o.light ?? -0.5, d);
  const top = mix(col, WARM, 0.38), side = mix(shade(col, 0.66), COOL, 0.45);
  // top face then side face (both parallelograms behind the front)
  fillLine(p, [[x0, y0], [x1, y0], [x1 + dx, y0 + dy], [x0 + dx, y0 + dy]], top, lw);
  const sx = dx < 0 ? x0 : x1; fillLine(p, [[sx, y0], [sx + dx, y0 + dy], [sx + dx, y1 + dy], [sx, y1]], side, lw);
  if (o.studs) { const n = Math.max(1, Math.round((x1 - x0) / Math.max(d * 1.6, 1))), w = (x1 - x0) / n, g = p.g;
    for (let i = 0; i < n; i++) { const cx = x0 + w * (i + 0.5) + dx * 0.5, cy = y0 + dy * 0.5;
      g.beginPath(); g.ellipse(cx, cy - d * 0.12, w * 0.3, Math.abs(dy) * 0.22, 0, 0, 7); g.fillStyle = mix(top, WARM, 0.3); g.fill(); g.lineWidth = lw * 0.7; g.strokeStyle = OL(); g.stroke(); } }
  const r = o.r ?? 0, front = r > 0 ? rrect(x0, y0, x1, y1, r) : rect(x0, y0, x1, y1);
  const gr = p.g.createLinearGradient(x0, y0, x0, y1); gr.addColorStop(0, mix(col, WARM, 0.1)); gr.addColorStop(1, mix(col, COOL, 0.12));
  fillLine(p, front, gr, lw);
  if (o.gloss !== false) { const g = p.g; g.save(); p.path(front, true); g.clip(); // plastic sheen: one soft diagonal highlight
    const w = x1 - x0, h = y1 - y0; g.fillStyle = rgba("#ffffff", 0.22);
    g.beginPath(); g.moveTo(x0 + w * 0.08, y0); g.lineTo(x0 + w * 0.34, y0); g.lineTo(x0 + w * 0.08, y0 + h * 0.5); g.lineTo(x0, y0 + h * 0.5); g.closePath(); g.fill(); g.restore(); }
};
/** blue cast shadow on the ground, falling away from the light, from a footprint x0..x1 at y of an object h tall */
export const castShadow = (p: Pen, x0: number, x1: number, y: number, h: number, light: number) => {
  const s = -Math.sign(Math.cos(light) || 1), g = p.g; g.save(); g.globalCompositeOperation = "multiply"; g.filter = "blur(5px)";
  p.path([[x0, y], [x1, y], [x1 + s * h * 0.55, y + h * 0.16], [x0 + s * h * 0.55, y + h * 0.16]], true); g.fillStyle = rgba("#3a58c8", 0.42); g.fill(); g.restore();
};
/** studs on a flat ground band y0..y1 seen in perspective (rows get wider toward the camera), vanishing x = vx */
export const groundStuds = (p: Pen, x0: number, x1: number, y0: number, y1: number, vx: number, col: string, step = 70) => {
  const g = p.g, lw = px(p, 1.5), top = mix(col, WARM, 0.35), rim = mix(shade(col, 0.6), COOL, 0.4);
  for (let y = y0 + 8, k = 0.35; y < y1; y += step * k * 0.55, k *= 1.07) {
    const sp = step * k, r = sp * 0.28;
    for (let x = vx + ((x0 - vx) * (0.4 + k * 0.6)); x < x1 + (x1 - vx) * k; x += sp) {
      g.beginPath(); g.ellipse(x, y + r * 0.2, r, r * 0.42, 0, 0, 7); g.fillStyle = rim; g.fill();
      g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, 0, 7); g.fillStyle = top; g.fill(); g.lineWidth = lw; g.strokeStyle = rgba(BINK, 0.7); g.stroke(); }
  }
};
/** square tree: brown trunk block + stacked green cube canopy, feet at (x, y) */
export const blockTree = (p: Pen, x: number, y: number, s: number, light: number, leaf = "#4fb34a") => {
  castShadow(p, x - s * 0.5, x + s * 0.5, y, s * 1.6, light);
  blk(p, x - s * 0.14, y - s * 0.9, x + s * 0.14, y, "#8a5a32", { light, d: s * 0.08 });
  blk(p, x - s * 0.5, y - s * 1.7, x + s * 0.5, y - s * 0.8, leaf, { light, d: s * 0.22, r: s * 0.04 });
  blk(p, x - s * 0.32, y - s * 2.15, x + s * 0.32, y - s * 1.7, mix(leaf, WARM, 0.12), { light, d: s * 0.16, r: s * 0.04 });
};
/** block house: walls, stepped roof, door, two windows, feet at y, centre x, width w */
export const blockHouse = (p: Pen, x: number, y: number, w: number, light: number, wall = "#e8e2d4", roof = "#d2473a", door = "#7a4a2a") => {
  const h = w * 0.62, x0 = x - w / 2, x1 = x + w / 2;
  castShadow(p, x0, x1, y, h * 1.3, light);
  blk(p, x0, y - h, x1, y, wall, { light, d: w * 0.16 });
  for (let i = 0; i < 3; i++) { const k = i * w * 0.14; blk(p, x0 - w * 0.05 + k, y - h - w * 0.1 * (i + 1), x1 + w * 0.05 - k, y - h - w * 0.1 * i, shade(roof, 1 - i * 0.06), { light, d: w * 0.12, studs: i === 2 }); }
  blk(p, x - w * 0.1, y - h * 0.55, x + w * 0.1, y, door, { light, d: w * 0.02 });
  for (const s of [-1, 1]) blk(p, x + s * w * 0.3 - w * 0.09, y - h * 0.75, x + s * w * 0.3 + w * 0.09, y - h * 0.45, "#8fd6ff", { light, d: w * 0.02 });
};
/** blocky cloud: a few white slabs */
export const blockCloud = (p: Pen, x: number, y: number, s: number, light: number) => {
  blk(p, x - s, y - s * 0.34, x + s, y, "#ffffff", { light, d: s * 0.3, gloss: false });
  blk(p, x - s * 0.62, y - s * 0.7, x + s * 0.5, y - s * 0.34, "#ffffff", { light, d: s * 0.26, gloss: false });
  blk(p, x - s * 0.25, y - s * 0.98, x + s * 0.2, y - s * 0.7, "#ffffff", { light, d: s * 0.2, gloss: false });
};
