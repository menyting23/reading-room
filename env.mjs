// Minimal .env loader shared by build.mjs and server.mjs (no dependencies).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const root = path.dirname(new URL(import.meta.url).pathname);

export function loadEnv() {
  const env = {};
  const file = path.join(root, '.env');
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (match) env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
  return { ...env, ...process.env };
}

// Resolves "~/..." and paths relative to the project folder.
export function resolvePath(value) {
  if (value.startsWith('~/')) return path.join(os.homedir(), value.slice(2));
  return path.resolve(root, value);
}
