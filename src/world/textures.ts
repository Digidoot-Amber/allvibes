/**
 * Surface patterns, drawn in code.
 *
 * Nothing here is downloaded. Each function paints onto an invisible canvas
 * and hands back a texture you can give to a material:
 *
 *   const rock = useMemo(() => rockTexture(), []);
 *   <meshStandardMaterial map={rock} />
 *
 * That is what stops everything looking like moulded plastic — a flat colour
 * is the same at every pixel, a texture is not.
 *
 * Build a texture ONCE, inside useMemo. Do NOT build one at the top of a file:
 * these draw on a real canvas, which does not exist while the page is being
 * prepared on the server, and the page will fail to load.
 */

import * as THREE from "three";
import { makeRng, range } from "./rng";

/** Make a canvas and hand back its drawing context. */
function surface(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  return { canvas, ctx };
}

/** Wrap the finished canvas up as a texture three.js can use. */
function finish(canvas: HTMLCanvasElement, repeatX: number, repeatY: number) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Stratified cliff rock — vertical fracture lines over soft horizontal
 * banding, the way a cut face of stone actually looks.
 *
 * Meant for the underside of the island. `seed` changes the pattern without
 * changing the character of it.
 */
export function rockTexture({
  size = 512,
  seed = 11,
  base = "#8f8b83",
  light = "#c2bbae",
  dark = "#4e4a44",
  repeatX = 4,
  repeatY = 1,
} = {}) {
  const { canvas, ctx } = surface(size);
  const rng = makeRng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Angular slabs. These matter most — without them the vertical lines below
  // line up into something that looks like woodgrain rather than stone.
  for (let i = 0; i < 300; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = range(rng, 18, 120);
    const h = range(rng, 14, 90);
    ctx.globalAlpha = range(rng, 0.05, 0.22);
    ctx.fillStyle = rng() > 0.5 ? light : dark;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + range(rng, -14, 14));
    ctx.lineTo(x + w + range(rng, -16, 16), y + h);
    ctx.lineTo(x + range(rng, -16, 16), y + h + range(rng, -12, 12));
    ctx.closePath();
    ctx.fill();
  }

  // Horizontal bands — the layers the rock formed in.
  for (let i = 0; i < 34; i++) {
    const y = rng() * size;
    const h = range(rng, 3, 30);
    ctx.fillStyle = rng() > 0.5 ? light : dark;
    ctx.globalAlpha = range(rng, 0.05, 0.16);
    ctx.fillRect(0, y, size, h);
  }

  // Short vertical fractures — broken into segments, not full-height stripes.
  for (let i = 0; i < 230; i++) {
    const x = rng() * size;
    const top = rng() * size;
    const len = range(rng, 30, 190);
    const w = range(rng, 1, 7);
    ctx.fillStyle = rng() > 0.45 ? dark : light;
    ctx.globalAlpha = range(rng, 0.06, 0.26);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + range(rng, -9, 9), top + len);
    ctx.lineTo(x + w + range(rng, -9, 9), top + len);
    ctx.lineTo(x + w, top);
    ctx.closePath();
    ctx.fill();
  }

  // A few deep cracks that read from a distance.
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = dark;
  for (let i = 0; i < 18; i++) {
    ctx.lineWidth = range(rng, 1, 3.4);
    ctx.beginPath();
    let x = rng() * size;
    let y = rng() * size;
    const steps = Math.floor(range(rng, 4, 11));
    ctx.moveTo(x, y);
    for (let s = 0; s < steps; s++) {
      x += range(rng, -26, 26);
      y += range(rng, 10, 40);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Grit, so it never looks smooth up close.
  for (let i = 0; i < 2600; i++) {
    ctx.globalAlpha = range(rng, 0.03, 0.16);
    ctx.fillStyle = rng() > 0.5 ? light : dark;
    const r = range(rng, 0.5, 2.2);
    ctx.beginPath();
    ctx.arc(rng() * size, rng() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  return finish(canvas, repeatX, repeatY);
}

/**
 * Mottled earth — damp soil with small stones in it. Good for ground, and for
 * the band of dirt just under the grass line.
 */
export function soilTexture({
  size = 512,
  seed = 23,
  base = "#8d7f66",
  light = "#a89a7f",
  dark = "#5f5342",
  repeatX = 3,
  repeatY = 3,
} = {}) {
  const { canvas, ctx } = surface(size);
  const rng = makeRng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 850; i++) {
    ctx.globalAlpha = range(rng, 0.04, 0.22);
    ctx.fillStyle = rng() > 0.5 ? light : dark;
    const r = range(rng, 3, 26);
    ctx.beginPath();
    ctx.arc(rng() * size, rng() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 1400; i++) {
    ctx.globalAlpha = range(rng, 0.08, 0.35);
    ctx.fillStyle = rng() > 0.6 ? light : dark;
    const r = range(rng, 0.6, 2.6);
    ctx.beginPath();
    ctx.arc(rng() * size, rng() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  return finish(canvas, repeatX, repeatY);
}

/**
 * Grass seen from above — clumpy, uneven green rather than one flat colour.
 */
export function grassTexture({
  size = 512,
  seed = 37,
  base = "#4f9134",
  light = "#79bb4c",
  dark = "#2f6122",
  repeatX = 5,
  repeatY = 5,
} = {}) {
  const { canvas, ctx } = surface(size);
  const rng = makeRng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Broad patches, so the ground has light and shade across it.
  for (let i = 0; i < 260; i++) {
    ctx.globalAlpha = range(rng, 0.05, 0.2);
    ctx.fillStyle = rng() > 0.5 ? light : dark;
    const r = range(rng, 12, 60);
    ctx.beginPath();
    ctx.arc(rng() * size, rng() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Short strokes, the suggestion of individual blades.
  ctx.lineCap = "round";
  for (let i = 0; i < 2200; i++) {
    ctx.globalAlpha = range(rng, 0.1, 0.4);
    ctx.strokeStyle = rng() > 0.5 ? light : dark;
    ctx.lineWidth = range(rng, 0.7, 1.9);
    const x = rng() * size;
    const y = rng() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + range(rng, -3, 3), y - range(rng, 4, 11));
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  return finish(canvas, repeatX, repeatY);
}

/**
 * A deck of cloud, seen from above.
 *
 * Transparent where there is no cloud, so it can be laid under the island on
 * a single flat disc. The edges fade out so the disc has no visible rim.
 */
export function cloudTexture({
  size = 1024,
  seed = 51,
  cloud = "#e9f2fb",
  shade = "#8fa8c4",
} = {}) {
  const { canvas, ctx } = surface(size);
  const rng = makeRng(seed);
  const half = size / 2;

  // Soft blobs, bigger ones first so the smaller sit on top like detail.
  for (let pass = 0; pass < 3; pass++) {
    const count = [90, 220, 420][pass];
    const minR = [size * 0.09, size * 0.05, size * 0.02][pass];
    const maxR = [size * 0.2, size * 0.1, size * 0.05][pass];

    for (let i = 0; i < count; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const r = range(rng, minR, maxR);
      const blob = ctx.createRadialGradient(x, y, 0, x, y, r);
      const tone = rng() > 0.72 ? shade : cloud;
      blob.addColorStop(0, tone);
      blob.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = range(rng, 0.1, 0.42);
      ctx.fillStyle = blob;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fade the whole thing out towards the edge of the disc.
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createRadialGradient(half, half, half * 0.1, half, half, half);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(0.62, "rgba(0,0,0,0.85)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = "source-over";

  return finish(canvas, 1, 1);
}
