const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const V = require('../lib.js');

test('the thin lens formula puts a real image where 1/f = 1/v - 1/u says', () => {
  const r = V.lens({ focalLengthM: 0.1, objectDistanceM: 0.3 });
  assert.ok(Math.abs(r.imageDistanceM - 0.15) < 1e-12, 'v ' + r.imageDistanceM);
  assert.ok(Math.abs(r.magnification + 0.5) < 1e-12, 'm ' + r.magnification);
  assert.strictEqual(r.real, true);
  assert.strictEqual(r.inverted, true);
});

test('an object inside the focal length gives a virtual upright image', () => {
  const r = V.lens({ focalLengthM: 0.1, objectDistanceM: 0.05 });
  assert.ok(Math.abs(r.imageDistanceM + 0.1) < 1e-12, 'v ' + r.imageDistanceM);
  assert.ok(Math.abs(r.magnification - 2) < 1e-12, 'm ' + r.magnification);
  assert.strictEqual(r.real, false);
  assert.strictEqual(r.inverted, false);
});

test('the power of a lens is one over its focal length in metres', () => {
  assert.ok(Math.abs(V.lens({ focalLengthM: 0.1, objectDistanceM: 0.3 }).powerD - 10) < 1e-12);
  assert.ok(Math.abs(V.lens({ focalLengthM: -0.5, objectDistanceM: 1 }).powerD + 2) < 1e-12);
});

test('an object exactly at the focus is refused instead of returning an infinite distance', () => {
  assert.throws(() => V.lens({ focalLengthM: 0.1, objectDistanceM: 0.1 }), /البؤرة/);
});

test('short sight is corrected by a concave lens of power minus one over the far point', () => {
  const two = V.correction({ type: 'myopia', farPointM: 2 });
  assert.ok(Math.abs(two.powerD + 0.5) < 1e-12, 'P ' + two.powerD);
  assert.ok(Math.abs(two.focalLengthM + 2) < 1e-12, 'f ' + two.focalLengthM);
  assert.strictEqual(two.concave, true);
  const half = V.correction({ type: 'myopia', farPointM: 0.5 });
  assert.ok(Math.abs(half.powerD + 2) < 1e-12, 'P ' + half.powerD);
});

test('with the glasses on, a short-sighted eye can read a little closer than its own near point', () => {
  const r = V.correction({ type: 'myopia', farPointM: 2, nearPointM: 0.2 });
  assert.ok(Math.abs(r.closestReadableM - 1 / 4.5) < 1e-12, 'closest ' + r.closestReadableM);
  assert.ok(r.closestReadableM > 0.2 && r.closestReadableM < 0.25);
});

test('long sight is corrected by a convex lens of power one over the reading distance minus one over the near point', () => {
  const half = V.correction({ type: 'hypermetropia', nearPointM: 0.5 });
  assert.ok(Math.abs(half.powerD - 2) < 1e-12, 'P ' + half.powerD);
  assert.strictEqual(half.concave, false);
  const one = V.correction({ type: 'hypermetropia', nearPointM: 1 });
  assert.ok(Math.abs(one.powerD - 3) < 1e-12, 'P ' + one.powerD);
  const farReading = V.correction({ type: 'hypermetropia', nearPointM: 0.5, readingDistanceM: 0.4 });
  assert.ok(Math.abs(farReading.powerD - 0.5) < 1e-12, 'P ' + farReading.powerD);
});

test('a magnifier gives one more than the relaxed ratio when the image is at the near point', () => {
  assert.ok(Math.abs(V.magnifier({ focalLengthM: 0.05 }).magnification - 6) < 1e-12);
  assert.ok(Math.abs(V.magnifier({ focalLengthM: 0.05, relaxed: true }).magnification - 5) < 1e-12);
  assert.ok(Math.abs(V.magnifier({ focalLengthM: 0.1, nearPointM: 0.3 }).magnification - 4) < 1e-12);
});

test('bad inputs are refused with an Arabic message', () => {
  assert.throws(() => V.lens({ focalLengthM: 0, objectDistanceM: 0.3 }), /صفر/);
  assert.throws(() => V.lens({ focalLengthM: 0.1, objectDistanceM: 0 }), /أكبر من صفر/);
  assert.throws(() => V.correction({ type: 'astigmatism', nearPointM: 0.5 }), /myopia/);
  assert.throws(() => V.correction({ type: 'hypermetropia', nearPointM: 0.2 }), /أبعد/);
  assert.throws(() => V.magnifier({ focalLengthM: -0.1 }), /أكبر من صفر/);
});

test('the library works in a bare context with no module object', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'lib.js'), 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  assert.strictEqual(typeof ctx.Vision.correction, 'function');
  assert.ok(Math.abs(ctx.Vision.correction({ type: 'myopia', farPointM: 4 }).powerD + 0.25) < 1e-12);
});

test('the page loads the same library the tests run', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('lib.js'), 'the page must load lib.js');
  assert.ok(/Vision\.(lens|correction|magnifier)/.test(html), 'the page must call the library');
});