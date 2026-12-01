// Vertical 1080x1920 style test in the short-video finish: no outlines (ctx.ink = false), soft 3D-render shading,
// blurred bands top + bottom, one big centred word per cut, close-ups. No audio.
//   node src/engine/render.mjs BloxStills --still=15   (45, 75, 105 for the other three)
import { makeFilm } from "../engine/film";
import { buildPlan, act, P, Shot } from "../engine/shots";
import { LK, SetDef } from "../engine/types";
import type { Seg, CActor } from "../engine/types";
import { NOOB, BACON, ADMIN, CAPPER, HOODIE, BLONDE, PINK, SUIT } from "../engine/blox";
import { PLAZA, LIGHT } from "./plaza";

const SETS: Record<string, SetDef> = {
  plaza: { set: PLAZA, bg: "#6cc4ff", light: LIGHT, look: LK("#fffaf2", "#8ea2ea", "#fff0c8", 0.82, 0.08, "#16246e", 0.22) },
};
const crowd = (s: Seg): CActor[] => [act("crowd", HOODIE, 560, 940, 360, s, { expr: "content", look: 0.4 }),
  act("crowd", BLONDE, 1360, 930, 340, s, { expr: "happy", look: -0.5 }), act("crowd", PINK, 1530, 950, 360, s, { expr: "smug", mode: "stroll", phase: 0.2 }),
  act("crowd", SUIT, 760, 925, 350, s, { expr: "worried", look: 0.6 })];
const X = 960, Y = 1440, H = 1000, CTXS = { dof: 0.45, ink: false };
const SHOTS: Shot[] = [ // medium, close-up, low-angle medium, close-up
  { set: "plaza", a: 0, from: P(960, 900, 1.25), to: P(960, 890, 1.28), ctx: CTXS, cast: (f, s) => [...crowd(s), act("hero", NOOB, X, Y, H, s, { expr: "happy", r: [60, -210] })] },
  { set: "plaza", a: 30, from: P(960, 830, 2.5), to: P(960, 825, 2.56), ctx: CTXS, cast: (f, s) => [...crowd(s), act("hero", BACON, X, Y, H, s, { expr: "smug", look: 0.3 })] },
  { set: "plaza", a: 60, from: P(960, 820, 1.55, -2), to: P(960, 810, 1.6, -2), ctx: CTXS, cast: (f, s) => [...crowd(s), act("hero", ADMIN, X, Y, H, s, { expr: "angry", r: [150, -60] })] },
  { set: "plaza", a: 90, from: P(960, 830, 2.5), to: P(960, 825, 2.56), ctx: CTXS, cast: (f, s) => [...crowd(s), act("hero", CAPPER, X, Y, H, s, { expr: "shock", look: -0.2 })] },
];
const SUBS = [{ at: 10, end: 30, text: "привет" }, { at: 40, end: 60, text: "бэкон" }, { at: 70, end: 90, text: "запрещено" }, { at: 100, end: 120, text: "внимание" }];
export const STILLS_TOTAL = 120;
export const BloxStills = makeFilm(buildPlan(SETS, SHOTS, STILLS_TOTAL, [], SUBS), { w: 1080, h: 1920, bands: 250, words: true });
