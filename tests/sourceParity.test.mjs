import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sourceHash } from '../tools/sourceHash.mjs';

test('scripts/index.js was built from exactly these sources (run tools/build.mjs after any src change)', () => {
  const bundle = fs.readFileSync(new URL('../scripts/index.js', import.meta.url), 'utf8');
  const stamp = bundle.match(/^\/\/ simple-weather-night-city source-sha256: ([0-9a-f]{64})$/m);
  assert.ok(stamp, 'bundle has no source hash stamp');
  assert.equal(stamp[1], sourceHash(new URL('../', import.meta.url)));
});
