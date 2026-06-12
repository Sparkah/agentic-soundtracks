# Agentic Soundtracks

Built at Vercel Built in London, 12 June 2026.

Built by Tim Markin with Codex.

Agentic Soundtracks is a music system for LLM-built HTML5 games: soundtracks as code. A game-building LLM agent can pass a game idea or seed, infer a vibe, and ship an original deterministic soundtrack immediately.

## Live Links

- Demo app: https://demo-built-in-london.vercel.app
- How it works: https://demo-built-in-london.vercel.app/tech
- Playable proof, Bandlings: https://game-factory.tech/p/bandlings
- Demo video: https://youtu.be/wCNrSHCR-p4

## What It Solves

Tiny games and agent-built prototypes usually ship silent, reuse generic loops, or depend on licensed samples and audio APIs. That is slow, legally awkward, and brittle for autonomous game generation.

This project turns music into a small deterministic program. The agent only needs to decide the game identity and vibe; the runtime turns that into key, tempo, progression, melody contour, instruments, and playback.

## What We Built

1. A zero-asset WebAudio runtime engine in `site/gf-lib.js`.
   - Same seed means same song.
   - No samples, no licensed tracks, no media fetches.
   - Presets cover cozy, synth, arcade, calm, idle, and tense games.

2. A live demo page in `site/index.html`.
   - Type a game brief.
   - The mapper chooses a vibe.
   - The page shows the resolved musical genome and plays it in-browser.

3. A technical explainer in `site/tech.html`.
   - Seed hashing.
   - Musical genome selection.
   - Lookahead scheduling.
   - Oscillator-based drums, bass, chords, and melody.

4. Bandlings as the playable product proof.
   - Your monster collection is the band.
   - Hatching adds a voice.
   - Merging upgrades both the creature and its instrument lane.
   - The game can export your generated song as a WAV.

5. A richer code-DAW path for flagship games.
   - Python/numpy/scipy composition and mastering.
   - Synthesized drums, FM/e-piano, supersaws, reverb, compression, and mp3 export.
   - `GF.bgMusic()` can use rendered tracks first, with the runtime engine as a fallback.

## Tech Used

- Vercel
- Codex
- ElevenLabs
- Vanilla JavaScript
- WebAudio
- Python / numpy / scipy DSP
- ffmpeg

## Run Locally

The submission site is static:

```bash
cd site
python3 -m http.server 8787
```

Then open `http://127.0.0.1:8787`.

Vercel uses `site/vercel.json` with clean URLs, so `/tech` maps to `tech.html` in production.

## Repository Map

- `site/` - deployed static demo app
- `site/gf-lib.js` - shared game factory runtime including the music engine
- `site/neon_drive.mp3`, `site/slow_morning.mp3` - generated code-DAW example tracks
- `video/` - demo-video recording and assembly scripts
