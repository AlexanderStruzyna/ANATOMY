import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = vm.createContext({}); vm.runInContext(fs.readFileSync(new URL('../../welcome/sync.js', import.meta.url), 'utf8'), ctx);
const mix = (k, a, b) => JSON.parse(ctx.ANATOMY_COMBINE(k, JSON.stringify(a), JSON.stringify(b)));

test('exam records keep both devices\' questions and exams', () => {
  const a = { s: { q1: [3, 1, 0], q2: [1, 1, 1] }, m: { q1: 'A' }, h: [{ d: 5, n: 10, c: 8 }] };
  const b = { s: { q1: [2, 2, 1], q3: [1, 0, 0] }, m: { q3: 'C' }, h: [{ d: 3, n: 10, c: 5 }, { d: 5, n: 10, c: 8 }] };
  const r = mix('examx:heart', a, b);
  assert.deepEqual(r.s, { q1: [3, 1, 0], q2: [1, 1, 1], q3: [1, 0, 0] });
  assert.deepEqual(r.m, { q1: 'A', q3: 'C' });
  assert.deepEqual(r.h.map(x => x.d), [3, 5]);
  assert.deepEqual(mix('examx:heart', a, r), r, 'combining again changes nothing');
});
test('history stays at 40 exams', () => {
  const h = o => Array.from({ length: 30 }, (_, i) => ({ d: i * 2 + o, n: 1, c: 1 }));
  assert.equal(mix('examx:x', { s: {}, h: h(0) }, { s: {}, h: h(1) }).h.length, 40);
});
test('review deck keeps the more recently answered card', () => {
  const r = mix('examx:srs', { a: { m: 2, d: 1 }, c: { m: 1, d: 9 } }, { a: { m: 1, d: 5 }, b: { m: 1, d: 1 }, c: { m: 1, d: 2 } });
  assert.deepEqual(r, { a: { m: 2, d: 1 }, b: { m: 1, d: 1 }, c: { m: 1, d: 9 } });
});
test('exam options and other items: this device wins', () => {
  assert.deepEqual(mix('examx:heart:opt', { n: 5 }, { n: 9 }), { n: 5 });
  assert.equal(ctx.ANATOMY_COMBINE('qzPos', '3', '7'), '3');
  assert.deepEqual(mix('qzStats', { A: [1, 2] }, { A: [3, 5], B: [1, 1] }), { A: [3, 5], B: [1, 1] });
});
