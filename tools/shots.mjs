// shots.mjs — screenshot pipeline (authored for v5).
// Serves game/ on localhost, renders each ?shot= in headless Chromium
// at 1280x887, then crops the canvas area to 1280x800 JPEGs in
// screenshots/ (01-cover first by name). Deterministic: staged shots
// render one fixed frame, so re-runs are byte-identical modulo JPEG.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const gameDir = join(root, 'game');
const outDir = join(root, 'screenshots');
mkdirSync(outDir, { recursive: true });

const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell`;
const PORT = 8931;

const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], {
  cwd: gameDir, stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 1200));

const names = ['01-cover', '02-through2', '03-counter', '04-fulltime'];
try {
  for (let i = 0; i < 4; i++) {
    const png = join(outDir, `.tmp-${i + 1}.png`);
    execFileSync(CHROME, [
      '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
      `--window-size=1280,887`, '--virtual-time-budget=3000',
      `--screenshot=${png}`,
      `http://127.0.0.1:${PORT}/index.html?shot=${i + 1}`,
    ], { stdio: 'inherit', timeout: 60000 });
    // Crop the 1280x800 canvas area (page is 1280x887: canvas is centred
    // vertically with (887-800)/2 = 43px offset top... actually flex
    // centring puts 43px above; crop y=43..843) and save as JPEG.
    execFileSync('python3', ['-c', `
from PIL import Image
im = Image.open(${JSON.stringify(png)}).convert('RGB')
print('raw', im.size)
im.crop((0, 43, 1280, 843)).save(${JSON.stringify(join(outDir, names[i] + '.jpg'))}, quality=88)
`], { stdio: 'inherit' });
  }
} finally {
  server.kill();
}
console.log('shots done:', names.map((n) => n + '.jpg').join(', '));
