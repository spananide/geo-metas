import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cropWindow, lngLatToTile, pointInGeometry, randomBoxInArea, regionParts } from './fetch-photos.mjs';

describe('cropWindow', () => {
  it('centers a 4:3 window around a small middle box and computes clue', () => {
    const win = cropWindow([0.45, 0.45, 0.55, 0.55], 2000, 1500);
    assert.equal(Number.isInteger(win.left), true);
    assert.equal(Number.isInteger(win.top), true);
    assert.equal(Number.isInteger(win.width), true);
    assert.equal(Number.isInteger(win.height), true);
    assert.equal(win.width, 600);
    assert.equal(win.height, 450);
    assert.equal(win.left, 700);
    assert.equal(win.top, 525);
    assert.deepEqual(win.clue, [0.333, 0.333, 0.667, 0.667]);
  });

  it('shifts a corner box inside without shrinking and keeps clue in 0..1', () => {
    const br = cropWindow([0.95, 0.94, 1, 1], 2000, 1500);
    assert.equal(br.width, 600);
    assert.equal(br.height, 450);
    assert.equal(br.left, 1400);
    assert.equal(br.top, 1050);
    assert.equal(br.left + br.width <= 2000, true);
    assert.equal(br.top + br.height <= 1500, true);
    for (const v of br.clue) {
      assert.equal(v >= 0 && v <= 1, true);
    }
    assert.equal(br.clue[2], 1);
    assert.equal(br.clue[3], 1);

    const tl = cropWindow([0, 0, 0.04, 0.04], 2000, 1500);
    assert.equal(tl.left, 0);
    assert.equal(tl.top, 0);
    assert.equal(tl.width, 600);
    assert.equal(tl.height, 450);
    assert.equal(tl.clue[0], 0);
    assert.equal(tl.clue[1], 0);
  });

  it('caps large crops at the image bounds and keeps clue in 0..1', () => {
    const win = cropWindow([0.1, 0.1, 0.9, 0.9], 2048, 1152);
    assert.equal(win.left >= 0, true);
    assert.equal(win.top >= 0, true);
    assert.equal(win.left + win.width <= 2048, true);
    assert.equal(win.top + win.height <= 1152, true);
    for (const v of win.clue) {
      assert.equal(v >= 0 && v <= 1, true);
    }
  });
});

describe('regionParts', () => {
  it('splits on slash and strips parenthetical text', () => {
    assert.deepEqual(regionParts('Bayern / Niedersachsen (Nord)'), ['Bayern', 'Niedersachsen']);
    assert.deepEqual(regionParts('Sylt (Schleswig-Holstein)'), ['Sylt']);
    assert.deepEqual(regionParts('Lausitz (Brandenburg / Sachsen)'), ['Lausitz']);
    assert.deepEqual(regionParts('Tirana / Durrës / Fier'), ['Tirana', 'Durrës', 'Fier']);
  });

  it('returns empty array for null or empty string', () => {
    assert.deepEqual(regionParts(null), []);
    assert.deepEqual(regionParts(''), []);
  });
});

describe('pointInGeometry', () => {
  it('checks points inside and outside a square Polygon (with hole)', () => {
    const square = {
      type: 'Polygon',
      coordinates: [
        [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]],
        [[3, 3], [7, 3], [7, 7], [3, 7], [3, 3]],
      ],
    };
    assert.equal(pointInGeometry(square, 1, 1), true);
    assert.equal(pointInGeometry(square, 5, 5), false); // inside hole
    assert.equal(pointInGeometry(square, 12, 5), false);
  });

  it('checks points across a MultiPolygon', () => {
    const multi = {
      type: 'MultiPolygon',
      coordinates: [
        [[[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]]],
        [[[10, 10], [12, 10], [12, 12], [10, 12], [10, 10]]],
      ],
    };
    assert.equal(pointInGeometry(multi, 1, 1), true);
    assert.equal(pointInGeometry(multi, 11, 11), true);
    assert.equal(pointInGeometry(multi, 5, 5), false);
  });
});

describe('lngLatToTile', () => {
  it('converts lng/lat/z to slippy-map tile coordinates', () => {
    assert.deepEqual(lngLatToTile(0, 0, 1), { x: 1, y: 1 });
    assert.deepEqual(lngLatToTile(13.4, 52.5, 7), { x: 68, y: 41 });
  });

  it('clamps extreme coordinates to valid tile bounds', () => {
    assert.deepEqual(lngLatToTile(180, 90, 7), { x: 127, y: 0 });
    assert.deepEqual(lngLatToTile(-180, -90, 7), { x: 0, y: 127 });
  });
});

describe('randomBoxInArea', () => {
  it('centers a 0.09x0.09 box on a seed point and clamps to +/-180 and +/-90', () => {
    const box = randomBoxInArea([], [0, 0, 1, 1], [[20, 41]]);
    assert.equal(box, '19.955000,40.955000,20.045000,41.045000');

    const clamped = randomBoxInArea([], [0, 0, 1, 1], [[-179.98, 89.98]]);
    assert.equal(clamped, '-180.000000,89.935000,-179.935000,90.000000');
  });

  it('falls back to outline sampling with SW corner when seeds are empty', () => {
    const square = {
      type: 'Polygon',
      coordinates: [[[10, 40], [11, 40], [11, 41], [10, 41], [10, 40]]],
    };
    const box = randomBoxInArea([square], [10, 40, 11, 41], []);
    assert.ok(box);
    const [w, s, e, n] = box.split(',').map(Number);
    assert.equal(w >= 10 && w <= 11, true);
    assert.equal(s >= 40 && s <= 41, true);
    assert.ok(Math.abs(e - w - 0.09) < 1e-5);
    assert.ok(Math.abs(n - s - 0.09) < 1e-5);
  });
});
