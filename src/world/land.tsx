"use client";

import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { ISLAND_RADIUS, LAND_LEVEL } from "./constants";
import { profile } from "./geometry";
import { grassTexture, rockTexture, soilTexture } from "./textures";

/**
 * A new piece of land, floating at its own spot in the park.
 *
 * Entry Island is the plot at the centre. If what you are making needs its
 * own ground to stand on, start your element with one of these and build
 * inside it:
 *
 *   <LandPlatform angle={200} distance={11} radius={2.4}>
 *     <MyArchway position={[0, 0, 0]} />
 *   </LandPlatform>
 *
 * Anything you put inside is positioned from the MIDDLE of your own plot,
 * with y = 0 sitting on the grass. You do not have to think about where the
 * pond is, or how high the ground is — that is already handled.
 *
 * Claim your angle and distance in the plot table in AGENTS.md first, so two
 * people never build in the same place.
 */

export type LandPlatformProps = {
  /** Degrees around the park, 0–360. Entry Island is at the centre. */
  angle: number;
  /** How far out from the centre. Keep clear of Entry Island's radius 4. */
  distance: number;
  /** How big your plot is. 1.5 is small, 4 matches Entry Island. */
  radius?: number;
  /** Raise or lower the whole plot. Positive floats it higher. */
  lift?: number;
  /** How deep the rock underneath goes. 1 matches Entry Island. */
  depth?: number;
  /** Changes the rock and grass pattern without changing their character. */
  seed?: number;
  children?: ReactNode;
};

/**
 * Entry Island's own underside, written down as (radius, height) pairs.
 * Every other plot is this same shape, scaled — which is what keeps the park
 * looking like one place rather than a pile of unrelated lumps.
 */
const REFERENCE_CLIFF: [number, number][] = [
  [4.0, 0.26],
  [4.0, 0.0],
  [3.98, -0.55],
  [3.95, -1.1],
  [3.88, -1.65],
  [3.72, -2.15],
  [3.45, -2.6],
  [3.0, -3.0],
  [2.4, -3.35],
  [1.65, -3.6],
  [0.8, -3.75],
  [0.001, -3.8],
];

/** The height of the rim where the grass rolls over the edge. */
const RIM_HEIGHT = 0.26;
/** How far in from the edge the ground stops being flat. */
const ROLL_INSET = 0.5;
/** How far in from the edge the shoulder of the roll-over sits. */
const SHOULDER_INSET = 0.14;
const SHOULDER_HEIGHT = 0.5;

/** Where a plot sits in the world, from its angle and distance. */
export function plotPosition(angle: number, distance: number) {
  const radians = (angle * Math.PI) / 180;
  return [
    Math.cos(radians) * distance,
    0,
    Math.sin(radians) * distance,
  ] as [number, number, number];
}

export default function LandPlatform({
  angle,
  distance,
  radius = 2.4,
  lift = 0,
  depth = 1,
  seed = 7,
  children,
}: LandPlatformProps) {
  const shapes = useMemo(() => {
    const flat = Math.max(radius - ROLL_INSET, radius * 0.5);
    const shoulder = Math.max(radius - SHOULDER_INSET, flat + 0.02);

    // The top: flat ground, then over the edge.
    const top = profile([
      [0.001, LAND_LEVEL],
      [flat, LAND_LEVEL],
      [shoulder, SHOULDER_HEIGHT],
      [radius, RIM_HEIGHT],
    ]);

    // A thin skin of grass lying on the flat part and rolling over.
    const skin = profile([
      [0.001, LAND_LEVEL + 0.006],
      [flat, LAND_LEVEL + 0.006],
      [shoulder, SHOULDER_HEIGHT + 0.008],
      [radius, RIM_HEIGHT + 0.008],
      [radius - 0.03, RIM_HEIGHT - 0.14],
    ]);

    // The rock underneath: Entry Island's own shape, scaled to this plot.
    const scale = radius / ISLAND_RADIUS;
    const cliff = profile(
      REFERENCE_CLIFF.map(([r, y]) => [
        Math.max(r * scale, 0.001),
        RIM_HEIGHT + (y - RIM_HEIGHT) * scale * depth,
      ]),
    );

    return { top, skin, cliff };
  }, [radius, depth]);

  const rock = useMemo(
    () => rockTexture({ seed, repeatX: Math.max(2, Math.round(radius * 1.3)) }),
    [seed, radius],
  );
  const soil = useMemo(() => soilTexture({ seed: seed + 1 }), [seed]);
  const grass = useMemo(
    () => grassTexture({ seed: seed + 2, repeatX: 4, repeatY: 4 }),
    [seed],
  );

  const [x, , z] = plotPosition(angle, distance);
  const segments = Math.max(24, Math.round(radius * 16));

  return (
    <group position={[x, lift, z]}>
      <mesh receiveShadow>
        <latheGeometry args={[shapes.top, segments]} />
        <meshStandardMaterial
          color="#ffffff"
          map={soil}
          side={THREE.DoubleSide}
          roughness={0.95}
        />
      </mesh>

      <mesh receiveShadow castShadow>
        <latheGeometry args={[shapes.cliff, segments]} />
        <meshStandardMaterial
          color="#ffffff"
          map={rock}
          side={THREE.DoubleSide}
          roughness={0.96}
        />
      </mesh>

      <mesh receiveShadow>
        <latheGeometry args={[shapes.skin, segments]} />
        <meshStandardMaterial
          color="#ffffff"
          map={grass}
          side={THREE.DoubleSide}
          roughness={0.9}
        />
      </mesh>

      {/* Everything you build sits here, with y = 0 on the grass. */}
      <group position={[0, LAND_LEVEL, 0]}>{children}</group>
    </group>
  );
}
