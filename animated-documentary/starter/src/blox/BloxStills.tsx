// Vertical 1080x1920 style test: four heroes on the town square, background blurred (ctx.dof). No audio.
//   node src/engine/render.mjs BloxStills --still=15   (45, 75, 105 for the other three)
import { makeFilm } from "../engine/film";
import { buildPlan, act, P, Shot } from "../engine/shots";
import { LK, SetDef } from "../engine/types";
import type { Seg, CActor } from "../engine/types";
import { NOOB, BACON, ADMIN, CAPPER, HOODIE, BLONDE, PINK } from "../engine/blox";
import { PLAZA, LIGHT } from "./plaza";

const SETS: Record<string, SetDef> = {
  plaza: { set: PLAZA, bg: "#6cc4ff", light: LIGHT, look: LK("#fffaf0", "#7f96ee", "#fff0c0", 0.82, 0.08, "#16246e", 0.3) },
};
const crowd = (s: Seg): CActor[] => [act("crowd", HOODIE, 560, 940, 360, s, { expr: "content", look: 0.4 }),
  act("crowd", BLONDE, 1360, 930, 340, s, { expr: "happy", look: -0.5 }), act("crowd", PINK, 1530, 950, 360, s, { expr: "smug", mode: "stroll", phase: 0.2 })];
const CAM = [P(960, 720, 1.0), P(960, 715, 1.02)] as const, Y = 1440, H = 1080;
const SHOTS: Shot[] = [
  { set: "plaza", a: 0, from: CAM[0], to: CAM[1], ctx: { dof: 0.32 }, cast: (f, s) => [...crowd(s), act("hero", NOOB, 960, Y, H, s, { expr: "happy", r: [60, -210] })] },
  { set: "plaza", a: 30, from: CAM[0], to: CAM[1], ctx: { dof: 0.32 }, cast: (f, s) => [...crowd(s), act("hero", BACON, 960, Y, H, s, { expr: "smug", look: 0.3, l: [60, 160] })] },
  { set: "plaza", a: 60, from: CAM[0], to: CAM[1], ctx: { dof: 0.32 }, cast: (f, s) => [...crowd(s), act("hero", ADMIN, 960, Y, H, s, { expr: "angry", r: [130, -60] })] },
  { set: "plaza", a: 90, from: CAM[0], to: CAM[1], ctx: { dof: 0.32 }, cast: (f, s) => [...crowd(s), act("hero", CAPPER, 960, Y, H, s, { expr: "grin", look: -0.2, l: [-40, 200] })] },
];
export const STILLS_TOTAL = 120;
export const BloxStills = makeFilm(buildPlan(SETS, SHOTS, STILLS_TOTAL, [], []), 1080, 1920);
