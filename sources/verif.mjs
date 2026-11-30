// Détection des chevauchements d'étiquettes et des débordements : node verif.mjs <langue>
import puppeteer from 'puppeteer-core';
const L = process.argv[2] || 'fr';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const w of [340, 390, 460, 560, 600, 680, 760, 860, 1040]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: 900 });
  await p.goto('file:///home/claude/carte/dist-' + L + '/index.html', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 500));
  const res = await p.evaluate(() => {
    const sc = document.querySelector('.scene').getBoundingClientRect();
    const box = [];
    document.querySelectorAll('.textes text').forEach((t, i) => { const r = t.getBoundingClientRect(); box.push({ n: t.textContent.trim().slice(0, 28), r, k: 't' }); });
    document.querySelectorAll('.textes g[transform*="scale"]').forEach((g) => box.push({ n: 'marqueur', r: g.getBoundingClientRect(), k: 'm' }));
    for (const s of ['.globe', '.echelle']) box.push({ n: s, r: document.querySelector(s).getBoundingClientRect(), k: 'u' });
    const out = [];
    const inter = (a, c, m = 1) => a.left + m < c.right && c.left + m < a.right && a.top + m < c.bottom && c.top + m < a.bottom;
    for (let i = 0; i < box.length; i++) {
      const a = box[i];
      if (a.k === 't' && (a.r.left < sc.left + 2 || a.r.right > sc.right - 2 || a.r.top < sc.top + 2 || a.r.bottom > sc.bottom - 2)) out.push('DÉBORDE ' + a.n);
      for (let j = i + 1; j < box.length; j++) {
        const c = box[j];
        if (a.k !== 't' && c.k !== 't') { if (a.k === 'm' && c.k === 'm' && inter(a.r, c.r, 0.5)) out.push('marqueurs ' + Math.round(a.r.x) + ',' + Math.round(a.r.y)); continue; }
        if (inter(a.r, c.r, 1.5)) out.push(a.n + ' × ' + c.n);
      }
    }
    return out;
  });
  console.log(w, res.length ? res : 'OK');
  await p.close();
}
await b.close();
