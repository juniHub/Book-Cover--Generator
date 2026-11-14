# Book Cover Generator

Design a simple book cover in the browser and download it as an image.

Live app: https://book-cover-generator.netlify.app

## Features

- Edit the title (two lines), publisher, author and a short description, with a live preview.
- Two design styles: a classic layout with a circle and rules, or a geometric layout whose shapes you can move and resize.
- Choose the font and the background, title, body and shape colors. Color and font choices are remembered between visits.
- Long text shrinks to fit the cover.
- Download the cover as a 1600 x 2464 pixel PNG. Empty fields are left out of the image.

## How it works

The cover is a single SVG. The form updates it directly, and the download button renders a standalone copy of that SVG onto a canvas to produce the PNG. There is no build step and no server: it is plain HTML, CSS and JavaScript, with Tailwind CSS loaded from a CDN for the form.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server.

## Project structure

- `index.html`: the cover SVG and the form.
- `js/script.js`: form handling, text fitting and image export.
- `css/style.css`: cover colors and fonts, driven by CSS variables.
