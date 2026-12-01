#!/usr/bin/env node
// Headless render without a desktop / Remotion Studio (works in a cloud container):
//   node src/engine/render.mjs BloxDemo                     -> out/BloxDemo.mp4
//   node src/engine/render.mjs BloxDemo --still=200         -> out/BloxDemo-200.png (one frame to check)
//   node src/engine/render.mjs Episode --scale=0.5 --props='{"audit":true}'   (any other flag goes to remotion as-is)
// Uses a preinstalled chrome-headless-shell when one is found (CHROME=/path overrides), else Remotion downloads its own.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";

const [comp, ...rest] = process.argv.slice(2);
if (!comp) { console.error("usage: node src/engine/render.mjs <Composition> [--still=FRAME] [--out=FILE] [remotion flags]"); process.exit(1); }
const opt = (k) => rest.find((a) => a.startsWith(`--${k}=`))?.split("=")[1];
const still = opt("still"), extra = rest.filter((a) => !/^--(still|out)=/.test(a));
const out = opt("out") ?? (still ? `out/${comp}-${still}.png` : `out/${comp}.mp4`);

const findShell = () => { // playwright layout: /opt/pw-browsers/chromium_headless_shell-*/chrome-*/chrome-headless-shell
  const root = "/opt/pw-browsers"; if (!existsSync(root)) return;
  for (const d of readdirSync(root).filter((x) => x.startsWith("chromium_headless_shell-")))
    for (const s of readdirSync(`${root}/${d}`)) { const f = `${root}/${d}/${s}/chrome-headless-shell`; if (existsSync(f)) return f; }
};
let chrome = process.env.CHROME ?? findShell();
// Remotion launches Chrome with --no-proxy-server; behind an HTTPS proxy (cloud sandboxes) fonts then fail to load.
// A tiny wrapper swaps those switches for the real proxy. TLS verification stays on.
const proxy = process.env.HTTPS_PROXY ?? process.env.https_proxy;
if (chrome && proxy) { const w = `${mkdtempSync(`${tmpdir()}/rr-`)}/chrome`;
  writeFileSync(w, `#!/bin/sh\nfor a do shift; case "$a" in --no-proxy-server|--proxy-server=*|--proxy-bypass-list=*) ;; *) set -- "$@" "$a";; esac; done\nexec "${chrome}" --proxy-server="${proxy}" "$@"\n`, { mode: 0o755 });
  chrome = w; }
const args = ["remotion", still ? "still" : "render", "src/index.ts", comp, out, ...(still ? [`--frame=${still}`] : []),
  ...(chrome ? [`--browser-executable=${chrome}`] : []), ...extra];
console.log("> npx", args.join(" "));
process.exit(spawnSync("npx", args, { stdio: "inherit" }).status ?? 1);
