# Graybo's Quest

A small browser game of the real building at 3117 W Leigh St, Richmond: Graybo's Sports Cards and Parlay Bar & Lounge. Walk around, talk to the crew, play the mini-games and fill a binder of 33 cards.

Plain HTML, canvas and JavaScript. No build step: `index.html` loads the files in `js/`, and the images are in `assets/`.

Deployed on Vercel from the `main` branch.

## App icon

The home-screen icon is original pixel art, drawn on a 30 by 30 grid so the pixels land exactly on an iPhone home screen. Three candidates are kept in `assets/icons/`, each with its masters and every size:

- `a-handheld`: the teal console with a card on its screen (the one in use)
- `b-slab`: a graded card case with a pixel Q
- `c-pull`: the player holding a new card up

The game loads `assets/quest-icon-*.png`. To swap, copy another candidate's `quest-icon-*.png` files over them, or run `python3 tools/make-icons.py use b` (needs Pillow). The script also redraws the masters if the art is edited.

## Later levels (test builds only)

Levels 2 to 5 run only on test builds: any host other than graybos-quest.vercel.app (`LEVELS` in `js/art.js`; `?levels=0` turns them off). The live game never shows them.

- `js/level2.js`: Behind the Counter (the back room crew).
- `js/level3.js`, `js/level3games.js`: Parlay Nights (a week of Parlay nights, the Big Game, the true ending at the old cabinet).
- `js/level4.js`, `js/level4games.js`: World Cup Summer. Duke tells the story of the summer the lot was a fan zone. Glitch follows you and A at a sparkle sends it. Mini-games: Lot Jam, Cooler Run, The Wave, Dropped Feed, Penalty Shootout, and Jacob's flag quiz. Lot Jam's three boards were checked with a solver; their fewest moves are in `LJ_PAR`.
- `js/level5.js`, `js/level5games.js`: Trade Night and the series ending. Trades are in trade points off a comps board, never dollars. Mini-games: Comps Check, The Bundle, Call the Hit, Grade Check, Ripping Richmond.

Levels 4 and 5 plug into the older files through the small hook lists at the top of `js/level4.js` (`LVH`): interact, chat, marks, the NEXT line, every-frame checks, save recovery, the ParlayTron, and what's drawn under and over people. The title screen on a test build has buttons that jump straight to each level.

## The rooms around the mini-games

On an upright phone a mini-game's stage is shorter than the screen. `js/rooms.js` paints the rest of the room above and below it and makes the people there react (stream chat in Break Night, the crowd at the hoop, the rail at the putting green). It only draws; it never touches a score, a timer or a target.

## The old cabinet

The arcade cabinet in the corner of Graybo's is playable. Everything about it is in `js/circuit.js`: the game on its screen (HOT CORNER), the tube it is drawn on, the coin door, the high score table and the token Duke hands over. `game.js` and `data.js` only hold small hooks and Duke's lines.

The numbers that set how hard it is sit together near the top of that file: `NEED` (the score that opens the coin door, eased after one miss and again after three) and `HOUSE` (the high score table, GRAYBO on top). They were picked with `node tools/hot-corner-sim.js`, which plays the game's rules thousands of times with model players and prints what they score. Run it again after changing a rule or a number.
