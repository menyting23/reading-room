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

Plain HTML, CSS, and vanilla JavaScript. No dependencies; a tiny Node script (`build.mjs`) injects the starter books.

## Run locally

```sh
npm start
# builds _site/ and serves it at http://localhost:8000
```

## Your own books

The starter shelf is read from a JSON file chosen in `.env`. Without `.env`, the demo shelf (`books/demo.json`, classic titles) is used.

```sh
cp .env.example .env
# BOOKS_FILE=books/personal.json
# STORAGE_KEY=reading-room-library-v1
```

Each entry looks like `{"title": "...", "author": "...", "genre": "Fiction", "status": "to-read"}`.
Genres: Fiction, Memoir, Self-help & Psychology, Business & Ideas, Science, Poetry. Statuses: to-read, reading, read.

`.env` and any `books/*.json` other than the demo are git-ignored, so your personal shelf never gets published.

## Automatic backups

When you run `npm start`, every change is also written to `BACKUP_DIR/library.json` (default `backups/`), plus one copy per day in `BACKUP_DIR/daily/` (last 60 days kept). If the browser's storage is ever cleared, the page restores your shelf from that file on the next visit.

To keep backups off this computer, point `BACKUP_DIR` at iCloud Drive in `.env`:

```sh
BACKUP_DIR=~/Library/Mobile Documents/com~apple~CloudDocs/Reading Room
```

To roll back to an earlier day, use **Import backup** with a file from `daily/`. The GitHub Pages demo has no server, so automatic backups are off there.

## Deployment

Pushing to `main` builds with the demo books and deploys to GitHub Pages using `.github/workflows/pages.yml`.
