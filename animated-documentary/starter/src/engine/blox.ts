// Block characters in the R6 style (our own drawings): square yellow head with slightly rounded corners, box torso,
// box arms and legs without fingers, every part a plastic block (blocks.ts) with a 3px black outline. The face is a flat
// decal: big eyes + thick brows that SNAP to a new emotion (no tween) — schedule the snap 0-3 frames before the
// punch word with exprAt() in shots.ts. Same design box as rig.ts: 600 x 1000, soles at y = 975. Same HOpts.
import type { Pen } from "./pen";
import { mix } from "./pen";
import type { HExpr, HOpts, P2 } from "./rig";
import { blk, px, BINK, WARM } from "./blocks";

export type BOutfit = {
  blox: true; skin: string; torso: string; legs: string;
  /** sleeve colour (hands stay skin); omit for bare skin arms */ arms?: string;
  /** torso decal: open jacket over a shirt strip, optional tie, zipper line */ shirt?: string; tie?: string; zip?: boolean;
  hair?: "bacon" | "none"; hairCol?: string; crown?: boolean; /** glowing eye colour (admin) */ eyeCol?: string;
};
export const NOOB: BOutfit = { blox: true, skin: "#f5cd30", torso: "#1f6fd1", legs: "#4ca64a" };
export const BACON: BOutfit = { blox: true, skin: "#f5cd30", torso: "#1d1d24", legs: "#34476f", arms: "#1d1d24", shirt: "#ececf2", zip: true, hair: "bacon", hairCol: "#7b4823" };
export const ADMIN: BOutfit = { blox: true, skin: "#f5cd30", torso: "#121218", legs: "#121218", arms: "#121218", shirt: "#f4f4f8", tie: "#d81f2a", crown: true, eyeCol: "#ff2330" };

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

export const drawBlox = (p: Pen, o: BOutfit, op: HOpts) => {
  const lw = px(p), u = 160, L = op.light ?? -0.5, D = u * 0.2, mode = op.mode ?? "stand", ph = (op.phase ?? 0) * Math.PI * 2;
  const swing = mode === "stroll" ? Math.sin(ph) * 0.38 : 0, bob = mode === "stroll" ? Math.abs(Math.cos(ph)) * 12 : 0;
  const cx = 300 + (op.shake ?? 0) * Math.sin(ph * 40) * 6, sole = 975, hip = (mode === "sit" ? sole - u * 0.75 : sole - 2 * u) - bob - (op.bounce ?? 0) * 14;
  const top = hip - 2 * u, B = { light: L, d: D, lw };
  turn(p, cx, sole, op.lean ?? 0, () => {
    // legs: rigid blocks swinging from the hip (sitting: seen end-on, short and deep)
    for (const s of [-1, 1]) { const lift = mode === "stroll" ? Math.max(0, Math.sin(ph) * s) * 26 : 0; turn(p, cx + s * u * 0.5, hip, mode === "sit" ? 0 : swing * s * 0.4, () =>
      blk(p, cx + (s < 0 ? -u : 0), hip, cx + (s < 0 ? 0 : u), mode === "sit" ? sole : hip + 2 * u - lift, o.legs, { ...B, d: mode === "sit" ? D * 2 : D })); }
    // torso + decal
    blk(p, cx - u, top, cx + u, hip, o.torso, B);
    const g = p.g;
    if (o.shirt) { g.beginPath(); g.moveTo(cx - u * 0.36, top); g.lineTo(cx + u * 0.36, top); g.lineTo(cx + u * 0.2, hip); g.lineTo(cx - u * 0.2, hip); g.closePath();
      g.fillStyle = o.shirt; g.fill(); g.lineWidth = lw; g.strokeStyle = BINK; g.stroke();
      if (o.tie) { g.beginPath(); g.moveTo(cx - u * 0.1, top); g.lineTo(cx + u * 0.1, top); g.lineTo(cx + u * 0.13, top + u * 1.2); g.lineTo(cx, top + u * 1.4); g.lineTo(cx - u * 0.13, top + u * 1.2); g.closePath();
        g.fillStyle = o.tie; g.fill(); g.stroke(); } }
    if (o.zip) { g.lineWidth = lw * 1.4; g.strokeStyle = mix(o.torso, "#9a9ab0", 0.6); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * u * 0.38, top + 4); g.lineTo(cx + s * u * 0.22, hip - 4); g.stroke(); } }
    g.fillStyle = mix(o.torso, BINK, 0.35); g.fillRect(cx - u, hip - u * 0.16, u * 2, u * 0.12); // belt line where torso meets legs
    // arms: swing opposite to the legs, or reach to op.l / op.r (offset from the shoulder, x mirrored like rig.ts)
    for (const s of [-1, 1]) {
      const ax = cx + s * u * 1.5, ay = top + u * 0.3, t = s < 0 ? op.l : op.r;
      const a = t ? Math.atan2(-(s * t[0]), t[1]) : swing * 0.7 + s * 0.05; // walking: both arms tilt the same way = alternating front/back swing
      turn(p, ax, ay, a, () => { const x0 = ax - u / 2, x1 = ax + u / 2;
        if (o.arms) { blk(p, x0, top, x1, top + u * 1.45, o.arms, B); blk(p, x0, top + u * 1.45, x1, top + 2 * u, o.skin, { ...B, d: D * 0.6 }); }
        else blk(p, x0, top, x1, top + 2 * u, o.skin, B); });
    }
    if (op.onHands) op.onHands(p, [cx - u * 1.5, top + 2 * u], [cx + u * 1.5, top + 2 * u]);
    // head: rounded square on the torso, face decal, then hair / crown
    const hw = u * 1.34, hh = u * 1.24, hx0 = cx - hw / 2, hy1 = top - 2, hy0 = hy1 - hh;
    blk(p, hx0, hy0, hx0 + hw, hy1, o.skin, { ...B, r: u * 0.2, d: D * 1.1 });
    face(p, cx, (hy0 + hy1) / 2, hw, mix(o.skin, WARM, 0.1), op, o.eyeCol, lw);
    if (o.hair === "bacon") { const c = o.hairCol ?? "#7b4823", g2 = p.g; // messy swept fringe: jagged block mass over the crown
      const pts: P2[] = [[hx0 - 14, hy0 + hh * 0.3], [hx0 - 26, hy0 - 22], [hx0 + hw * 0.15, hy0 - 60], [hx0 + hw * 0.32, hy0 - 30], [hx0 + hw * 0.5, hy0 - 74], [hx0 + hw * 0.66, hy0 - 34],
        [hx0 + hw * 0.88, hy0 - 58], [hx0 + hw + 22, hy0 - 6], [hx0 + hw + 10, hy0 + hh * 0.22], [hx0 + hw * 0.72, hy0 + 26], [hx0 + hw * 0.5, hy0 + 44], [hx0 + hw * 0.22, hy0 + 22], [hx0 + 8, hy0 + hh * 0.38]];
      p.path(pts, true); g2.fillStyle = c; g2.fill(); g2.lineWidth = lw; g2.strokeStyle = BINK; g2.lineJoin = "miter"; g2.stroke();
      g2.strokeStyle = mix(c, WARM, 0.45); g2.lineWidth = lw * 2; g2.beginPath(); g2.moveTo(hx0 + hw * 0.2, hy0 - 30); g2.lineTo(hx0 + hw * 0.45, hy0 - 48); g2.stroke(); }
    if (o.crown) { const y = hy0 - 6, w = hw * 0.7, x0 = cx - w / 2;
      blk(p, x0, y - u * 0.18, x0 + w, y, "#f2b81e", { ...B, d: D * 0.5 });
      p.path([[x0, y - u * 0.18], [x0, y - u * 0.5], [x0 + w * 0.25, y - u * 0.3], [cx, y - u * 0.56], [x0 + w * 0.75, y - u * 0.3], [x0 + w, y - u * 0.5], [x0 + w, y - u * 0.18]], true);
      g.fillStyle = "#ffcf2e"; g.fill(); g.lineWidth = lw; g.strokeStyle = BINK; g.stroke();
      g.beginPath(); g.arc(cx, y - u * 0.1, u * 0.05, 0, 7); g.fillStyle = "#e0203a"; g.fill(); g.stroke(); }
  });
};
