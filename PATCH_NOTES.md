# Patch notes

## 0.3.5
- Connecting power in a game no longer draws the Pip-Boy's bottom bar over it.
- Files to copy: `USER/SODARELAY/GAME.JS`, `APPINFO/sodarelay.info`.

## 0.3.4
- More free memory while playing: about 650 to 700 blocks instead of 250 to
  550, so the dancers, the miss poses and the celebration always have room to
  load.
  - Four of the six kinds of customer are in memory at a time instead of all
    six. Each room visit (two levels) has a different four, so you still meet
    all six over a game. The customer worth 75 points is always one of them.
  - Pictures that are dropped no longer leave an empty slot behind.
  - CRT Theme Editor's hum is taken out of memory while the game runs and
    started again when it closes or the Pip-Boy sleeps. With the hum loaded,
    0.3.3 could run out of memory while starting.
- If the game cannot finish loading, the apps list comes back by itself about
  three seconds later instead of leaving a black screen.
- Files to copy: `USER/sodarelay.js`, `USER/SODARELAY/GAME.JS`,
  `APPINFO/sodarelay.info`. The pictures and sounds are unchanged.

## 0.3.3
- Fixed a freeze of up to two seconds when you picked up a bottle-cap tip.
  Opening the picture file mid-game, with memory nearly full, could take that
  long; a glass breaking opened it too. The game now keeps the file open from
  the start, so loading a picture mid-game takes a few milliseconds.
- A miss now ends the dance show at once, which frees memory before the miss
  pictures load.

## 0.3.2
- No pause when a level ends or after a miss: the next level only reloads
  pictures when the room changes.
- The celebration poses and the dancers load a picture per frame instead of
  all at once, so the level-clear and the dance show no longer stall.
- Changing room loads faster: about 0.25 to 0.33 seconds instead of 0.44 to
  0.52.

## 0.3.0
- Renamed **Bottlecap Rush**, with a new sign.
- Easier start: level 1 uses two counters, level 2 three, and all four from
  level 3. Kit only moves between open counters, and the wheel stops at the
  top and bottom counter instead of wrapping round.
- Each level starts with one customer; the rest walk in one at a time, with
  fewer on screen at once (3 at level 1, one more each level, up to 10).
- Customers arrive further apart, walk slower early on, and empty glasses
  slide back slower.

## 0.2.0
- Two new customers, Dot and Roxy; dancers beside the sign when you grab a
  tip; a level-clear celebration; a new bottle bonus; a glass-breaking
  animation; QUIT GAME? confirmation; 11 sound effects and a title cue.

## 0.1.0
- First Pip-Boy build: four counters, two rooms, tips and the bottle bonus.
