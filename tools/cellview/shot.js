// node shot.js <sim> [sceneId] -> screenshots every step of every scene to /tmp/cv/
const {chromium} = require('playwright'); const fs = require('fs'), path = require('path');
const sim = process.argv[2], only = process.argv[3];
(async () => {
  fs.mkdirSync('/tmp/cv', {recursive: true});
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 900, height: 760}});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') errs.push(m.text()); });
  await p.route('http://t/**', r => { const f = r.request().url().replace('http://t/', ''); r.fulfill({path: path.resolve(__dirname, f.split('?')[0])}); });
  await p.route('http://t/x/' + sim + '/', r => r.fulfill({contentType: 'text/html', body: `<html><head><meta charset=utf-8></head><body style="background:#222"><div class="sdock"></div><script src="/cellview.js"></script><script src="/${sim}.js"></script><script src="/more/${sim}.js"></script></body></html>`}));
  await p.route('http://t/cellview.js', r => r.fulfill({path: path.resolve(__dirname, '../../cellview.js')}));
  await p.goto('http://t/x/' + sim + '/');
  const ids = await p.evaluate(() => CellView.scenes().map(s => [s.id, s.steps.length, !!s.tx]));
  for (const [id, n, tx] of ids) { if (only && id !== only) continue;
    await p.evaluate(id => CellView.open(id), id);
    for (let i = 0; i < n; i++) { await p.waitForTimeout(1300); await p.locator('#cvpan canvas').screenshot({path: `/tmp/cv/${id}-${i}.png`}); if (i < n - 1) await p.click('#cvpan .nx'); }
    if (tx) { await p.click('#cvpan .tx'); await p.waitForTimeout(1800); await p.locator('#cvpan canvas').screenshot({path: `/tmp/cv/${id}-tx.png`}); }
  }
  console.log(ids.map(x => x[0]).join(' '), '\nERR', errs.slice(0, 10));
  await b.close();
})();
