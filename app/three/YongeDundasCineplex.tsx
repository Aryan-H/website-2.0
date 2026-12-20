"use client";

import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";

type Vec3 = [number, number, number];

type InstanceItem = {
  position: Vec3;
  scale: Vec3;
  rotation?: Vec3;
  color?: string;
};

function BoxInstances({ items, unlit = false }: { items: InstanceItem[]; unlit?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const helper = new THREE.Object3D();
    items.forEach((item, index) => {
      helper.position.set(...item.position);
      helper.rotation.set(...(item.rotation ?? [0, 0, 0]));
      helper.scale.set(...item.scale);
      helper.updateMatrix();
      mesh.current?.setMatrixAt(index, helper.matrix);
      if (item.color) mesh.current?.setColorAt(index, new THREE.Color(item.color));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [items]);

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, items.length]}
      raycast={() => undefined}
    >
      <boxGeometry />
      {unlit ? <meshBasicMaterial toneMapped={false} /> : (
        <meshStandardMaterial metalness={0.35} roughness={0.46} />
      )}
    </instancedMesh>
  );
}

// Distances along the facade start at the west end of Dundas, round the
// southeast corner and continue north along Yonge. All trim follows this path.
const FRONT = 4.3;
const RADIUS = 1.15;
const TURN = RADIUS * Math.PI / 2;
const SIDE = FRONT + TURN;
const LENGTH = SIDE + 2.8;

function facade(s: number, offset: number) {
  const angle = THREE.MathUtils.clamp((s - FRONT) / RADIUS, 0, Math.PI / 2);
  return {
    x: 1.5 + Math.min(0, s - FRONT) + Math.sin(angle) * (RADIUS + offset),
    z: 0.75 - Math.max(0, s - SIDE) + Math.cos(angle) * (RADIUS + offset),
    angle,
  };
}

type Tile = [x: number, y: number, width: number, height: number];
const cinema: Tile = [1536, 768, 512, 512];
const foyer: Tile = [512, 1536, 768, 256];
const steel = "#80919f";
const graphite = "#273442";

function buildCorner() {
  const structure: InstanceItem[] = [];
  const lights: InstanceItem[] = [];
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  function box(color: string, position: Vec3, scale: Vec3, angle = 0, lit = false) {
    (lit ? lights : structure).push({ position, scale, rotation: [0, angle, 0], color });
  }

  function trim(s: number, y: number, offset: number, scale: Vec3, color: string, lit = false) {
    const { x, z, angle } = facade(s, offset);
    box(color, [x, y, z], scale, angle, lit);
  }

  // Pack every display into one mesh. Subdivide only where the image bends.
  function display(tile: Tile, start: number, width: number, y: number, height: number, offset: number) {
    const [left, top, w, h] = tile;
    const steps = start < SIDE && start + width > FRONT ? 32 : 1;
    for (let i = 0; i <= steps; i++) {
      const { x, z } = facade(start + width * i / steps, offset);
      const index = positions.length / 3;
      positions.push(x, y - height / 2, z, x, y + height / 2, z);
      const u = (left + 2 + (w - 4) * i / steps) / 2048;
      uvs.push(u, 1 - (top + h - 2) / 2048, u, 1 - (top + 2) / 2048);
      if (i) indices.push(index - 2, index, index + 1, index - 2, index + 1, index - 1);
    }
  }

  // Two intersecting wings leave the actual curved corner clear.
  box("#58626c", [0, 0.055, 0], [6.38, 0.11, 4.83]);
  box(graphite, [-0.65, 1.27, -0.11], [4.3, 2.34, 3.82]);
  box(graphite, [2.025, 1.27, -0.635], [1.05, 2.34, 2.77]);
  box("#465362", [-0.65, 2.445, -0.06], [4.3, 0.07, 3.92]);
  box("#465362", [2.075, 2.445, -0.635], [1.15, 0.07, 2.77]);

  const sections = [
    { start: 0, width: FRONT, bays: 14 },
    { start: FRONT, width: TURN, bays: 9 },
    { start: SIDE, width: 2.8, bays: 9 },
  ];
  for (const { start, width, bays } of sections) {
    const step = width / bays;
    const curved = start === FRONT;
    display(foyer, start, width / 2, 0.395, 0.53, 0.008);
    display(foyer, start + width / 2, width / 2, 0.395, 0.53, 0.008);
    for (let i = 0; i < bays; i++) {
      const s = start + (i + 0.5) * step;
      const span = step + 0.012;
      trim(s, 1.28, -0.091, [span, 2.34, 0.17], "#1b3142");
      for (let floor = 0; floor < 3; floor++) {
        const y = 1.05 + floor * 0.505;
        const warm = (i * 7 + floor * 3) % 9 < 3;
        const panes = ["#183646", "#23404e", "#122739", "#27465b"];
        trim(s, y, 0.006, [span, 0.465, 0.018], warm ? "#865d40" : panes[(i + floor) % 4], true);
        trim(s, y + 0.15, 0.02, [step * 0.68, 0.017, 0.012], warm ? "#f2c38a" : "#507080", true);
        trim(s, y - 0.04, 0.024, [span, 0.021, 0.032], graphite);
      }
      trim(s - step / 2, 1.31, 0.04, [0.031, 2.4, 0.054], steel);
      for (const y of [0.72, 1.3, 1.81, 2.39]) {
        trim(s, y, 0.037, [span * (curved ? 1.08 : 1), 0.078, 0.098], steel);
      }
      // Steel outriggers and a continuous violet edge below the glass canopy.
      trim(s, 0.733, 0.208, [span * (curved ? 1.3 : 1), 0.055, 0.41], "#56768a");
      trim(s, 0.763, 0.396, [span * (curved ? 1.4 : 1), 0.009, 0.023], "#8566c2", true);
      trim(s - step / 2, 0.768, 0.205, [0.018, 0.017, 0.41], steel);
      trim(s, 0.698, 0.405, [span * (curved ? 1.4 : 1), 0.022, 0.026], "#9674da", true);
      trim(s - step / 2, 0.689, 0.2, [0.027, 0.043, 0.42], steel);
      trim(s, 0.693, 0.21, [0.033, 0.015, 0.28], "#dab6fc", true);
      if (i % 2 === 0) trim(s, 0.354, 0.065, [0.018, 0.124, 0.034], "#c3cbd2");
      trim(s, 2.5, 0.01, [span, 0.13, 0.12], "#718190");
      trim(s, 2.62, 0.017, [0.018, 0.15, 0.025], steel);
      trim(s, 2.7, 0.017, [span, 0.024, 0.035], steel);
    }
  }

  // The corner marquee and its cinema screen have a segmented steel backing.
  for (let i = 0; i < 24; i++) {
    const s = FRONT + TURN * (i + 0.5) / 24;
    trim(s, 3.47, -0.04, [0.092, 1.86, 0.19], graphite);
    for (const y of [2.59, 4.35]) trim(s, y, 0.078, [0.091, 0.056, 0.09], steel);
    trim(s, 4.394, 0.04, [0.092, 0.018, 0.12], "#7196c9", true);
  }
  display([0, 0, 1024, 768], FRONT, TURN, 3.47, 1.69, 0.079);
  display(cinema, FRONT + 0.34, TURN - 0.68, 2.215, 0.52, 0.105);
  display([512, 1280, 512, 128], FRONT + 0.045, TURN - 0.09, 1.688, 0.33, 0.099);
  display([1536, 1792, 512, 128], FRONT + 0.34, TURN - 0.68, 1.01, 0.246, 0.101);

  function board(tile: Tile, start: number, width: number, y: number, height: number, offset = 0.135) {
    const s = start + width / 2;
    trim(s, y, offset - 0.09, [width + 0.076, height + 0.076, 0.16], steel);
    trim(s, y, offset - 0.019, [width + 0.042, height + 0.042, 0.03], graphite);
    display(tile, start, width, y, height, offset);
  }

  board([512, 768, 1024, 512], 0.08, 2.69, 3.063, 1.27);
  board([0, 768, 512, 1024], 2.91, 1.27, 3.03, 2.65);
  board([1024, 0, 1024, 768], SIDE + 0.08, 2.62, 3.24, 1.94);
  board([1024, 1280, 512, 128], 0.13, 1.53, 2.127, 0.356);
  board([1536, 1280, 512, 128], 1.8, 0.99, 2.127, 0.25);
  board([1536, 1408, 512, 128], 0.18, 1.25, 1.506, 0.283);
  board([1024, 1408, 512, 128], 1.68, 1.1, 1.506, 0.283);
  board([0, 1920, 1024, 128], 0.74, 2.01, 0.969, 0.254);
  board([1024, 1792, 512, 128], SIDE + 0.15, 1.45, 1.875, 0.37);
  board([512, 1408, 512, 128], SIDE + 1.74, 0.89, 1.875, 0.29);
  board([1024, 1920, 1024, 128], SIDE + 0.29, 2.21, 1.015, 0.26);

  // Roof trusses behind the screens, ventilation grilles and service ducts.
  for (const s of [0.1, 1.39, 2.71, 3.04, 4.1, FRONT + TURN * 0.5, SIDE + 0.16, SIDE + 2.58]) {
    const top = s < 2.8 ? 3.65 : 4.15;
    trim(s, (top + 2.39) / 2, -0.18, [0.096, top - 2.39, 0.13], steel);
    for (const y of [2.8, top - 0.15]) trim(s, y, -0.084, [0.055, 0.073, 0.34], steel);
  }
  for (const x of [-2.23, -1.46, -0.69, 0.08]) {
    box("#62717b", [x, 2.628, -1.02], [0.61, 0.29, 0.91]);
    for (let i = 0; i < 9; i++) {
      box(graphite, [x, 2.784, -1.36 + i * 0.084], [0.51, 0.028, 0.044]);
    }
    box(steel, [x, 2.56, -0.26], [0.17, 0.16, 0.63]);
  }
  box("#778690", [-0.8, 2.58, 0.12], [3.65, 0.2, 0.24]);

  // Continue the architecture on the quieter service elevations.
  for (let i = 0; i < 17; i++) {
    const x = -2.63 + i * 0.31;
    box(steel, [x, 1.29, -2.029], [0.035, 2.29, 0.035]);
    for (const y of [0.6, 1.46, 2.04]) {
      box((i + y) % 5 < 1 ? "#705340" : "#1f3a4a", [x + 0.15, y, -2.025], [0.24, 0.37, 0.018], 0, true);
    }
  }
  for (let i = 0; i < 11; i++) {
    const z = -1.8 + i * 0.33;
    box(steel, [-2.817, 1.29, z], [0.038, 2.29, 0.043]);
    box("#204359", [-2.81, 1.51, z + 0.16], [0.016, 1.45, 0.26], 0, true);
  }

  // Intersection blades, amber signal housings and sidewalk bollards.
  for (const [i, s] of [3.81, SIDE + 0.56].entries()) {
    const lift = i === 1 ? 0.26 : 0;
    trim(s, 0.846 + lift / 2, 0.484, [0.038, 1.48 + lift, 0.038], steel);
    trim(s, 1.52 + lift, 0.484, [0.66, 0.037, 0.043], steel);
    const signStart = i === 0 ? s - 0.52 : s + 0.025;
    board([i * 512, 1792, 512, 128], signStart, 0.49, 1.39 + lift, 0.112, 0.528);
    const signal = s + (i === 0 ? 0.235 : -0.235);
    trim(signal, 1.342 + lift, 0.493, [0.139, 0.338, 0.089], "#eba231");
    for (let lamp = 0; lamp < 3; lamp++) {
      const y = 1.442 + lift - lamp * 0.1;
      trim(signal, y, 0.543, [0.092, 0.091, 0.029], "#10141c");
      trim(signal, y, 0.561, [0.055, 0.053, 0.016],
        lamp === i * 2 ? (i ? "#65edb7" : "#ff4536") : "#28252a", true);
    }
  }
  for (const s of [0.2, 0.94, 1.68, 2.42, 3.16, SIDE + 1.3, SIDE + 2.02, LENGTH - 0.08]) {
    trim(s, 0.233, 0.457, [0.051, 0.25, 0.051], graphite);
    trim(s, 0.325, 0.457, [0.054, 0.027, 0.054], "#d7bc87", true);
  }

  return {
    structure, lights,
    vertices: new Float32Array(positions),
    coords: new Float32Array(uvs),
    triangles: new Uint16Array(indices),
  };
}

const corner = buildCorner();

export default function YongeDundasCineplex() {
  const artwork = useTexture("/yonge-dundas.svg", (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  });

  return (
    <group>
      <BoxInstances items={corner.structure} />
      <BoxInstances items={corner.lights} unlit />
      <mesh position={[1.5, 2.445, 0.75]}>
        <cylinderGeometry args={[RADIUS, RADIUS, 0.07, 32, 1, false, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#465362" metalness={0.35} roughness={0.46} />
      </mesh>
      <mesh>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[corner.vertices, 3]} />
          <bufferAttribute attach="attributes-uv" args={[corner.coords, 2]} />
          <bufferAttribute attach="index" args={[corner.triangles, 1]} />
        </bufferGeometry>
        <meshBasicMaterial map={artwork} color="#c6cede" toneMapped={false} />
      </mesh>
    </group>
  );
}
