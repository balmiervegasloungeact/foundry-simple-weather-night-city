#!/usr/bin/env node
/**
 * Builds scripts/index.js from src/ with esbuild and stamps the bundle with a hash of the sources.
 * tests/sourceParity.test.mjs recomputes the hash in GitHub Actions, so a bundle that wasn't rebuilt
 * after a source change fails the release instead of shipping stale code.
 *
 * Usage (needs esbuild 0.28.x, e.g. `npm i --no-save esbuild@0.28.1`): node tools/build.mjs
 * Optional: ESBUILD=/path/to/esbuild/bin/esbuild node tools/build.mjs
 */
import { execFileSync } from 'node:child_process';
import { sourceHash } from './sourceHash.mjs';

const root = new URL('../', import.meta.url);
const hash = sourceHash(root);
const bin = process.env.ESBUILD || 'esbuild';
execFileSync(bin, [
  'src/main.ts', '--bundle', '--format=esm', '--outfile=scripts/index.js', '--tsconfig=tsconfig.json',
  `--banner:js=// simple-weather-night-city source-sha256: ${hash}`,
], { cwd: root, stdio: 'inherit' });
console.log(`Built scripts/index.js (source-sha256 ${hash})`);
