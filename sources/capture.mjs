// Captures headless : node capture.mjs <langue> [embarque]
import puppeteer from 'puppeteer-core';
const L = process.argv[2] || 'fr', emb = process.argv[3] === 'embarque';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
for (const w of (process.env.W || "390,1040").split(",").map(Number)) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: 900, deviceScaleFactor: 2 });
  await p.goto('file:///home/claude/carte/dist-' + L + '/index.html', { waitUntil: 'networkidle0' });
  if (emb) await p.evaluate(() => document.documentElement.classList.add('embarque'));
  await p.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 900));
  await p.screenshot({ path: `/home/claude/carte/cap_${L}_${w}${emb ? '_emb' : ''}.png`, fullPage: true });
  await p.close();
}
await b.close();
