#!/bin/bash
# Assemble the Built-in-London 1:30 demo video (PNG overlays, no drawtext).
# Usage: bash assemble.sh [announcer.mp3]  -> /tmp/hackathon_video/final.mp4
set -euo pipefail
cd /tmp/hackathon_video
BG=0x0c0e16
ANN="${1:-}"

# 1) title card (4s)
ffmpeg -y -v error -loop 1 -i title.png -t 4 -r 30 -c:v libx264 -pix_fmt yuv420p t_title.mp4

# 2) demo page segment (14s) + caption overlay
ffmpeg -y -v error -i demopage.webm -i cap_page.png -t 14 -filter_complex "\
[0:v]fps=30,scale=1280:720[v];[v][1:v]overlay=0:0" \
-c:v libx264 -pix_fmt yuv420p t_page.mp4

# 3) fresh Bandlings gameplay: hatch -> merge -> new lane (22s)
ffmpeg -y -v error -i band_gameplay.webm -i cap_gameplay.png -t 22 -filter_complex "\
[0:v]fps=30,scale=-2:688[ph];\
color=c=$BG:s=1280x720:r=30[bg];\
[bg][ph]overlay=140:16:shortest=1[v];\
[v][1:v]overlay=0:0" \
-c:v libx264 -pix_fmt yuv420p t_gameplay.mp4

# 4) mature band proof: all lanes playing + band book (17s)
ffmpeg -y -v error -i band_groove.webm -i cap_band.png -t 17 -filter_complex "\
[0:v]fps=30,scale=-2:688[ph];\
color=c=$BG:s=1280x720:r=30[bg];\
[bg][ph]overlay=140:16:shortest=1[v];\
[v][1:v]overlay=0:0" \
-c:v libx264 -pix_fmt yuv420p t_band.mp4

# 5) close card (6s)
ffmpeg -y -v error -loop 1 -i close.png -t 6 -r 30 -c:v libx264 -pix_fmt yuv420p t_close.mp4

# 6) concat video
printf "file 't_title.mp4'\nfile 't_page.mp4'\nfile 't_gameplay.mp4'\nfile 't_band.mp4'\nfile 't_close.mp4'\n" > concat.txt
ffmpeg -y -v error -f concat -safe 0 -i concat.txt -c copy t_all.mp4
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 t_all.mp4)

# 7) audio bed: prefer Bandlings' exported song if the recorder produced it.
BED=/Users/timmarkin/Agents/hackathons/13-vercel-built-in-london/site/neon_drive.mp3
if [[ -f bandlings-song.wav ]]; then
  BED=bandlings-song.wav
fi
FADE=$(python3 -c "print(max(0, float('$DUR') - 2.5))")
if [[ -n "$ANN" && -f "$ANN" ]]; then
  ffmpeg -y -v error -i t_all.mp4 -stream_loop -1 -i "$BED" -i "$ANN" -filter_complex "\
[1:a]atrim=0:$DUR,volume='if(between(t,0.5,14.8),0.18,0.9)':eval=frame,afade=t=in:st=0:d=0.8,afade=t=out:st=$FADE:d=2.5[bed];\
[2:a]adelay=600|600,volume=1.4[ann];\
[bed][ann]amix=inputs=2:duration=first:dropout_transition=3,volume=1.8[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 160k -t "$DUR" final.mp4
else
  ffmpeg -y -v error -i t_all.mp4 -stream_loop -1 -i "$BED" -filter_complex "\
[1:a]atrim=0:$DUR,volume=0.9,afade=t=in:st=0:d=0.8,afade=t=out:st=$FADE:d=2.5[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 160k -shortest final.mp4
fi
ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 final.mp4
