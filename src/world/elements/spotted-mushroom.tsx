"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { LAND_LEVEL } from "../constants";
import { profile } from "../geometry";
import { makeRng, range } from "../rng";

/**
 * A purple mushroom with yellow spots.
 *
 * The spots are flat discs laid against the dome rather than balls stuck into
 * it: each one is turned to face along the surface normal at the point it sits
 * on, so it hugs the cap instead of poking through.
 */

const PALETTE = {
  cap: "#7b3fa8",
  capDeep: "#5d2c82",
  spot: "#f7d94a",
  gill: "#4a2268",
  stem: "#f3ebdc",
  stemShade: "#ddd0bb",
} as const;

/** Cap size. The spots are placed against this same dome. */
const CAP_RADIUS = 0.3;
const CAP_HEIGHT = 0.21;
const STEM_HEIGHT = 0.34;

/** Where it stands, and how big. Inside radius 3.5, where the land is flat. */
const ANGLE = 22;
const DISTANCE = 2.26;
const SCALE = 1.15;

const POSITION: [number, number, number] = [
  Math.cos((ANGLE * Math.PI) / 180) * DISTANCE,
  LAND_LEVEL,
  Math.sin((ANGLE * Math.PI) / 180) * DISTANCE,
];

/** The stem: a lathe profile, fatter at the foot like a real one. */
const STEM = profile([
  [0.075, 0],
  [0.055, 0.06],
  [0.045, 0.16],
  [0.046, 0.27],
  [0.055, STEM_HEIGHT],
  [0.001, STEM_HEIGHT],
]);

export default function SpottedMushroom() {
  // Spots scattered over the dome. Each gets the surface normal where it sits,
  // turned into a rotation, so the disc lies flat on the curve of the cap.
  const spots = useMemo(() => {
    const rng = makeRng(421);
    const up = new THREE.Vector3(0, 0, 1);

    return Array.from({ length: 14 }, () => {
      const theta = rng() * Math.PI * 2;
      // Keep them off the very edge and off the very top.
      const phi = range(rng, 0.14, 1.0);

      const x = Math.sin(phi) * Math.cos(theta);
      const z = Math.sin(phi) * Math.sin(theta);
      const y = Math.cos(phi);

      const point = new THREE.Vector3(x * CAP_RADIUS, y * CAP_HEIGHT, z * CAP_RADIUS);

      // The dome is squashed, so the normal isn't the point direction —
      // scale each axis by 1/radius² to get it right.
      const normal = new THREE.Vector3(
        point.x / (CAP_RADIUS * CAP_RADIUS),
        point.y / (CAP_HEIGHT * CAP_HEIGHT),
        point.z / (CAP_RADIUS * CAP_RADIUS),
      ).normalize();

      const quaternion = new THREE.Quaternion().setFromUnitVectors(up, normal);
      const euler = new THREE.Euler().setFromQuaternion(quaternion);

      return {
        pos: point.addScaledVector(normal, 0.004).toArray() as [
          number,
          number,
          number,
        ],
        rot: [euler.x, euler.y, euler.z] as [number, number, number],
        r: range(rng, 0.028, 0.055),
      };
    });
  }, []);

  return (
    <group position={POSITION} scale={SCALE}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[STEM, 14]} />
        <meshStandardMaterial
          color={PALETTE.stem}
          side={THREE.DoubleSide}
          roughness={0.85}
        />
      </mesh>

      {/* A little skirt where the cap once joined the stem */}
      <mesh position={[0, STEM_HEIGHT - 0.1, 0]} castShadow>
        <coneGeometry args={[0.088, 0.055, 14, 1, true]} />
        <meshStandardMaterial
          color={PALETTE.stemShade}
          side={THREE.DoubleSide}
          roughness={0.9}
        />
      </mesh>

      <group position={[0, STEM_HEIGHT, 0]}>
        {/* the dome */}
        <mesh scale={[CAP_RADIUS, CAP_HEIGHT, CAP_RADIUS]} castShadow>
          <sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={PALETTE.cap} roughness={0.62} />
        </mesh>

        {/* gills, tucked underneath */}
        <mesh position={[0, -0.012, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[CAP_RADIUS * 0.96, 0.07, 22]} />
          <meshStandardMaterial color={PALETTE.gill} roughness={0.95} />
        </mesh>

        {/* a darker lip, so the rim reads against the dome */}
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[CAP_RADIUS * 0.9, CAP_RADIUS, 24]} />
          <meshStandardMaterial
            color={PALETTE.capDeep}
            side={THREE.DoubleSide}
            roughness={0.7}
          />
        </mesh>

        {spots.map((s, i) => (
          <mesh key={i} position={s.pos} rotation={s.rot}>
            <circleGeometry args={[s.r, 12]} />
            <meshStandardMaterial
              color={PALETTE.spot}
              side={THREE.DoubleSide}
              roughness={0.5}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
