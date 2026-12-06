import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const MOVIE_CLIPS_DIR = path.join(ROOT, 'src', 'MovieClips');
const PUBLIC_PWA_DIR = path.join(ROOT, 'public', 'pwa');

function syncMoviePwaDirs() {
  if (!fs.existsSync(MOVIE_CLIPS_DIR)) {
    return;
  }

  fs.mkdirSync(PUBLIC_PWA_DIR, { recursive: true });

  const entries = fs.readdirSync(MOVIE_CLIPS_DIR, { withFileTypes: true });
  let syncedCount = 0;

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }

    const pwaSrcDir = path.join(MOVIE_CLIPS_DIR, entry.name, 'pwa');
    const manifestPath = path.join(pwaSrcDir, 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
      continue;
    }

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    const rawSlug = typeof manifest.start_url === 'string'
      ? manifest.start_url.replace(/^\/+|\/+$/g, '')
      : entry.name.toLowerCase();

    if (!rawSlug) {
      continue;
    }

    const targetDir = path.join(PUBLIC_PWA_DIR, rawSlug);
    fs.rmSync(targetDir, { recursive: true, force: true });
    fs.cpSync(pwaSrcDir, targetDir, { recursive: true });
    syncedCount += 1;
  }

  console.log(`[sync-pwa] Synced ${syncedCount} movie PWA bundle(s) to public/pwa/`);
}

syncMoviePwaDirs();
