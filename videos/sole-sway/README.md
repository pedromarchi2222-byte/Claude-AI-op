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

New song: copy a file in `songs/`, set `bpm`, `offset` (seconds until the first beat), `duration`,
`sections` (themes: club, beach, pump, tunnel, disco, candy, city) and write the chart.
