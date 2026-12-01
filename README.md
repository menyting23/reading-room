# The Reading Room

A cozy, single-page reading journal: track what you're reading, rate finished books, keep notes and quotes, and get recommendations based on your shelf.

**Live demo:** https://menyting23.github.io/reading-room/

## Features

- Bookshelf grid with status tabs (To read / Reading / Read), search, genre filter, and sorting
- Per-book journal: rating, start/finish dates, notes, and favourite quotes
- Recommendations ranked from your ratings, authors, genres, and themes
- Random "what should I read next?" picker
- Data stays in your browser (`localStorage`), with JSON export/import for backups

## Tech

Plain HTML, CSS, and vanilla JavaScript. No build step and no dependencies.

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Demo data

The starter shelf (`Books.md` and the seed list in `index.html`) uses classic titles as sample data.

## Deployment

Pushing to `main` deploys to GitHub Pages using `.github/workflows/pages.yml`.
