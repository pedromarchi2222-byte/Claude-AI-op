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
barrio, velvet, split, drums, sound, carnival, sunrise, the dark set road, thunder, chapel, cliff, ember, wings, light, the gothic set piano, frost, gates, rain, clock, beat, eye, roses, and the neon set static, laser, xray, quiet, seams, engine, glass, train, flare, and the hard techno Atlantis set descent, portal, core, leviathan, trench, trident, kraken, foundry, maelstrom, risen, and the neon league set runout, stadium, slugger, strike, court, trophies, skybox, moonshot, starstruck, benched, overtime, and the house party set polaroid, houseparty, sofa, rerun, tunein, vinyl, nightdrive, overthink, lavalamp, rooftop, daybreak, and the Chinese traditions set lanternst, shanshui, longwall, moongate, liondance, dragonsky, bamboo, porcelain, newyear, and the Chicago night set chicity, eltrain, purphaze, blockprty, drillbooth, icebox, fastlane11, dunebuggy, moneyrain, roomspin, afterhrs) and write the chart. Stage names must be unique across all packs: a repeated name silently replaces the older stage.
Double-time songs (e.g. 202 BPM): `countStep: 2` keeps the count-in and stage banners readable.
`stops` shows a sign while the band drops out. Chart from the recording, not from the tempo alone: measure the first beat (`offset`)
and where inside each beat the drums really hit, then place steps only there. `groove` holds those positions when the drums swing
(four slots per two beats, in beats) instead of falling on an even grid.
Songs without a fixed tempo: `beats` lists the measured time of every beat and replaces `bpm`/`offset` for all timing (`one-last-breath`).
`dark: true` turns on the dark grading, rain and `ui` colours. With it, `stops` also black out the screen until the band returns.
A remaster that runs at another speed gets its own small file that reuses the chart (`bring-me-to-life-2023`).
`sung` lists steps in seconds, with the length of held notes, for parts that follow the voice instead of the drums. Measure them from the separated voice (vowel start of each syllable): singers are often a little off the grid.
`countIn: false` leaves out the 3-2-1 when a song opens straight on the first beat. `shoeStyle: 'silk'` swaps the sneakers of the player and the guide character for Chinese embroidered cloth shoes (layered cotton sole, open top, upturned toe); `mascot: 'lion'` gives the guide a lion-dance head (`red-sun-in-the-sky`), `mascot: 'cup'` a party cup with a gold chain (`hate-bein-sober`).
`hard: { from, to }` (beats) adds a camera punch, shake and colour split on every kick and a glitch on each new stage. `hard.on` limits those effects to the beats where the kick plays, `amp` and `glitch` set their strength. `wavy` turns held notes into waves at the lead's vibrato speed (`from`/`to` limit it to some beats). A section without a `name` shows no banner. `tips` shows short call-outs.
A song file can also build its steps from bar patterns (`atlantis`: one foot holds the lead's note, the other steps on the beat, and the feet swap with each new note; `out-of-my-league`: the voice leads, on the kick grid where the kick plays and on the measured note itself where it does not; `the-days-notion-remix`: the same method at 138 BPM; `red-sun-in-the-sky`: lead melody in the breaks, voice in the verses; `hate-bein-sober`: the voice at 132 BPM, long line endings held over the bar line).
A bar in `chart` has 8 slots (eighth notes) or 16 (sixteenth notes). Use 16 when the drums hit between the eighths (`bring-me-to-life`).

Every new song is measured before it is charted:

1. Get the official 30 s excerpts (Apple, Deezer) of each release and line them up; note how far apart the releases start.
2. Find where the excerpts sit in the song (timed lyrics, bar structure) and measure tempo, first beat and swing from the drum hits.
3. For parts without an excerpt use whole-track beat data (AcousticBrainz), checked against the measured part.
   Note timings of community rhythm-game charts also cover the whole song: read only the note files, never their audio, and trust a chart only if its drums match the measured part.
4. Being on the beat clock is not enough: map which sixteenths of each bar carry the kick, snare and main riff, and put the steps there.
5. Several masters can share title, cover and length in Instagram. A screen recording with sound of the song playing there from 0:00 settles which one it is, and covers the whole song.
6. Slide the finished steps from -0.3 s to +0.3 s against the recording: the best fit must be at 0 in every section.
7. Place steps only on real hits, then check each step, and the finished video, against the recording.

8. Steps follow the main instrument of each part, not the drums: the lead line (guitar or synth) where nobody sings, the voice where someone does. Track the lead's pitch and volume to find where its notes start.
9. Few, clear tiles: about 1.5 steps per second on average. Turn long notes into holds instead of adding steps.

Excerpts are for measuring only: they are never committed or put in a video.
When the player supplies the song as a file, that sound goes into the delivered video as it is (`-c:a copy`), with nothing composed on top. This repository is public, so it only holds a silent version of such videos.
