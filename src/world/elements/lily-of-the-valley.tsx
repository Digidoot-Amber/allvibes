"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { LAND_LEVEL } from "../constants";
import { bladeGeometry, profile } from "../geometry";
import { makeRng, range } from "../rng";

/**
 * A pink lily of the valley.
 *
 * A clump of broad upright leaves with one arching stem of little bells
 * hanging off it. The stem is a curve, and the bells are hung at points
 * sampled along that same curve, so they always sit on it no matter how the
 * curve is reshaped.
 */

const PALETTE = {
  leaf: "#3f8a2c",
  leafDeep: "#2c6420",
  stem: "#56993a",
  bell: "#f2a6c4",
  bellDeep: "#e07da8",
  throat: "#fbe2ec",
} as const;

/**
 * Where the plant stands, and how big.
 *
 * It sits just outside the pond's stone rim, in the gap before the dense
 * planting starts, so it isn't swallowed by the bigger leaves. Inside radius
 * 3.5, where the land is still flat.
 */
const ANGLE = 58;
const DISTANCE = 2.18;
const SCALE = 1.55;

const POSITION: [number, number, number] = [
  Math.cos((ANGLE * Math.PI) / 180) * DISTANCE,
  LAND_LEVEL,
  Math.sin((ANGLE * Math.PI) / 180) * DISTANCE,
];

/** One hanging bell: a little lathe-turned cup with a rolled lip. */
const BELL = profile([
  [0.012, 0.2],
  [0.03, 0.175],
  [0.055, 0.14],
  [0.08, 0.085],
  [0.094, 0.03],
  [0.09, 0.004],
  [0.068, 0.016],
]);

const LEAF = bladeGeometry({ length: 1, width: 0.3, curve: 0.3, channel: 0.45 });

export default function LilyOfTheValley() {
  // The arching stem. Everything else hangs off this one curve.
  const stem = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.015, 0.2, 0.015),
      new THREE.Vector3(0.06, 0.4, 0.03),
      new THREE.Vector3(0.17, 0.53, 0.045),
      new THREE.Vector3(0.33, 0.55, 0.055),
      new THREE.Vector3(0.46, 0.49, 0.06),
    ]);
    return { curve, geometry: new THREE.TubeGeometry(curve, 44, 0.011, 5, false) };
  }, []);

  // Bells hang from the arching half of the stem, biggest nearest the base.
  const bells = useMemo(() => {
    const rng = makeRng(617);
    return Array.from({ length: 12 }, (_, i) => {
      const t = 0.3 + (i / 11) * 0.68;
      const at = stem.curve.getPointAt(t);
      const s = range(rng, 0.5, 0.68) * (1.12 - t * 0.4);
      return {
        pos: [at.x, at.y, at.z] as [number, number, number],
        scale: s,
        // A short stalk, then the bell swinging a little off vertical.
        tilt: [range(rng, -0.3, 0.3), rng() * Math.PI * 2, range(rng, -0.3, 0.3)] as [
          number,
          number,
          number,
        ],
        drop: range(rng, 0.05, 0.1),
      };
    });
  }, [stem]);

  // Basal leaves, fanned out around the stem.
  const leaves = useMemo(() => {
    const rng = makeRng(618);
    return Array.from({ length: 4 }, (_, i) => ({
      spin: (i / 4) * Math.PI * 2 + range(rng, -0.3, 0.3),
      lean: range(rng, 0.2, 0.42),
      len: range(rng, 0.46, 0.66),
      wide: range(rng, 0.52, 0.72),
      color: i % 2 === 0 ? PALETTE.leaf : PALETTE.leafDeep,
    }));
  }, []);

  return (
    <group position={POSITION} rotation={[0, -1.9, 0]} scale={SCALE}>
      {leaves.map((l, i) => (
        <group key={i} rotation={[0, -l.spin, 0]}>
          <mesh
            geometry={LEAF}
            rotation={[l.lean, 0, 0]}
            scale={[l.wide, l.len, l.wide]}
            castShadow
          >
            <meshStandardMaterial
              color={l.color}
              side={THREE.DoubleSide}
              roughness={0.7}
            />
          </mesh>
        </group>
      ))}

      <mesh geometry={stem.geometry} castShadow>
        <meshStandardMaterial color={PALETTE.stem} roughness={0.85} />
      </mesh>

      {bells.map((b, i) => (
        <group key={i} position={b.pos} rotation={b.tilt}>
          {/* the little stalk the bell dangles from */}
          <mesh position={[0, -b.drop / 2, 0]}>
            <cylinderGeometry args={[0.006, 0.006, b.drop, 4]} />
            <meshStandardMaterial color={PALETTE.stem} roughness={0.9} />
          </mesh>

          {/* the bell itself, hung upside down so the mouth faces the ground */}
          <group position={[0, -b.drop, 0]} rotation={[Math.PI, 0, 0]} scale={b.scale}>
            <mesh castShadow>
              <latheGeometry args={[BELL, 14]} />
              <meshStandardMaterial
                color={i % 3 === 0 ? PALETTE.bellDeep : PALETTE.bell}
                side={THREE.DoubleSide}
                roughness={0.55}
              />
            </mesh>
            {/* a paler throat, just visible inside the mouth */}
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.072, 12]} />
              <meshStandardMaterial color={PALETTE.throat} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
