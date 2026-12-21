# Bottlecap Rush

A four-counter serving game for the Pip-Boy 3000 Mk V (The Wand Company).
You're Kit, running the soda counters of a wasteland diner and a machine
room. Pour sodas and slide them down the counters before the customers reach
the end, catch the empty glasses they slide back, and run for the bottlecap
tips they leave. Clear the room to move on, and every second level, find the
one bottle that wasn't shaken.

> **Mk V only.** It runs from INV > APPS on the Pip-Boy 3000 Mk V.

![Bottlecap Rush on the Pip-Boy: the diner and the bottle bonus round](screenshot.png)

## How to play

Customers walk along four counters towards the taps. Pour a soda and it
slides down your counter to the nearest thirsty customer, who slides back
towards the door to drink it, then sends the empty glass back to you. Stand on
that counter to catch it.

You lose a try when:

- a customer reaches the tap end of a counter (WALKOUT);
- a soda slides off the far end with nobody to catch it (OVERPOUR);
- an empty glass slides past you (GLASS LOST).

You have 3 tries, with an extra one every 20,000 points (4 at most).

**Tips.** A customer sometimes leaves a bottlecap on the counter. Run down the
counter to grab it for 1,500 points. The dancers start a show beside the sign,
and some customers stop to watch it: they won't take a soda until it ends.

**Scoring.** 50 points a customer served (75 for the robot, who leaves after
one drink), 150 for each empty caught, 1,500 for a tip and 3,000 for a won
bonus round. Your best score is saved.

**Levels.** The rooms take turns every two levels: the diner (serve left) at
levels 1-2, the machine room (serve right) at 3-4, and so on. Level 1 opens two
counters, level 2 three, and level 3 on all four. Each level brings more
customers, who walk faster and arrive closer together.

**Bonus round.** After every second level, a bartender shakes five of six
bottles and shuffles them. Pick the one that wasn't shaken for 3,000 points.

## Controls

| Input                          | Action                                                   |
| ------------------------------ | -------------------------------------------------------- |
| Left wheel (turn)              | Move Kit up or down a counter                            |
| Thumbwheel (flick to customers) | Pour and send a soda                                     |
| Thumbwheel (flick the other way) | Run down the counter for a tip; flick again to come back |
| Left wheel (press)             | Pause, then choose RESUME or EXIT (EXIT asks QUIT GAME?) |
| Title: left wheel turn         | Choose the diner (level 1) or the machine room (level 3) |
| Title: left wheel press        | Start                                                    |
| Title: thumbwheel flick        | Sound on or off (saved)                                  |
| Bonus: left wheel              | Turn to choose a bottle, press to open it                |
| Power button                   | Sleep (the game closes itself)                           |

## Install

Copy everything in [`sdcard/`](sdcard) to the same places on the Pip-Boy's SD
card, keeping the folders:

| File in this repository              | Goes to on the SD card        |
| ------------------------------------ | ----------------------------- |
| `sdcard/USER/sodarelay.js`           | `USER/sodarelay.js`           |
| `sdcard/USER/SODARELAY/GAME.JS`      | `USER/SODARELAY/GAME.JS`      |
| `sdcard/USER/SODARELAY/ART.BIN`      | `USER/SODARELAY/ART.BIN`      |
| `sdcard/USER/SODARELAY/BARS.BIN`     | `USER/SODARELAY/BARS.BIN`     |
| `sdcard/USER/SODARELAY/SFX/*.WAV`    | `USER/SODARELAY/SFX/` (12 files) |
| `sdcard/APPINFO/sodarelay.info`      | `APPINFO/sodarelay.info`      |

You can copy the files with the card in a card reader, or over USB with the
file manager on [pip-boy.com](https://www.pip-boy.com/3000-mk-v/file-manager).
The game then appears as **Bottlecap Rush** under INV > APPS. (Its files keep
the name it had during development, `sodarelay`.)

The game writes two small files of its own: `USER/SODARELAY/HI.TXT` (your
best score) and `USER/SODARELAY/SND.TXT` (sound on or off). Delete `HI.TXT` to
reset the best. Copying a new version over an old one keeps both. Nothing else
on the Pip-Boy is changed, and nothing is written to its internal flash.
Without the `SFX` folder the game runs silently.

`USER/sodarelay.js` is a small launcher that loads the game a few functions at
a time, so it needs far less memory while it starts.

## Memory and other apps

Everything loaded on the Pip-Boy shares one pool of memory: about 4,000 free
blocks at INV > APPS (fewer with many apps installed). Bottlecap Rush leaves
about 650 to 700 of them free while it runs (version 0.3.4, opened from
INV > APPS with 30 apps installed). It keeps only the current room's pictures
in memory, and of the six kinds of customer only four at a time: a different
four in each room visit (two levels), so all six turn up over a game. The
dancers, the miss poses and the celebration load when they're needed.

Some apps keep running in the background after you exit them, and keep their
memory until the Pip-Boy is switched fully off: for example the light effects
of HAMCo LED (about 1,300 blocks) and the hum of CRT Theme Editor (about 800).
Bottlecap Rush takes CRT Theme Editor's hum out of memory itself while it runs
and starts it again when it closes or the Pip-Boy goes to sleep (before 0.3.4
it could run out of memory while starting with the hum loaded). With another
such app loaded it may not have room to start. Some other apps delete parts of
the Pip-Boy's own menu when they start, so the menu can't redraw after you
leave them.

If the game cannot finish loading, the apps list comes back by itself about
three seconds later instead of leaving a black screen.

If Bottlecap Rush will not start, stops with an error, or the menus act up,
switch the Pip-Boy fully off (the power-off animation plays) and on again.
Sleep keeps everything in memory, so it does not help.

## Tested

On one Pip-Boy 3000 Mk V (firmware 2.04, Espruino 2v29.402):

- Version 0.3.5, opened from INV > APPS once: with the title screen up, the
  firmware's own power-connected routine drew no bottom bar over it, and the
  bar and the hum were back after closing. A real charger was not tried.
- Version 0.3.4, with CRT Theme Editor's hum and its line over the bars loaded
  beforehand: opened from INV > APPS four times, 675 to 699 blocks free on the
  title screen and 657 to 690 in play, no errors, memory back to the same
  level after each exit, and the hum playing again each time, also after
  sleep and wake. With a test build (which itself uses about 230 blocks) the
  dance show, a miss during a show and the level clear were triggered in both
  rooms: every extra picture loaded, with 284 blocks free at the lowest. A
  launch made to fail by filling memory first printed NOT LOADED and the apps
  list came back.
- Version 0.3.3, opened from INV > APPS three times in a row: about 555
  blocks free on the title screen, no errors, and memory back to the same
  level after each exit. A minute of play from the apps list (customers
  walking out, misses, game over) ran at about 9.5 frames a second with no
  pause longer than a quarter of a second.
- Picking up a tip, breaking a glass and a customer walking out were each
  triggered on the device with a test build opened from the apps list: no
  freeze (0.3.2 froze for up to two seconds on a tip), and no memory lost
  over 16 rounds in both rooms.
- In 0.3.2, a test bot played from level 1 to level 6 on the device (about
  four and a half minutes, both rooms and two bonus rounds) with no lives
  lost and no errors, at 8 to 9 frames a second.
- Changing room (diner to machine room, or into and out of a bonus round)
  pauses for about 0.25 to 0.33 seconds while the new room's pictures load.
- `tools/test.cjs` (179 checks) and bots starting at levels 1, 3 and 5 pass in
  the Node simulator.

When memory runs low, the game skips the extra pictures (the dancers, the
victory and miss poses) rather than run out.

## Patch notes

Current version: **0.3.5**. Every version's changes are in
[PATCH_NOTES.md](PATCH_NOTES.md).

## Building from source

`source/game.js` is the game, `source/launcher.js` the launcher, and
`source/art` and `source/audio` hold the pictures and sounds. To rebuild the
card files:

```
cd tools && npm install && cd ..
node tools/build.cjs source out
```

`SRTEST=1` adds the test hooks; `node tools/test.cjs <out>` runs the checks in
a Node simulator of the Pip-Boy.

## Credits

Game design, art, sound effects and title cue by Astra (ChatGPT, OpenAI). Pip-Boy
3000 Mk V build written with Claude (Anthropic). By BoS-Grim, under
[CC BY-NC 4.0](LICENSE.md). Not affiliated with Bethesda or The Wand Company.
