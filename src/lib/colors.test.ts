import assert from 'node:assert/strict';
import test from 'node:test';
import { colorName } from './colors.ts';

test('colorName maps standard hex colors to German HSL names', () => {
  assert.equal(colorName('#ffffff'), 'weiß');
  assert.equal(colorName('#f7c600'), 'gelb');
  assert.equal(colorName('#f2c200'), 'gelb');
  assert.equal(colorName('#111111'), 'schwarz');
  assert.equal(colorName('#d0021b'), 'rot');
  assert.equal(colorName('#1f4fa0'), 'blau');
  assert.equal(colorName('#1f7a3a'), 'grün');
  assert.equal(colorName('#f28c00'), 'orange');
  assert.equal(colorName('#808080'), 'grau');
  assert.equal(colorName('#8b3dff'), 'lila');
  assert.equal(colorName('#e86ea5'), 'rosa');
});
