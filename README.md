# DRIZZL

React + GSAP site. To see it on Windows, double-click `START DRIZZL.bat`.

Editing the code needs Node 20 or newer.

    npm install
    npm run dev      # work on it
    npm run build    # makes dist/, ready for any static host

- `src/data.js` holds every flavour, colour, ingredient and line of copy.
- `public/img/` holds the transparent cutouts. Keep the file name to swap a photo, and update `w` and `h` in `data.js`.
- `src/pour.js` is the chocolate (a WebGL shader, with a flat fallback).

To publish on GitHub Pages, double-click `DEPLOY TO GITHUB.bat`. It uploads the source to `main` and the built site to `gh-pages`. Run `npm run build` first if you changed the code.
