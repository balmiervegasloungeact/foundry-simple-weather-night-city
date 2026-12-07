import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** SHA-256 over every file in src/ plus module.json and tsconfig.json (sorted, path + content, LF-normalized). */
export function sourceHash(rootUrl) {
  const root = fileURLToPath(rootUrl);
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(path.relative(root, full).split(path.sep).join('/'));
    }
  };
  walk(path.join(root, 'src'));
  files.push('module.json', 'tsconfig.json');
  files.sort();
  const hash = createHash('sha256');
  for (const f of files) {
    hash.update(f + '\n');
    hash.update(fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n'));
    hash.update('\n');
  }
  return hash.digest('hex');
}
