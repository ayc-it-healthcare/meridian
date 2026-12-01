/* Renders assets/brand/mark.html to the app icon, Android adaptive icon,
   splash mark and favicon with headless Chrome.

     node scripts/make-icons.mjs

   Set CHROME to the browser's path if it is not in the default place. */
import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const page = pathToFileURL(join(root, 'assets', 'brand', 'mark.html')).href;

/* file, size in px, options for mark.html */
const targets = [
  ['icon.png', 1024, '?bg=teal&inset=0.08'],
  ['android-icon-foreground.png', 1024, '?inset=0.2'],
  ['android-icon-monochrome.png', 1024, '?inset=0.2'],
  ['splash-icon.png', 512, '?inset=0.04'],
  /* Chrome cannot open a window as small as a favicon; Expo scales this one down */
  ['favicon.png', 512, '?bg=teal&round=1&inset=0.08'],
];

let failed = false;
for (const [name, size, query] of targets) {
  const out = join(root, 'assets', 'images', name);
  const before = existsSync(out) ? statSync(out).mtimeMs : 0;
  const r = spawnSync(chrome, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000',
    `--window-size=${size},${size}`, '--force-device-scale-factor=1', `--screenshot=${out}`, page + query,
  ], { encoding: 'utf8' });
  /* Chrome's exit code is not reliable here, so judge by whether the file was rewritten */
  const ok = existsSync(out) && statSync(out).mtimeMs > before;
  if (!ok) { failed = true; console.error('FAILED', name, r.error ? r.error.message : `exit ${r.status}`); }
  else console.log('wrote', name, `${size}x${size}`);
}
process.exit(failed ? 1 : 0);
