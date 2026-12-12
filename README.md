# Amer Karim - Vision Defects and Lens Power

An Arabic study tool for the optics of the eye in the Thanawiya Amma physics course: the lens that corrects short sight and long sight, the thin lens formula behind it, and the magnification of a simple magnifier.

**Live page:** https://amerkarim2.github.io/Amer-Karim-Vision-Defects-and-Lens-Power/

## What it does

- **Correcting a defect.** Choose short sight or long sight, give the person's own far point or near point in centimetres, and the page gives the power of the correcting lens in dioptres, its focal length, whether it is concave or convex, and for short sight the closest distance the person can read at with the glasses on.
- **The thin lens formula.** Give the focal length and the object distance, and the page gives the image distance, the magnification, whether the image is real or virtual and upright or inverted, and the power of the lens.
- **A simple magnifier.** Give the focal length and the near point, and the page gives the magnification for an image at the near point or for a relaxed eye.

## The physics

For a real object at distance u from a thin lens of focal length f:

    1/f = 1/v - 1/u        power P = 1/f (dioptres, f in metres)

Short sight (myopia): the eye focuses parallel light in front of the retina, so a **concave** lens of power

    P = -1 / (far point)

brings a distant object's virtual image back to the far point. A far point of 2 m needs -0.5 D.

Long sight (hypermetropia): the near point is further away than the healthy 25 cm, so a **convex** lens of power

    P = 1 / (reading distance) - 1 / (near point)

puts the virtual image of the page at the person's own near point. A near point of 50 cm needs +2 D.

A simple magnifier gives M = 1 + D/f with the image at the near point (D = 25 cm) and M = D/f for a relaxed eye.

## Running it

Open `index.html` in a browser. Nothing to install, no network calls, no tracking. The physics lives in `lib.js` and runs unchanged in the browser and in Node.

```bash
npm test
```

## Tests

Eleven tests in `test/vision.test.js` with the built-in `node:test` runner: the lens formula for a real image and for a virtual one inside the focus, the power of a lens, the refusal of an object sitting exactly on the focus, the correcting power for two short-sighted eyes, the closest readable distance with the glasses, the correcting power for two long-sighted eyes and for a longer reading distance, the magnifier in both settings, the input checks in Arabic, the library loaded in a bare context with no `module` object, and that the page loads the same library the tests run.

This is a teaching tool, not a medical diagnosis: an eye test by a specialist decides the real prescription.

## Licence

MIT, see `LICENSE`.