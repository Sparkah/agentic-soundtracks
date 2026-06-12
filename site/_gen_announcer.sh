#!/bin/bash
# Generate the "band announcer" voiceover via ElevenLabs TTS.
# Usage: ELEVENLABS_API_KEY=... bash _gen_announcer.sh
# Output: announcer.mp3 next to this script. Key is read from env, never stored.
set -euo pipefail
cd "$(dirname "$0")"
[[ -n "${ELEVENLABS_API_KEY:-}" ]] || { echo "set ELEVENLABS_API_KEY" >&2; exit 2; }
TEXT="Ladies and gentlemen, the band you are about to hear was not recorded. It is being composed, note by note, by the game you are playing. Every merge adds an instrument. Every player hears their own song. This is Bandlings."
VOICE="JBFqnCBsd6RMkjVDRZzb"   # George - warm British announcer (ElevenLabs premade)
curl -sf -X POST "https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128" \
  -H "xi-api-key: ${ELEVENLABS_API_KEY}" \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"${TEXT}\", \"model_id\": \"eleven_multilingual_v2\", \"voice_settings\": {\"stability\": 0.45, \"similarity_boost\": 0.8, \"style\": 0.35}}" \
  -o announcer.mp3
ls -la announcer.mp3
