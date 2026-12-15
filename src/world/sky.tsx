"use client";

import { Environment } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

/**
 * The sky, and the light that comes off it.
 *
 * There is no downloaded image here. Every pixel of the sky is worked out from
 * a handful of colours and a direction, and the same sky is then used to LIGHT
 * the island — so the warm horizon actually casts warm light on the side it is
 * on, and the far side falls cool and dark.
 *
 * To re-colour the sky, change PALETTE.
 * To move the light around the world, change SUN_DIR.
 */

/**
 * Which way the warm horizon sits.
 *
 * This points to the viewer's LEFT as the world first loads, so the lit side
 * faces the entry and the waterfall on the right falls into shadow.
 */
export const SUN_DIR = new THREE.Vector3(-0.78, 0.22, 0.59).normalize();

/** The tilt of the Milky Way across the sky. */
const BAND_AXIS = new THREE.Vector3(0.52, 0.46, -0.72).normalize();

const PALETTE = {
  /** straight overhead */
  zenith: "#05101f",
  /** the long blue middle */
  high: "#113a6b",
  mid: "#2f7cb8",
  /** just above the horizon line, away from the sunset */
  horizon: "#43688a",
  /** the gold, added on the sunset side only */
  glow: "#ffac55",
  /** haze below the horizon, under the island */
  below: "#0d1c2e",
  /** starlight */
  star: "#cfe0ff",
} as const;

const SKY_RADIUS = 200;

const vertexShader = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * For each pixel of the dome: work out how high up it is, blend the bands of
 * colour, add the gold where it faces the sun, then scatter stars where the
 * sky is dark enough to see them.
 *
 * The stars are not objects. Each pixel asks "is there a star here?" and
 * answers with arithmetic, which is why they stay sharp at any screen size and
 * cost nothing to draw.
 */
const fragmentShader = /* glsl */ `
  uniform vec3 uZenith;
  uniform vec3 uHigh;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uGlow;
  uniform vec3 uBelow;
  uniform vec3 uStar;
  uniform vec3 uSunDir;
  uniform vec3 uBandAxis;
  varying vec3 vDirection;

  /** A repeatable pseudo-random number from a pair of numbers. */
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  /** Direction turned into a flat grid we can scatter stars across. */
  vec2 skyGrid(vec3 dir) {
    float azimuth = atan(dir.z, dir.x) / 6.2831853 + 0.5;
    float elevation = asin(clamp(dir.y, -1.0, 1.0)) / 3.1415927 + 0.5;
    return vec2(azimuth, elevation);
  }

  /**
   * One layer of stars. A high rarity value keeps most cells empty, so a high
   * rarity with a low density gives a few big bright ones.
   */
  float starLayer(vec2 uv, float density, float rarity, float radius) {
    vec2 grid = uv * vec2(density * 2.0, density);
    vec2 cell = floor(grid);
    vec2 offset = fract(grid);

    float seed = hash12(cell);
    if (seed < rarity) return 0.0;

    vec2 at = vec2(hash12(cell + 11.3), hash12(cell + 27.7));
    float dist = length(offset - at);
    float magnitude = (seed - rarity) / (1.0 - rarity);

    // radius is a fraction of one cell. Make it too small and every star
    // lands inside a single pixel and disappears.
    return exp(-(dist * dist) / (radius * radius)) * magnitude;
  }

  void main() {
    vec3 dir = normalize(vDirection);
    float height = dir.y;

    // The whole gradient is packed into the narrow band of sky you actually
    // see past the island — spread it wider and it all turns pale.
    vec3 color = mix(uMid, uHigh, smoothstep(0.015, 0.17, height));
    color = mix(color, uZenith, smoothstep(0.15, 0.55, height));
    color = mix(uHorizon, color, smoothstep(-0.008, 0.038, height));
    color = mix(uBelow, color, smoothstep(-0.20, -0.02, height));

    // How much this pixel faces the sun, ignoring height.
    vec2 flatDir = normalize(vec2(dir.x, dir.z));
    vec2 flatSun = normalize(vec2(uSunDir.x, uSunDir.z));
    float facing = max(dot(flatDir, flatSun), 0.0);

    // Stars: gone near the horizon, gone where the sunset washes them out.
    float visible = smoothstep(-0.03, 0.08, height) * (1.0 - 0.92 * pow(facing, 1.8));

    if (visible > 0.001) {
      // The Milky Way: a hazy great circle with more stars crowded into it.
      float toBand = 1.0 - abs(dot(dir, uBandAxis));
      float milky = pow(smoothstep(0.84, 1.0, toBand), 1.6);

      vec2 uv = skyGrid(dir);
      float stars =
          starLayer(uv, 190.0, 0.90, 0.12) * 0.5
        + starLayer(uv, 100.0, 0.962, 0.11) * 0.95
        + starLayer(uv, 52.0, 0.986, 0.10) * 1.5;

      stars *= 1.0 + milky * 1.7;
      color += uStar * stars * visible;
      color += uStar * milky * 0.055 * visible;
    }

    // A band of gold hugging the horizon, brightest on the sun side.
    float band = exp(-pow(height * 5.2, 2.0));
    color += uGlow * pow(facing, 2.2) * band * 1.75;

    // A smaller, hotter core right at the sun.
    float core = exp(-pow((height - 0.02) * 13.0, 2.0));
    color += uGlow * pow(facing, 24.0) * core * 0.9;

    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** The dome itself. Rendered inside-out, behind everything else. */
function SkyDome() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        side: THREE.BackSide,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          uZenith: { value: new THREE.Color(PALETTE.zenith) },
          uHigh: { value: new THREE.Color(PALETTE.high) },
          uMid: { value: new THREE.Color(PALETTE.mid) },
          uHorizon: { value: new THREE.Color(PALETTE.horizon) },
          uGlow: { value: new THREE.Color(PALETTE.glow) },
          uBelow: { value: new THREE.Color(PALETTE.below) },
          uStar: { value: new THREE.Color(PALETTE.star) },
          uSunDir: { value: SUN_DIR.clone() },
          uBandAxis: { value: BAND_AXIS.clone() },
        },
      }),
    [],
  );

  return (
    <mesh material={material} renderOrder={-1000} frustumCulled={false}>
      <sphereGeometry args={[SKY_RADIUS, 64, 40]} />
    </mesh>
  );
}

/**
 * The sky, plus the lighting it produces.
 *
 * <Environment> takes a copy of the dome and turns it into the light falling
 * on everything in the world. `frames={1}` means it is worked out once when
 * the page loads, not every frame, so it costs almost nothing to run.
 */
export default function Sky() {
  return (
    <>
      <SkyDome />
      <Environment frames={1} resolution={128} environmentIntensity={1.15}>
        <SkyDome />
      </Environment>
    </>
  );
}
