import assert from 'node:assert/strict';
import test from 'node:test';
import { fullscreenState, toggleFullscreen } from '../src/ui/fullscreen.js';

test('fullscreen uses a direct trusted-click request and reflects actual entered state', async () => {
  const doc = { fullscreenEnabled: true, fullscreenElement: null };
  const target = { requestFullscreen() { doc.fullscreenElement = target; return Promise.resolve(); } };
  doc.exitFullscreen = () => { doc.fullscreenElement = null; return Promise.resolve(); };
  assert.equal(fullscreenState(doc, target), 'available');
  assert.equal(await toggleFullscreen(doc, target), 'entered');
  assert.equal(fullscreenState(doc, target), 'active');
  assert.equal(await toggleFullscreen(doc, target), 'exited');
});
test('unsupported and rejected browser features never claim fullscreen', async () => {
  const doc = { fullscreenEnabled: false };
  assert.equal(fullscreenState(doc, {}), 'unavailable');
  assert.equal(await toggleFullscreen(doc, {}), 'unavailable');
  const rejected = { fullscreenEnabled: true, fullscreenElement: null };
  const target = { requestFullscreen() { return Promise.reject(new Error('denied')); } };
  assert.equal(await toggleFullscreen(rejected, target), 'failed');
  assert.equal(fullscreenState(rejected, target), 'available');
});
test('webkit uses actual fullscreen state and standalone is not mistaken for an exit action', async () => {
  const doc = { webkitFullscreenEnabled: true, webkitFullscreenElement: null };
  const target = { webkitRequestFullscreen() { doc.webkitFullscreenElement = target; } };
  doc.webkitExitFullscreen = () => { doc.webkitFullscreenElement = null; };
  assert.equal(await toggleFullscreen(doc, target), 'entered');
  assert.equal(await toggleFullscreen(doc, target), 'exited');
  assert.equal(fullscreenState({}, {}, true), 'standalone');
  assert.equal(await toggleFullscreen({}, {}, true), 'standalone');
});
