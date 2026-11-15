# Book Cover Generator

Design a simple book cover in the browser and download it as an image.

Live app: https://book-cover-generator.netlify.app

## Features

- **Text**: title (one or two lines), publisher, author and a short description, with a live preview. Leave a box empty to leave that text off the cover.
- **Eight design styles**: Classic, Geometric, Bands, Frame, Diagonal, Circles, Spine and Minimal. In the Geometric style you can move and resize each shape, with every box labelled.
- **Layout**: title position (upper, middle, lower), text alignment (left, center, right), title size, size of the other text, and capitals on or off. Text that is too long shrinks to fit.
- **Colors**: six ready-made palettes, plus separate pickers for the background, title, other text and shapes.
- **Fonts**: ten common system fonts.
- **Download** as PNG (1800 x 2772 pixels), PDF (one page, 6 inches wide) or SVG.
- **Remembers your cover**: everything is saved in the browser, and "Start over" restores the starting cover.

## How it works

The cover is a single SVG drawn on a grid 100 units wide and 154 tall. All choices live in one settings object; each change saves it and redraws the cover. Design styles are entries in a table in `js/script.js`, so adding one means adding its shapes there.

For downloads, a standalone copy of the SVG is made with its colors and fonts written in. That copy is the SVG download; for PNG it is rendered onto a canvas, and for PDF the canvas is stored as an image filling a single page. The PDF is written directly by the script, so there are no libraries, no build step and no server: plain HTML, CSS and JavaScript, with Tailwind CSS loaded from a CDN for the form.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server.

## Project structure

- `index.html`: the cover SVG and the form.
- `js/script.js`: form handling, text fitting and image export.
- `css/style.css`: cover colors and fonts, driven by CSS variables.
