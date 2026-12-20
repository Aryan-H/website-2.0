"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

type Point = [number, number, number];
type Props = { active?: boolean; reducedMotion?: boolean };
const TAU = Math.PI * 2;
const ENTRY = Math.PI / 4;
const silver = "#b8c7cd";
const steel = "#758998";
const graphite = "#263947";
const cyan = "#57cdff";

function polar(angle: number, y: number, radius: number, lateral = 0): Point {
  return [
    Math.sin(angle) * radius + Math.cos(angle) * lateral,
    y,
    Math.cos(angle) * radius - Math.sin(angle) * lateral,
  ];
}

// Keep the curved shell and self-lit surfaces in two batches. Adjacent bands
// share the same angular divisions so there are no seams in the silhouettes.
class Surface {
  positions: number[] = [];
  colors: number[] = [];
  indices: number[] = [];

  quad(color: string, a: Point, b: Point, c: Point, d: Point) {
    const start = this.positions.length / 3;
    const tint = new THREE.Color(color);
    this.positions.push(...a, ...b, ...c, ...d);
    for (let i = 0; i < 4; i++) this.colors.push(tint.r, tint.g, tint.b);
    this.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }

  band(y: number, radius: number, top: number, upper: number, color: string, segments = 32) {
    for (let i = 0; i < segments; i++) {
      const a = TAU * i / segments;
      const b = TAU * (i + 1) / segments;
      this.quad(color, polar(a, y, radius), polar(b, y, radius), polar(b, top, upper), polar(a, top, upper));
    }
  }

  build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }
}

function glazing(shell: Surface, lights: Surface, y: number, height: number, radius: number, count = 32) {
  const panes = ["#225279", "#367494", "#ffc483", "#183c5b", "#275c81", "#579abc", "#173952"];
  for (let i = 0; i < count; i++) {
    const a = TAU * i / count;
    const b = TAU * (i + 1) / count;
    const split = a + (b - a) * 0.115;
    const point = (angle: number, t: number) => polar(angle, y + height * t, radius);
    shell.quad(steel, point(a, 0), point(split, 0), point(split, 1), point(a, 1));
    lights.quad(panes[i % panes.length], point(split, 0), point(b, 0), point(b, 0.81), point(split, 0.81));
    lights.quad(i % 5 === 0 ? "#ffda96" : "#75b9d3", point(split, 0.81), point(b, 0.81), point(b, 1), point(split, 1));
  }
}

// The three fins meet at recessed glass lift shafts. The elevator follows the
// same taper as the tracks rather than cutting through the shaft as it climbs.
const trackRadius = (y: number) => 0.466 - y * 0.032;

function shaft(shell: Surface, lights: Surface) {
  const levels = [0.48, 1.55, 3.25, 5.4, 7.61];
  const tips = [1.425, 1.025, 0.64, 0.4, 0.303];
  for (let wing = 0; wing < 3; wing++) {
    const face = ENTRY + wing * TAU / 3;
    for (let i = 0; i < levels.length - 1; i++) {
      const low = levels[i];
      const high = levels[i + 1];
      const line = (j: number) => {
        const y = levels[j];
        const r = trackRadius(y);
        const tip = tips[j];
        const half = 0.058 + tip * 0.102;
        return [
          polar(face, y, r, -0.078),
          polar(face, y, r, 0.078),
          polar(face, y, r + 0.022, 0.104),
          polar(face + TAU / 6, y, tip, -half),
          polar(face + TAU / 6, y, tip, half),
          polar(face + TAU / 3, y, r + 0.022, -0.104),
          polar(face + TAU / 3, y, r, -0.078),
        ];
      };
      const bottom = line(i);
      const top = line(i + 1);
      const shades = [graphite, steel, "#a8afb6", "#d2d7da", "#97a5b0", steel];
      shades.forEach((color, j) => {
        shell.quad(color, bottom[j], bottom[j + 1], top[j + 1], top[j]);
      });
      // Narrow blue architectural lights trace the outer edge of each fin.
      const edge = face + TAU / 6;
      lights.quad("#3687b4",
        polar(edge, low, tips[i] + 0.004, -0.019), polar(edge, low, tips[i] + 0.004, 0.019),
        polar(edge, high, tips[i + 1] + 0.004, 0.019), polar(edge, high, tips[i + 1] + 0.004, -0.019));
      for (const x of [-0.069, 0.069]) {
        const rail = (y: number, dx: number) => polar(face, y, trackRadius(y) + 0.004, x + dx);
        lights.quad("#45a4d6", rail(low, -0.008), rail(low, 0.008), rail(high, 0.008), rail(high, -0.008));
      }
    }
    for (let i = 0; i < 26; i++) {
      const y = 0.855 + i * 0.258;
      const r = trackRadius(y) + 0.002;
      lights.quad("#2c5167", polar(face, y, r, -0.06), polar(face, y, r, 0.06),
        polar(face, y + 0.015, r, 0.06), polar(face, y + 0.015, r, -0.06));
    }
  }
}

function observationDeck(shell: Surface, lights: Surface) {
  shell.band(7.48, 0, 7.48, 0.36, graphite);
  shell.band(7.48, 0.36, 7.77, 0.62, steel);
  shell.band(7.77, 0.62, 7.905, 1.065, silver);
  lights.band(7.905, 1.065, 7.948, 1.065, cyan);
  shell.band(7.948, 1.065, 7.983, 0.982, graphite);
  glazing(shell, lights, 7.983, 0.209, 0.982);
  shell.band(8.192, 0.982, 8.214, 1.105, silver);
  lights.band(8.214, 1.105, 8.271, 1.105, "#82dfff");
  shell.band(8.271, 1.105, 8.312, 1.06, steel);
  shell.band(8.312, 1.06, 8.312, 0.833, graphite);
  glazing(shell, lights, 8.312, 0.161, 0.833);
  shell.band(8.473, 0.833, 8.502, 0.905, silver);
  shell.band(8.502, 0.905, 8.565, 0.905, steel);
  lights.band(8.565, 0.905, 8.592, 0.905, cyan);
  shell.band(8.592, 0.905, 8.71, 0.49, silver);
  shell.band(8.71, 0.49, 8.71, 0.264, graphite);

  // EdgeWalk guardrail and the radial ribs beneath the main pod.
  shell.band(8.429, 1.035, 8.452, 1.035, silver);
  for (let i = 0; i < 32; i++) {
    const a = i * TAU / 32;
    const p = (y: number, r: number, offset: number) => polar(a, y, r, offset);
    shell.quad(steel, p(8.596, 0.9, -0.012), p(8.596, 0.9, 0.012),
      p(8.715, 0.49, 0.009), p(8.715, 0.49, -0.009));
    shell.quad(silver, p(8.31, 1.035, -0.01), p(8.31, 1.035, 0.01),
      p(8.43, 1.035, 0.01), p(8.43, 1.035, -0.01));
    shell.quad(graphite, p(7.753, 0.62, -0.013), p(7.753, 0.62, 0.013),
      p(7.899, 1.064, 0.019), p(7.899, 1.064, -0.019));
  }
}

function mast(shell: Surface, lights: Surface) {
  shell.band(8.71, 0.264, 9.03, 0.158, silver, 16);
  shell.band(9.03, 0.158, 10.012, 0.124, steel, 16);
  for (let i = 0; i < 4; i++) {
    const y = 9.14 + i * 0.235;
    const r = 0.175 - i * 0.008;
    shell.band(y, r, y + 0.039, r, graphite, 16);
    lights.band(y + 0.039, r, y + 0.055, r, "#679abc", 16);
  }
  // SkyPod, with a narrower glazed ring above the restaurant.
  shell.band(10.012, 0.124, 10.135, 0.317, silver, 16);
  lights.band(10.135, 0.317, 10.161, 0.317, cyan, 16);
  glazing(shell, lights, 10.161, 0.102, 0.317, 16);
  shell.band(10.263, 0.317, 10.31, 0.354, steel, 16);
  shell.band(10.31, 0.354, 10.385, 0.111, silver, 16);
  for (let i = 0; i < 12; i++) {
    const y = 10.385 + i * 0.19;
    const radius = 0.111 - i * 0.008;
    lights.band(y, radius, y + 0.19, radius - 0.008, i % 2 ? "#b2beca" : "#ac4548", 10);
    if (i % 3 === 0) {
      shell.band(y, radius + 0.026, y + 0.039, radius + 0.026, graphite, 12);
      lights.band(y + 0.039, radius + 0.026, y + 0.057, radius + 0.026, "#e76159", 12);
    }
  }
}

function buildTower() {
  const shell = new Surface();
  const lights = new Surface();
  // Low glass pavilion and inset paving lights around its perimeter.
  shell.band(0, 2.55, 0.105, 2.44, steel, 12);
  shell.band(0.105, 2.44, 0.105, 1.65, "#67747c", 12);
  glazing(shell, lights, 0.105, 0.42, 1.65, 48);
  shell.band(0.525, 1.65, 0.555, 1.84, graphite, 48);
  lights.band(0.555, 1.84, 0.585, 1.84, "#67aed3", 48);
  shell.band(0.585, 1.84, 0.659, 1.38, silver, 48);
  shell.band(0.659, 1.38, 0.659, 0, steel, 48);
  for (let i = 0; i < 24; i++) {
    const a = i * TAU / 24;
    const p = (radius: number, x: number) => polar(a, 0.108, radius, x);
    lights.quad("#7eb5c9", p(2.24, -0.062), p(2.24, 0.062), p(2.19, 0.062), p(2.19, -0.062));
    const roof = (radius: number, x: number) => polar(a, 0.663, radius, x);
    shell.quad(graphite, roof(1.37, -0.013), roof(1.37, 0.013), roof(0.53, 0.013), roof(0.53, -0.013));
  }
  shaft(shell, lights);
  observationDeck(shell, lights);
  mast(shell, lights);
  return { shell: shell.build(), lights: lights.build() };
}

const tower = buildTower();

function TowerBeacon({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  const beacon = useRef<THREE.MeshBasicMaterial>(null);
  const halo = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!active) return;
    const pulse = reducedMotion
      ? 0.88
      : 0.5 + Math.max(0, Math.sin(clock.elapsedTime * 2.7)) * 0.5;
    if (beacon.current) beacon.current.opacity = pulse;
    if (halo.current) halo.current.opacity = pulse * 0.22;
  });

  return (
    <group position={[0, 12.68, 0]}>
      <mesh>
        <sphereGeometry args={[0.075, 8, 8]} />
        <meshBasicMaterial
          ref={beacon}
          color={"#ff665d"}
          opacity={0.9}
          transparent
          toneMapped={false}
        />
      </mesh>
      <mesh raycast={() => undefined}>
        <sphereGeometry args={[0.19, 10, 8]} />
        <meshBasicMaterial
          ref={halo}
          blending={THREE.AdditiveBlending}
          color={"#ff665d"}
          depthWrite={false}
          opacity={0.18}
          transparent
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function GlassElevator({ active, reducedMotion }: Props) {
  const car = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!car.current || !active || reducedMotion) return;
    const t = (clock.elapsedTime % 24) / 24;
    const progress = THREE.MathUtils.smoothstep(1 - Math.abs(2 * t - 1), 0.08, 0.92);
    const y = THREE.MathUtils.lerp(0.85, 7.36, progress);
    car.current.position.set(0, y, trackRadius(y) + 0.035);
  });
  return (
    <group ref={car} position={[0, 3.4, trackRadius(3.4) + 0.035]}>
      <mesh>
        <boxGeometry args={[0.119, 0.248, 0.072]} />
        <meshStandardMaterial color="#808e99" metalness={0.48} roughness={0.34} />
      </mesh>
      <mesh position-z={0.038}>
        <planeGeometry args={[0.096, 0.162]} />
        <meshBasicMaterial color="#ffce84" toneMapped={false} />
      </mesh>
    </group>
  );
}

function TowerEntrance() {
  const sign = useTexture("/cn-tower-entry.svg", (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  });
  return (
    <group position-z={1.75}>
      <mesh position-y={0.312}>
        <boxGeometry args={[0.78, 0.42, 0.36]} />
        <meshStandardMaterial color="#193748" emissive="#122b36" />
      </mesh>
      <mesh position={[0, 0.563, 0.13]}>
        <boxGeometry args={[1.067, 0.199, 0.434]} />
        <meshStandardMaterial color={graphite} />
      </mesh>
      <mesh position={[0, 0.563, 0.35]}>
        <planeGeometry args={[1.055, 0.195]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
      {[-0.188, 0.188].map((x) => (
        <mesh key={x} position={[x, 0.277, 0.184]}>
          <planeGeometry args={[0.316, 0.325]} />
          <meshBasicMaterial color="#bd9155" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export default function CNTowerDetailed({ active = true, reducedMotion = false }: Props) {
  return (
    <group>
      <mesh geometry={tower.shell} castShadow receiveShadow>
        <meshStandardMaterial vertexColors metalness={0.2} roughness={0.5} />
      </mesh>
      <mesh geometry={tower.lights}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <group rotation-y={ENTRY}>
        <GlassElevator active={active} reducedMotion={reducedMotion} />
        <TowerEntrance />
      </group>
      <pointLight color={cyan} decay={2} distance={8.5} intensity={6.4} position={[0, 8.15, 0]} />
      <TowerBeacon active={active} reducedMotion={reducedMotion} />
    </group>
  );
}
