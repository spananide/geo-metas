import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { contains, type Geometry } from './gmaps.ts';

const outline = JSON.parse(fs.readFileSync('public/geo/countries.json', 'utf8'));
const geo = (id: string) => outline.features.find((f: { properties: { id: string } }) => f.properties.id === id).geometry as Geometry;

test('point in country: Berlin in Germany, Paris not, islands of a MultiPolygon count', () => {
  assert.equal(contains(geo('de'), 13.4, 52.52), true);
  assert.equal(contains(geo('de'), 2.35, 48.86), false);
  assert.equal(contains(geo('fr'), 2.35, 48.86), true);
  assert.equal(contains(geo('jp'), 141.35, 43.06), true, 'Sapporo on Hokkaido');
  assert.equal(contains(geo('it'), 12.5, 41.9), true, 'Rome');
});
