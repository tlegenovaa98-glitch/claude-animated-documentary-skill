// R6-style block characters (our own drawings): yellow barrel head (cylinder with strongly rounded top/bottom), box
// torso, box arms and legs without fingers, 3px black outline at any zoom. Arms hinge at the torso's top outer corner
// (shoulder joint) so they never detach. The face is a flat decal: big eyes + thick brows that SNAP to a new emotion
// (no tween) — schedule the snap 0-3 frames before the punch word with exprAt() in shots.ts.
// Same design box as rig.ts: 600 x 1000, soles at y = 975. Same HOpts.
import type { Pen } from "./pen";
import { mix } from "./pen";
import type { HExpr, HOpts, P2 } from "./rig";
import { blk, px, BINK, WARM, COOL, OL } from "./blocks";
import { rrect, curve3, rgba, F as FONT } from "./kit";

export type BOutfit = {
  blox: true; skin: string; torso: string; legs: string;
  /** sleeve colour (hands stay skin); omit for bare skin arms. cuff = band between sleeve and hand */ arms?: string; cuff?: string;
  /** torso: shirt strip (open jacket) or, with lapel, a suit V; tie; zipper; hood behind the head; rib = bomber ribbing */
  shirt?: string; tie?: string; zip?: boolean; lapel?: string; hood?: boolean; rib?: string;
  hair?: "bacon" | "short" | "swept" | "none"; hairCol?: string;
  /** baseball cap, optional glowing letter on the front */ cap?: { col: string; letter?: string; glow?: string };
  crown?: boolean; /** glowing eye colour (admin) */ eyeCol?: string;
};
const Y = "#f5cd30", BEIGE = "#f3d4b4"; // noob yellow / default avatar beige
export const NOOB: BOutfit = { blox: true, skin: Y, torso: "#1f6fd1", legs: "#4ca64a" };
export const BACON: BOutfit = { blox: true, skin: BEIGE, torso: "#1b1b22", legs: "#34476f", arms: "#1b1b22", shirt: "#f2f2f6", zip: true, hair: "bacon", hairCol: "#7a4421" };
export const ADMIN: BOutfit = { blox: true, skin: BEIGE, torso: "#121218", legs: "#121218", arms: "#22222c", cuff: "#f4f4f8", shirt: "#f4f4f8", lapel: "#8e8e9c", tie: "#d81f2a", crown: true, eyeCol: "#ff2330" };
/** guy in a black cap with a glowing green B and a bomber jacket */
export const CAPPER: BOutfit = { blox: true, skin: BEIGE, torso: "#2f3b2a", legs: "#262c3e", arms: "#2f3b2a", rib: "#e2781e", cuff: "#e2781e", zip: true, cap: { col: "#16161c", letter: "B", glow: "#3dff6e" } };
/** background residents */
export const HOODIE: BOutfit = { blox: true, skin: BEIGE, torso: "#d8395a", legs: "#2a2a34", arms: "#d8395a", hood: true, hair: "short", hairCol: "#2a1c14" };
export const BLONDE: BOutfit = { blox: true, skin: BEIGE, torso: "#f2f2f2", legs: "#2f5fb0", hair: "swept", hairCol: "#d9b878" };
/** suit guy: swept blonde hair, black suit, white shirt, thin black tie */
export const SUIT: BOutfit = { blox: true, skin: BEIGE, torso: "#141418", legs: "#141418", arms: "#1c1c22", cuff: "#f4f4f8", shirt: "#f4f4f8", lapel: "#141418", tie: "#101014", hair: "swept", hairCol: "#d9b878" };
export const PINK: BOutfit = { blox: true, skin: BEIGE, torso: "#7a3cc8", legs: "#1d1d24", arms: "#7a3cc8", rib: "#f2f2f2", cuff: "#f2f2f2", hair: "short", hairCol: "#ff5fa8" };

type Eye = "dot" | "big" | "arc" | "lid" | "x";
type Mouth = "smile" | "smirk" | "flat" | "frown" | "O" | "open" | "grin" | "grit" | "yell" | "wavy";
/** brow: [raise, tilt] in head widths; tilt > 0 = inner ends down (angry V), < 0 = inner ends up (worried) */
const FACE: Record<HExpr, { eye: Eye; eh?: number; brow: [number, number]; mouth: Mouth }> = {
  neutral: { eye: "dot", brow: [0, 0], mouth: "smile" },     smug: { eye: "lid", brow: [0.02, 0.04], mouth: "smirk" },
  grin: { eye: "dot", brow: [0.05, -0.03], mouth: "grin" },  happy: { eye: "arc", brow: [0.06, -0.02], mouth: "open" },
  shock: { eye: "big", brow: [0.13, -0.05], mouth: "O" },    angry: { eye: "dot", eh: 0.75, brow: [-0.03, 0.1], mouth: "grit" },
  yell: { eye: "dot", eh: 0.85, brow: [-0.02, 0.11], mouth: "yell" }, worried: { eye: "dot", brow: [0.07, -0.09], mouth: "wavy" },
  panic: { eye: "big", brow: [0.13, -0.1], mouth: "yell" },  content: { eye: "arc", brow: [0.02, 0], mouth: "smile" },
  stern: { eye: "lid", brow: [-0.03, 0.05], mouth: "flat" }, pout: { eye: "dot", brow: [0.04, -0.06], mouth: "frown" },
  laugh: { eye: "x", brow: [0.08, -0.03], mouth: "yell" },   sad: { eye: "dot", eh: 0.85, brow: [0.05, -0.11], mouth: "frown" },
  sneaky: { eye: "lid", brow: [-0.01, 0.07], mouth: "smirk" },
};

/** the face decal on the head's front face (centre cx, cy, width w) */
const face = (p: Pen, cx: number, cy: number, w: number, skin: string, op: HOpts, eyeCol: string | undefined, lw: number) => {
  const g = p.g, F = FACE[op.expr ?? "neutral"], blink = op.blink ?? 0, talk = op.talk ?? 0;
  cx += (op.look ?? 0) * w * 0.07;
  const ey = cy - w * 0.1, ink = (c = BINK) => { g.fillStyle = c; g.strokeStyle = c; g.lineCap = "round"; g.lineJoin = "round"; };
  for (const s of [-1, 1]) {
    const ex = cx + s * w * 0.2;
    // brows: thick bars that carry most of the emotion
    const by = ey - w * 0.2 - F.brow[0] * w; ink(); g.lineWidth = w * 0.055;
    g.beginPath(); g.moveTo(cx + s * w * 0.09, by + F.brow[1] * w); g.lineTo(cx + s * w * 0.31, by - F.brow[1] * w * 0.35); g.stroke();
    // eyes
    const e: Eye = blink > 0.6 && F.eye !== "x" ? "arc" : F.eye, k = (F.eh ?? 1) * (1 - blink * 0.5);
    if (e === "arc") { g.lineWidth = w * 0.045; g.beginPath(); g.ellipse(ex, ey + w * 0.04, w * 0.07, w * 0.06, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); continue; }
    if (e === "x") { g.lineWidth = w * 0.045; g.beginPath(); g.moveTo(ex - s * w * 0.07, ey - w * 0.06); g.lineTo(ex + s * w * 0.05, ey); g.lineTo(ex - s * w * 0.07, ey + w * 0.06); g.stroke(); continue; }
    if (e === "big") { g.beginPath(); g.ellipse(ex, ey, w * 0.1, w * 0.13 * k, 0, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = lw; ink(); g.stroke();
      g.beginPath(); g.ellipse(ex + (op.look ?? 0) * w * 0.03, ey, w * 0.035, w * 0.045 * k, 0, 0, 7); ink(eyeCol ?? BINK); g.fill(); continue; }
    g.beginPath(); g.ellipse(ex, ey, w * 0.062, w * 0.11 * k, 0, 0, 7); ink(eyeCol ?? BINK); g.fill();
    if (eyeCol) { g.save(); g.globalCompositeOperation = "screen"; g.shadowColor = eyeCol; g.shadowBlur = w * 0.15; g.fill(); g.restore(); }
    g.beginPath(); g.ellipse(ex - w * 0.02, ey - w * 0.045 * k, w * 0.02, w * 0.03 * k, 0, 0, 7); g.fillStyle = "#ffffff"; g.fill(); // catch-light
    if (e === "lid") { g.fillStyle = skin; g.fillRect(ex - w * 0.08, ey - w * 0.13 * k, w * 0.16, w * 0.12 * k);
      ink(); g.lineWidth = w * 0.03; g.beginPath(); g.moveTo(ex - w * 0.08, ey - w * 0.01 * k); g.lineTo(ex + w * 0.08, ey - w * 0.01 * k); g.stroke(); }
  }
  // mouth (talk opens any closed mouth)
  const my = cy + w * 0.22; let m: Mouth = F.mouth; if (talk > 0.15 && ["smile", "smirk", "flat", "frown", "wavy"].includes(m)) m = "open";
  const open = Math.max(talk, 0.6); ink(); g.lineWidth = w * 0.04;
  const shapeD = (hw: number, h: number, teeth: boolean) => { g.beginPath(); g.moveTo(cx - hw, my - h * 0.2); g.lineTo(cx + hw, my - h * 0.2);
    g.quadraticCurveTo(cx + hw, my + h, cx, my + h); g.quadraticCurveTo(cx - hw, my + h, cx - hw, my - h * 0.2); g.closePath(); ink("#2a0b10"); g.fill();
    g.save(); g.clip(); g.fillStyle = "#e04a5a"; g.beginPath(); g.ellipse(cx, my + h, hw * 0.6, h * 0.45, 0, 0, 7); g.fill();
    if (teeth) { g.fillStyle = "#ffffff"; g.fillRect(cx - hw, my - h * 0.2, hw * 2, h * 0.32); } g.restore(); ink(); g.lineWidth = lw; g.stroke(); };
  if (m === "smile") { g.beginPath(); g.moveTo(cx - w * 0.17, my); g.quadraticCurveTo(cx, my + w * 0.13, cx + w * 0.17, my); g.stroke(); }
  else if (m === "smirk") { g.beginPath(); g.moveTo(cx - w * 0.12, my + w * 0.04); g.quadraticCurveTo(cx + w * 0.06, my + w * 0.07, cx + w * 0.17, my - w * 0.03); g.stroke(); }
  else if (m === "flat") { g.beginPath(); g.moveTo(cx - w * 0.12, my + w * 0.03); g.lineTo(cx + w * 0.12, my + w * 0.03); g.stroke(); }
  else if (m === "frown") { g.beginPath(); g.moveTo(cx - w * 0.14, my + w * 0.08); g.quadraticCurveTo(cx, my - w * 0.04, cx + w * 0.14, my + w * 0.08); g.stroke(); }
  else if (m === "wavy") { g.beginPath(); g.moveTo(cx - w * 0.15, my + w * 0.04); for (let i = 1; i <= 4; i++) g.lineTo(cx - w * 0.15 + i * w * 0.075, my + w * (i % 2 ? 0 : 0.04)); g.stroke(); }
  else if (m === "O") { g.beginPath(); g.ellipse(cx, my + w * 0.04, w * 0.06, w * 0.085, 0, 0, 7); ink("#2a0b10"); g.fill(); }
  else if (m === "open") shapeD(w * 0.15, w * 0.15 * open, false);
  else if (m === "grin") shapeD(w * 0.2, w * 0.14, true);
  else if (m === "yell") shapeD(w * 0.19, w * 0.24 * Math.max(open, 0.85), true);
  else if (m === "grit") { const hw = w * 0.17, h = w * 0.09; g.fillStyle = "#ffffff"; g.fillRect(cx - hw, my - h / 2, hw * 2, h); g.lineWidth = lw; g.strokeRect(cx - hw, my - h / 2, hw * 2, h);
    g.beginPath(); g.moveTo(cx - hw, my); g.lineTo(cx + hw, my); for (let i = 1; i < 4; i++) { g.moveTo(cx - hw + (i * hw) / 2, my - h / 2); g.lineTo(cx - hw + (i * hw) / 2, my + h / 2); } g.stroke(); }
};

/** rotate the drawing in fn about pivot (x, y) by a radians (0 = hanging straight down) */
const turn = (p: Pen, x: number, y: number, a: number, fn: () => void) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); fn(); g.restore(); };

/** wavy ribbon a -> b (bent through c): the "bacon strip" — dark rim, brown body, light fat streak */
const strip = (p: Pen, a: P2, c: P2, b: P2, w: number, col: string, lw: number, waves = 2) => {
  const g = p.g, base = curve3(a, c, b, 18), pts = base.map(([x, y], i) => { const n = base[Math.min(i + 1, 18)], q = base[Math.max(i - 1, 0)], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1, o = Math.sin((i / 18) * Math.PI * 2 * waves) * w * 0.35;
    return [x - (dy / L) * o, y + (dx / L) * o] as P2; });
  g.lineCap = "round"; g.lineJoin = "round";
  for (const [ww, cc] of [[w + 2 * lw, mix(col, "#000000", 0.5)], [w, col], [w * 0.28, mix(col, "#f6cfa4", 0.55)]] as [number, string][]) { p.path(pts, false); g.lineWidth = ww; g.strokeStyle = cc; g.stroke(); }
};
/** barrel head: rounded cylinder, horizontal light-to-shade gradient + a vertical specular streak on the lit side */
const barrel = (p: Pen, x0: number, y0: number, x1: number, y1: number, skin: string, L: number, lw: number) => {
  const g = p.g, w = x1 - x0, pts = rrect(x0, y0, x1, y1, w * 0.29), R = Math.cos(L) >= 0, gr = g.createLinearGradient(R ? x0 : x1, 0, R ? x1 : x0, 0);
  gr.addColorStop(0, mix(skin, COOL, 0.42)); gr.addColorStop(0.3, skin); gr.addColorStop(0.74, mix(skin, WARM, 0.35)); gr.addColorStop(1, mix(skin, COOL, 0.15));
  p.path(pts, true); g.fillStyle = gr; g.fill();
  g.save(); p.path(pts, true); g.clip(); const sx = R ? x0 + w * 0.72 : x1 - w * 0.72;
  const sg = g.createLinearGradient(sx - w * 0.07, 0, sx + w * 0.07, 0); sg.addColorStop(0, rgba("#ffffff", 0)); sg.addColorStop(0.5, rgba("#ffffff", 0.42)); sg.addColorStop(1, rgba("#ffffff", 0));
  g.fillStyle = sg; g.fillRect(sx - w * 0.07, y0 + (y1 - y0) * 0.14, w * 0.14, (y1 - y0) * 0.6); g.restore();
  p.path(pts, true); g.lineWidth = lw; g.strokeStyle = OL(); g.lineJoin = "round"; g.stroke();
};
const poly = (p: Pen, pts: P2[], fill: string | CanvasGradient, lw: number) => { const g = p.g; p.path(pts, true); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = OL(); g.lineJoin = "round"; g.stroke(); };

export const drawBlox = (p: Pen, o: BOutfit, op: HOpts) => {
  const lw = px(p), u = 160, L = op.light ?? -0.5, D = u * 0.2, mode = op.mode ?? "stand", ph = (op.phase ?? 0) * Math.PI * 2;
  const swing = mode === "stroll" ? Math.sin(ph) * 0.38 : 0, bob = mode === "stroll" ? Math.abs(Math.cos(ph)) * 12 : 0;
  const cx = 300 + (op.shake ?? 0) * Math.sin(ph * 40) * 6, sole = 975, hip = (mode === "sit" ? sole - u * 0.75 : sole - 2 * u) - bob - (op.bounce ?? 0) * 14;
  const top = hip - 2 * u, B = { light: L, d: D, lw }, g = p.g;
  turn(p, cx, sole, op.lean ?? 0, () => {
    // legs: rigid blocks swinging from the hip (sitting: seen end-on, short and deep)
    for (const s of [-1, 1]) { const lift = mode === "stroll" ? Math.max(0, Math.sin(ph) * s) * 26 : 0; turn(p, cx + s * u * 0.5, hip, mode === "sit" ? 0 : swing * s * 0.4, () =>
      blk(p, cx + (s < 0 ? -u : 0), hip, cx + (s < 0 ? 0 : u), mode === "sit" ? sole : hip + 2 * u - lift, o.legs, { ...B, d: mode === "sit" ? D * 2 : D })); }
    // hood: a soft block behind the head, resting on the shoulders
    if (o.hood) blk(p, cx - u * 0.86, top - u * 0.55, cx + u * 0.86, top + u * 0.25, mix(o.torso, BINK, 0.12), { ...B, r: u * 0.25 });
    // torso + clothing decal
    blk(p, cx - u, top, cx + u, hip, o.torso, B);
    if (o.lapel) { // suit: white shirt V, grey lapels, tie, two buttons
      poly(p, [[cx - u * 0.38, top], [cx + u * 0.38, top], [cx, top + u * 1.05]], o.shirt ?? "#f4f4f8", lw);
      for (const s of [-1, 1]) poly(p, [[cx + s * u * 0.38, top], [cx + s * u * 0.64, top], [cx + s * u * 0.46, top + u * 0.5], [cx + s * u * 0.56, top + u * 0.58], [cx + s * u * 0.04, top + u * 1.1]], o.lapel, lw);
      for (const k of [1.35, 1.65]) { g.beginPath(); g.arc(cx, top + u * k, u * 0.05, 0, 7); g.fillStyle = "#3a3a46"; g.fill(); g.lineWidth = lw; g.strokeStyle = OL(); g.stroke(); }
    } else if (o.shirt) poly(p, [[cx - u * 0.36, top], [cx + u * 0.36, top], [cx + u * 0.24, hip], [cx - u * 0.24, hip]], o.shirt, lw);
    if (o.tie) poly(p, [[cx - u * 0.09, top], [cx + u * 0.09, top], [cx + u * 0.12, top + u * 0.85], [cx, top + u * 1.02], [cx - u * 0.12, top + u * 0.85]], o.tie, lw);
    if (o.zip) { g.lineWidth = lw * 1.4; g.strokeStyle = mix(o.torso, "#b0b0c4", 0.6); const zs = o.shirt ? [-1, 1] : [0];
      for (const s of zs) { g.beginPath(); g.moveTo(cx + s * u * 0.38, top + 4); g.lineTo(cx + s * u * 0.25, hip - 4); g.stroke(); } }
    if (o.rib) { poly(p, [[cx - u, hip - u * 0.26], [cx + u, hip - u * 0.26], [cx + u, hip], [cx - u, hip]], o.rib, lw); poly(p, [[cx - u * 0.5, top], [cx + u * 0.5, top], [cx + u * 0.4, top + u * 0.14], [cx - u * 0.4, top + u * 0.14]], o.rib, lw); }
    if (o.hood) { poly(p, rrect(cx - u * 0.6, hip - u * 0.85, cx + u * 0.6, hip - u * 0.3, u * 0.12), mix(o.torso, BINK, 0.18), lw); // kangaroo pocket + strings
      g.lineWidth = lw * 1.6; g.strokeStyle = "#f2f2f2"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * u * 0.16, top + 4); g.lineTo(cx + s * u * 0.2, top + u * 0.7); g.stroke(); } }
    if (!o.rib) { g.fillStyle = mix(o.torso, BINK, 0.35); g.fillRect(cx - u, hip - u * 0.16, u * 2, u * 0.12); } // belt line
    // arms hinge at the shoulder joint = the torso's top outer corner; op.l / op.r reach toward an offset (x mirrored)
    for (const s of [-1, 1]) {
      const jx = cx + s * u, t = s < 0 ? op.l : op.r;
      const a = t ? Math.atan2(-(s * t[0]), t[1]) : swing * 0.7 - s * 0.03; // walking: both arms tilt the same way = alternating swing
      turn(p, jx, top, a, () => { const x0 = s < 0 ? jx - u : jx, x1 = x0 + u;
        if (o.arms) { const c1 = o.cuff ? 1.3 : 1.45; blk(p, x0, top, x1, top + u * c1, o.arms, B);
          if (o.cuff) blk(p, x0 - 3, top + u * 1.3, x1 + 3, top + u * 1.46, o.cuff, { ...B, d: D * 0.7 });
          blk(p, x0, top + u * 1.46, x1, top + 2 * u, o.skin, { ...B, d: D * 0.6 }); }
        else blk(p, x0, top, x1, top + 2 * u, o.skin, B); });
    }
    if (op.onHands) op.onHands(p, [cx - u * 1.5, top + 2 * u], [cx + u * 1.5, top + 2 * u]);
    // head: barrel on a short neck, face decal (lower when a cap brim / fringe covers the forehead), then hair / cap / crown
    const hw = u * 1.34, hh = u * 1.26, hx0 = cx - hw / 2, hx1 = cx + hw / 2, hy1 = top + 6, hy0 = hy1 - hh, hc = (hy0 + hy1) / 2;
    blk(p, cx - u * 0.34, top - u * 0.16, cx + u * 0.34, top + 4, mix(o.skin, COOL, 0.3), { ...B, d: 4, gloss: false });
    barrel(p, hx0, hy0, hx1, hy1, o.skin, L, lw);
    const fy = o.cap || o.hair === "bacon" || o.hair === "swept" ? hw * 0.07 : 0;
    face(p, cx, hc + fy, hw, mix(o.skin, WARM, 0.12), op, o.eyeCol, lw);
    if (o.hair === "short") { const c = o.hairCol ?? "#2a1c14";
      g.save(); p.path(rrect(hx0, hy0, hx1, hy1, hw * 0.29), true); g.clip();
      poly(p, [[hx0 - 10, hy0 - 10], [hx1 + 10, hy0 - 10], [hx1 + 10, hy0 + hh * 0.3], [cx + hw * 0.2, hy0 + hh * 0.2], [cx - hw * 0.05, hy0 + hh * 0.27], [cx - hw * 0.3, hy0 + hh * 0.18], [hx0 - 10, hy0 + hh * 0.32]], c, lw); g.restore();
      p.path(rrect(hx0, hy0, hx1, hy1, hw * 0.29), true); g.lineWidth = lw; g.strokeStyle = OL(); g.stroke(); }
    if (o.hair === "swept") { const c = o.hairCol ?? "#d9b878", R = Math.cos(L) >= 0 ? 1 : -1; // layered 3D tufts swept to one side
      const lobe = (x: number, y: number, rx: number, ry: number, a: number) => { const gr = g.createLinearGradient(x, y - ry, x + R * rx * 0.4, y + ry);
        gr.addColorStop(0, mix(c, WARM, 0.45)); gr.addColorStop(0.55, c); gr.addColorStop(1, mix(c, "#3a2408", 0.45));
        g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = lw; g.strokeStyle = mix(c, "#2a1a06", 0.55); g.stroke(); };
      for (const s of [-1, 1]) lobe(cx + s * hw * 0.46, hy0 + hh * 0.3, hw * 0.12, hh * 0.26, s * 0.15); // sides over the ears
      for (let k = 0; k < 6; k++) { const t = k / 5; lobe(hx0 + hw * (0.08 + t * 0.84), hy0 - hh * (0.02 + Math.sin(t * Math.PI) * 0.1), hw * 0.2, hh * 0.2, -0.5 + t); }
      for (let k = 0; k < 3; k++) lobe(cx - hw * 0.28 + k * hw * 0.2, hy0 + hh * 0.08, hw * 0.17, hh * 0.13, 0.5 - k * 0.15); } // fringe sweep
    if (o.hair === "bacon") { const c = o.hairCol ?? "#7a4421", w = hw * 0.2;
      g.save(); p.path(rrect(hx0, hy0, hx1, hy1, hw * 0.29), true); g.clip(); poly(p, rrect(hx0 - 20, hy0 - 20, hx1 + 20, hy0 + hh * 0.22, 20), c, lw); g.restore();
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) // long flat strips hanging down both sides of the head
        strip(p, [cx + s * hw * (0.22 + k * 0.14), hy0 - w * 0.3], [cx + s * hw * (0.6 + k * 0.04), hy0 + hh * 0.05], [cx + s * hw * (0.52 + k * 0.03), hy0 + hh * (0.55 + k * 0.13)], w, c, lw, 1);
      for (let k = 0; k < 3; k++) { const x = cx + (k - 1) * hw * 0.22; // fringe strips falling onto the forehead
        strip(p, [x - hw * 0.08, hy0 - w * 0.5], [x + hw * 0.14, hy0 + hh * 0.04], [x + hw * 0.04, hy0 + hh * (0.25 + (k % 2) * 0.05)], w, c, lw, 1); } }
    if (o.cap) { const { col, letter, glow } = o.cap, by = hy0 + hh * 0.26;
      const cg = g.createLinearGradient(hx0, 0, hx1, 0); cg.addColorStop(0, mix(col, COOL, 0.35)); cg.addColorStop(0.7, mix(col, WARM, 0.18)); cg.addColorStop(1, col);
      const ct = hy0 - 24, a0 = hx0 - 8, a1 = hx1 + 8; // dome: rounded top, straight sides down to the brim
      poly(p, [[a0, by], ...curve3([a0, hy0 + hh * 0.12], [a0, ct], [a0 + hw * 0.32, ct]), ...curve3([a1 - hw * 0.32, ct], [a1, ct], [a1, hy0 + hh * 0.12]), [a1, by]], cg, lw);
      poly(p, [[hx0 - 22, by - 4], [hx1 + 22, by - 4], [hx1 + 6, by + hh * 0.1], [hx0 - 6, by + hh * 0.1]], mix(col, WARM, 0.08), lw); // brim
      g.fillStyle = rgba(BINK, 0.35); g.fillRect(hx0 + 4, by + hh * 0.1 + lw, hw - 8, hh * 0.05); // brim shadow on the face
      if (letter) { g.save(); g.font = `${hh * 0.42}px ${FONT.sign}, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
        const gx = cx, gy = hy0 + hh * 0.06; g.shadowColor = glow ?? "#3dff6e"; g.fillStyle = glow ?? "#3dff6e";
        for (const b of [hh * 0.4, hh * 0.2, hh * 0.08]) { g.shadowBlur = b; g.fillText(letter, gx, gy); }
        g.shadowBlur = 0; g.fillStyle = mix(glow ?? "#3dff6e", "#ffffff", 0.3); g.fillText(letter, gx, gy); g.lineWidth = lw * 0.8; g.strokeStyle = OL(); g.strokeText(letter, gx, gy); g.restore(); } }
    if (o.crown) { const y = hy0 + 10, w = hw * 0.78, x0 = cx - w / 2, x1 = x0 + w, R = Math.cos(L) >= 0;
      const gold = (a: number, b: number) => { const gr = g.createLinearGradient(R ? a : b, 0, R ? b : a, 0); gr.addColorStop(0, "#9a5a10"); gr.addColorStop(0.35, "#e8a81a"); gr.addColorStop(0.75, "#ffe27a"); gr.addColorStop(1, "#c78414"); return gr; };
      g.fillStyle = rgba("#3a1a00", 0.35); g.beginPath(); g.ellipse(cx, y + 6, w * 0.55, 14, 0, 0, 7); g.fill(); // shadow on the head
      const tips: P2[] = [[x0, y - u * 0.62], [x0 + w * 0.25, y - u * 0.42], [cx, y - u * 0.74], [x0 + w * 0.75, y - u * 0.42], [x1, y - u * 0.62]];
      poly(p, [[x0, y - u * 0.2], ...tips, [x1, y - u * 0.2]], gold(x0, x1), lw);
      for (const [tx, ty] of [tips[0], tips[2], tips[4]]) { g.beginPath(); g.arc(tx, ty, u * 0.07, 0, 7); g.fillStyle = gold(tx - 12, tx + 12); g.fill(); g.lineWidth = lw; g.strokeStyle = OL(); g.stroke(); }
      blk(p, x0 - 6, y - u * 0.24, x1 + 6, y + 4, "#e8a81a", { ...B, d: D * 0.45 });
      for (const [gx, gc, r] of [[cx, "#e0203a", 0.075], [cx - w * 0.3, "#2a7bff", 0.05], [cx + w * 0.3, "#20c060", 0.05]] as [number, string, number][]) {
        const gy = y - u * 0.1; g.beginPath(); g.arc(gx, gy, u * r, 0, 7); g.fillStyle = gc; g.fill(); g.lineWidth = lw; g.strokeStyle = OL(); g.stroke();
        g.beginPath(); g.arc(gx - u * r * 0.35, gy - u * r * 0.35, u * r * 0.3, 0, 7); g.fillStyle = "#ffffffcc"; g.fill(); } }
  });
};
