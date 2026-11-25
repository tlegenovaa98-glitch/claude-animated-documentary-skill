# Claude Animated Documentary Skill

Make cartoon documentaries entirely in code with Claude: characters, sets, signs, lighting and camera moves are all
drawn by code and rendered with [Remotion](https://www.remotion.dev). No AI video model, so characters never get cut
off and never change between shots. The only paid step is the voiceover (ElevenLabs).

![demo](animated-documentary/preview.jpg)

## Install

1. Download this repo (Code -> Download ZIP) or clone it:
   `git clone https://github.com/generalizingai/claude-animated-documentary-skill.git`
2. Copy the `animated-documentary` folder into your Claude skills folder:
   - Claude Code: `~/.claude/skills/animated-documentary`
   - Claude desktop / claude.ai: zip the `animated-documentary` folder and upload it under Settings -> Capabilities -> Skills.
3. You need Node.js 18+, Python 3, and ffmpeg. For the voice: an ElevenLabs account and API key.

## Use

Open Claude Code in an empty folder and say:

> Use the animated documentary skill to make a 4-minute cartoon documentary about the Spruce Goose.

Claude will set up the starter project, research the story with sources, write a script for your approval, design the
cast, voice it, build the sets, cut the film on the narration, check every shot, and render it.

## What's inside

- `animated-documentary/SKILL.md` - the workflow, the look, and the rules Claude follows
- `animated-documentary/starter/` - a working Remotion project: character rig, set-drawing kit, camera compositor,
  a 12-second demo film, an episode template, and `scripts/voice.py` (ElevenLabs narration + word timings)

Try the demo on its own:

```bash
cd animated-documentary/starter && npm install && npm run demo
```

## Notes

- Your ElevenLabs key stays in your own environment (`export ELEVENLABS_API_KEY=...`). Never commit it.
- Remotion is free for individuals and small teams; larger companies need a Remotion company license. See remotion.dev/license.

MIT licensed.
