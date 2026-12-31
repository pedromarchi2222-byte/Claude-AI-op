# Sole Sway

Original two-foot rhythm game video generator (left tile = left foot, right tile = right foot).
Game, characters, stages and soundtrack are original. Song files in `songs/` hold only timing data: tempo, section lengths and the step chart.

```bash
npm i three playwright            # three.js build files + headless Chromium
export THREE_DIR=node_modules/three/build PLAYWRIGHT=playwright SONG=side-to-side
node dump-notes.mjs $SONG > notes.json          # chart + playability report
python3 audio.py notes.json track.wav           # original backing track (numpy, scipy)
node render.mjs video raw.mkv 4                 # 216x384 @ 60 fps, lossless
ffmpeg -i raw.mkv -i track.wav -vf "scale=1080:1920:flags=neighbor,format=yuv420p" \
  -c:v libx264 -crf 21 -maxrate 8M -bufsize 16M -af volume=-2.6dB -c:a aac -b:a 256k out.mp4
```

HD songs (`hd: true`, e.g. `mi-mi-mi`) render at full 1080x1920 with anti-aliasing, glow and soft shadows, already as H.264:

```bash
SONG=mi-mi-mi CRF=19 RATE=9M node render.mjs video hd.mkv 4
ffmpeg -i hd.mkv -i track.wav -c:v copy -af volume=-2.2dB -c:a aac -b:a 256k out.mp4
```

New song: copy a file in `songs/` plus its `.track.py` (original arrangement), set `bpm`, `offset` (seconds until the first beat), `duration`,
`sections` (themes: club, beach, pump, tunnel, disco, candy, city, kitty, silver, mic, sugar, keys, mega, encore,
barrio, velvet, split, drums, sound, carnival, sunrise) and write the chart.
Double-time songs (e.g. 202 BPM): `countStep: 2` keeps the count-in and stage banners readable.
`stops` shows a sign while the band drops out. Chart from the recording, not from the tempo alone: measure the first beat (`offset`)
and where inside each beat the drums really hit, then place steps only there. `groove` holds those positions when the drums swing
(four slots per two beats, in beats) instead of falling on an even grid.
