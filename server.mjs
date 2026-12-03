// Local server for the Reading Room: serves _site/ and keeps an automatic backup on disk.
//   GET /api/backup  -> {"backup": <latest backup or null>}
//   PUT /api/backup  -> saves the library to BACKUP_DIR/library.json and BACKUP_DIR/daily/YYYY-MM-DD.json
// Usage: node server.mjs (run `node build.mjs` first, or just `npm start`).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { root, loadEnv, resolvePath } from './env.mjs';

const env = loadEnv();
const port = Number(env.PORT || 8000);
const site = path.join(root, '_site');
const backupDir = resolvePath(env.BACKUP_DIR || 'backups');
const latestFile = path.join(backupDir, 'library.json');
const dailyDir = path.join(backupDir, 'daily');
const KEEP_DAILY = 60;
const MAX_BODY = 5 * 1024 * 1024;

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function writeAtomic(file, text) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
}

function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function saveBackup(data) {
  fs.mkdirSync(dailyDir, { recursive: true });
  const text = JSON.stringify({ ...data, backedUpAt: new Date().toISOString() }, null, 2);
  writeAtomic(latestFile, text);
  writeAtomic(path.join(dailyDir, `${localDate()}.json`), text);
  const old = fs.readdirSync(dailyDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().slice(0, -KEEP_DAILY);
  for (const f of old) fs.rmSync(path.join(dailyDir, f));
}

async function handleApi(req, res) {
  if (req.method === 'GET') {
    const backup = fs.existsSync(latestFile) ? JSON.parse(fs.readFileSync(latestFile, 'utf8')) : null;
    return send(res, 200, JSON.stringify({ backup }));
  }
  if (req.method === 'PUT' || req.method === 'POST') { // POST comes from sendBeacon when the tab closes
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY) return send(res, 413, '{"error":"too large"}');
      chunks.push(chunk);
    }
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (data?.version !== 1 || !Array.isArray(data.books) || data.books.length === 0) return send(res, 400, '{"error":"invalid backup"}');
    saveBackup(data);
    return send(res, 200, '{"ok":true}');
  }
  send(res, 405, '{"error":"method not allowed"}');
}

function serveStatic(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const file = path.normalize(path.join(site, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)));
  if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, 'Not found', 'text/plain');
  send(res, 200, fs.readFileSync(file), TYPES[path.extname(file)] || 'application/octet-stream');
}

const server = http.createServer(async (req, res) => {
  try {
    if (new URL(req.url, 'http://localhost').pathname === '/api/backup') return await handleApi(req, res);
    serveStatic(req, res);
  } catch (error) {
    console.error(error);
    send(res, 500, JSON.stringify({ error: String(error.message || error) }));
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`The Reading Room: http://localhost:${port}`);
  console.log(`Automatic backups: ${latestFile}`);
});
