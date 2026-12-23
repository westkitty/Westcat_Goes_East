/** The scene behind the play. All painting lives in scenery.js. */
import { drawScene, drawSceneFront, sceneIdFor } from "./scenery.js";

export function renderBiomeBackground(ctx, bundle, level, cam, elapsed, vw, vh, options = {}) {
  drawScene(ctx, bundle.images, sceneIdFor(level, options.revealed), cam, elapsed, vw, vh, options);
}

export function renderBiomeFront(ctx, bundle, level, cam, vw, vh, revealed = false) {
  drawSceneFront(ctx, bundle.images, sceneIdFor(level, revealed), cam, vw, vh);
}
