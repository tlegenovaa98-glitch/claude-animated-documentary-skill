// 10-second block-style demo: Noob walks into BLOCK TOWN, Bacon snaps to shock 2 frames before the punch frame, Admin.
//   node src/engine/render.mjs BloxDemo            (full mp4)     node src/engine/render.mjs BloxDemo --still=200
import { makeFilm } from "../engine/film";
import { buildPlan, act, blinkAt, exprAt, P, Shot } from "../engine/shots";
import { LK, SetDef } from "../engine/types";
import { NOOB, BACON, ADMIN } from "../engine/blox";
import { TOWN, LIGHT } from "./town";

const SETS: Record<string, SetDef> = { // warm sun key, blue shade side
  town: { set: TOWN, bg: "#8fd2ff", light: LIGHT, look: LK("#fffaf0", "#8fa6f0", "#fff0c0", 0.8, 0.14, "#1c2c78", 0.28) },
};
const HIT = 170; // the "punch word" frame (in an episode: W("l03", "ban"))
const SHOTS: Shot[] = [
  { set: "town", a: 0, from: P(900, 540, 1.0), to: P(1100, 520, 1.1), ctx: { sign: "BLOCK TOWN", at: 10 },
    cast: (f, s) => [act("walk", NOOB, 420 + f * 3, 1000, 520, s, { mode: "stroll", phase: f / 22, expr: "happy", blink: blinkAt(f, 1) })] },
  { set: "town", a: 100, from: P(760, 560, 1.35), to: P(820, 540, 1.45), ctx: { sign: "BLOCK TOWN" },
    cast: (f, s) => [act("walk", BACON, 760, 1000, 560, s, { expr: exprAt(f + 100, [[0, "smug"], [HIT, "shock"]]), talk: f + 100 < HIT ? 0.5 + 0.5 * Math.sin(f * 0.8) : 0, blink: blinkAt(f, 2), look: 0.5 }),
      act("walk", NOOB, 1180, 1000, 520, s, { expr: exprAt(f + 100, [[0, "grin"], [HIT, "panic"]]), blink: blinkAt(f, 1), look: -0.6 })] },
  { set: "town", a: 220, from: P(980, 520, 1.2), to: P(1000, 500, 1.32), ctx: { sign: "BANNED" },
    cast: (f, s) => [act("walk", ADMIN, 720, 1000, 600, s, { expr: "angry", r: [120, -60], blink: blinkAt(f, 3), talk: 0.5 + 0.5 * Math.sin(f * 0.7) })] },
];
const SUBS = [
  { at: 6, end: 96, text: "Every story starts with a noob." },
  { at: 104, end: 216, text: "And every noob meets... trouble." },
  { at: 224, end: 296, text: "Then the admin shows up." },
];
export const BLOX_TOTAL = 300;
export const BloxDemo = makeFilm(buildPlan(SETS, SHOTS, BLOX_TOTAL, [], SUBS));
