#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildEnemiesAndBoss } from "./pixel_enemies.mjs";
import { buildWorldTiles } from "./pixel_tiles.mjs";
import { buildWestCatAtlas } from "./pixel_westcat.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

buildWestCatAtlas(path.join(ROOT, "assets/sprites/westcat_atlas.png"));
buildWorldTiles(path.join(ROOT, "assets/sprites/world_tiles.png"));
buildEnemiesAndBoss(
  path.join(ROOT, "assets/sprites/enemies_atlas.png"),
  path.join(ROOT, "assets/sprites/boss_owl.png")
);

console.log("Generated all modern pixel-art sprite atlases.");
