// Builds the site into _site/, seeding the shelf from the books file named in .env.
// Usage: node build.mjs   (no dependencies)
import fs from 'node:fs';
import path from 'node:path';
import { root, loadEnv, resolvePath } from './env.mjs';

const out = path.join(root, '_site');
const env = loadEnv();
const booksFile = env.BOOKS_FILE || 'books/demo.json';
const storageKey = env.STORAGE_KEY || 'reading-room-demo-v1';

const GENRES = ['Fiction', 'Memoir', 'Self-help & Psychology', 'Business & Ideas', 'Science', 'Poetry'];
const STATUSES = ['to-read', 'reading', 'read'];

const books = JSON.parse(fs.readFileSync(resolvePath(booksFile), 'utf8'));
if (!Array.isArray(books) || books.length === 0) throw new Error(`${booksFile}: expected a non-empty array`);
books.forEach((b, i) => {
  const where = `${booksFile}[${i}]`;
  if (!b.title?.trim() || !b.author?.trim()) throw new Error(`${where}: title and author are required`);
  if (!GENRES.includes(b.genre)) throw new Error(`${where}: genre must be one of ${GENRES.join(', ')}`);
  if (!STATUSES.includes(b.status)) throw new Error(`${where}: status must be one of ${STATUSES.join(', ')}`);
});

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const file of ['index.html', 'bookshelf.css', 'sleeping-maltipoo.svg']) {
  fs.copyFileSync(path.join(root, file), path.join(out, file));
}
const config = { storageKey, books: books.map(({ title, author, genre, status }) => ({ title, author, genre, status })) };
fs.writeFileSync(path.join(out, 'books.js'), `window.READING_ROOM=${JSON.stringify(config)};\n`);

console.log(`Built _site/ with ${books.length} books from ${booksFile} (storage key: ${storageKey})`);
