// Amer Karim Vision Defects and Lens Power - the thin lens formula, the power of the correcting lens for short sight
// and long sight, the closest readable distance with the glasses on, and the magnification of a simple magnifier
(function (root) {
  'use strict';

  var READING = 0.25; // the healthy near point in metres

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // 1/f = 1/v - 1/u with a real object on the left, so 1/v = 1/f - 1/u
  function lens(opts) {
    var o = opts || {};
    var f = num(o.focalLengthM, 'البعد البؤري');
    if (f === 0) throw new Error('البعد البؤري مش ممكن يكون صفر');
    var u = positive(o.objectDistanceM, 'بعد الجسم');
    if (Math.abs(u - f) < 1e-12) throw new Error('الجسم عند البؤرة نفسها: الصورة على ما لا نهاية، مفيش بعد محدود');
    var inv = 1 / f - 1 / u;
    var v = 1 / inv;
    var m = -v / u;
    return {
      imageDistanceM: v,
      magnification: m,
      real: v > 0,
      inverted: m < 0,
      powerD: 1 / f
    };
  }

  // the lens that moves the image of the object back to where this eye can actually focus it
  function correction(opts) {
    var o = opts || {};
    var type = String(o.type === undefined ? 'myopia' : o.type).trim().toLowerCase();
    var reading = o.readingDistanceM === undefined ? READING : positive(o.readingDistanceM, 'بعد القراءة');

    if (type === 'myopia' || type === 'short' || type === 'قصر') {
      var far = positive(o.farPointM, 'أبعد نقطة واضحة');
      var p = -1 / far;
      var out = {
        type: 'myopia',
        label: 'قصر النظر',
        powerD: p,
        focalLengthM: 1 / p,
        farPointM: far,
        concave: true
      };
      if (o.nearPointM !== undefined) {
        var near = positive(o.nearPointM, 'أقرب نقطة واضحة');
        out.closestReadableM = 1 / (1 / near + p);
        out.nearPointM = near;
      }
      return out;
    }

    if (type === 'hypermetropia' || type === 'long' || type === 'طول') {
      var np = positive(o.nearPointM, 'أقرب نقطة واضحة');
      if (np <= reading) throw new Error('أقرب نقطة واضحة لازم تكون أبعد من بعد القراءة ' + reading + ' متر');
      var pw = 1 / reading - 1 / np;
      return {
        type: 'hypermetropia',
        label: 'طول النظر',
        powerD: pw,
        focalLengthM: 1 / pw,
        nearPointM: np,
        readingDistanceM: reading,
        concave: false
      };
    }

    throw new Error('نوع العيب لازم يكون myopia أو hypermetropia');
  }

  // a simple magnifier: the image at the near point gives one more than the relaxed eye
  function magnifier(opts) {
    var o = opts || {};
    var f = positive(o.focalLengthM, 'البعد البؤري');
    var relaxed = o.relaxed === true;
    var near = o.nearPointM === undefined ? READING : positive(o.nearPointM, 'أقرب نقطة واضحة');
    return {
      relaxed: relaxed,
      magnification: relaxed ? near / f : 1 + near / f,
      nearPointM: near
    };
  }

  var api = { READING: READING, lens: lens, correction: correction, magnifier: magnifier };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Vision = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);