#!/usr/bin/env node
/**
 * Copy the static web app from the repo root into www/ for Capacitor.
 *
 * The repo root stays the single source of truth (GitHub Pages serves it
 * as-is); www/ is a generated, gitignored copy that Capacitor packages
 * into the Android app. Only the allowlisted files below are copied, so
 * tooling files (package.json, scripts/, .github/, ...) never end up
 * inside the APK.
 *
 * Missing optional files (e.g. config.js before it exists) are warned
 * about and skipped. Missing required files fail the build, so CI can
 * never silently ship an APK without the app itself.
 */
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const webDir = join(rootDir, 'www');

const REQUIRED_FILES = ['index.html', 'styles.css', 'app.js'];

const OPTIONAL_FILES = [
  'config.js',
  'manifest.webmanifest',
  'sw.js',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
];

// Start from a clean www/ so deleted/renamed assets never linger in the APK.
rmSync(webDir, { recursive: true, force: true });
mkdirSync(webDir, { recursive: true });

const missingRequired = [];
let copied = 0;

for (const file of REQUIRED_FILES) {
  const source = join(rootDir, file);
  if (!existsSync(source)) {
    missingRequired.push(file);
    continue;
  }
  copyFileSync(source, join(webDir, file));
  copied += 1;
  console.log(`copied  ${file}`);
}

for (const file of OPTIONAL_FILES) {
  const source = join(rootDir, file);
  if (!existsSync(source)) {
    console.warn(`warning: optional file not found, skipping: ${file}`);
    continue;
  }
  copyFileSync(source, join(webDir, file));
  copied += 1;
  console.log(`copied  ${file}`);
}

if (missingRequired.length > 0) {
  console.error(
    `error: required web file(s) missing from repo root: ${missingRequired.join(', ')}`,
  );
  process.exit(1);
}

console.log(`copy-web: ${copied} file(s) copied to www/`);
