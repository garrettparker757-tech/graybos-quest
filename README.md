# Graybo's Quest

A small browser game of the real building at 3117 W Leigh St, Richmond: Graybo's Sports Cards and Parlay Bar & Lounge. Walk around, talk to the crew, play the mini-games and fill a binder of 33 cards.

Plain HTML, canvas and JavaScript. No build step: `index.html` loads the files in `js/`, and the images are in `assets/`.

Deployed on Vercel from the `main` branch.

## App icon

The home-screen icon is original pixel art, drawn on a 30 by 30 grid so the pixels land exactly on an iPhone home screen. Three candidates are kept in `assets/icons/`, each with its masters and every size:

- `a-handheld`: the teal console with a card on its screen (the one in use)
- `b-slab`: a graded card case with a pixel Q
- `c-pull`: the player holding a new card up

The game loads `assets/app-icon-*.png`. To swap, copy another candidate's `app-icon-*.png` files over them, or run `python3 tools/make-icons.py use b` (needs Pillow). The script also redraws the masters if the art is edited.
