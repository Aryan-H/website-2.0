"use client";

import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import { TransitPanels } from "./UnionArtwork";
import * as THREE from "three";

type Vec3 = [number, number, number];

type BoxItem = {
  position: Vec3;
  scale: Vec3;
  rotation?: Vec3;
  color?: string;
};

function Boxes({
  items,
  color,
  emissive,
  emissiveIntensity = 0,
  metalness = 0.2,
  roughness = 0.55,
  shadow = false,
  translucent = false,
}: {
  items: BoxItem[];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
  shadow?: boolean;
  translucent?: boolean;
}) {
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
    <instancedMesh ref={mesh} castShadow={shadow} args={[undefined, undefined, items.length]} raycast={() => undefined}>
      <boxGeometry />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={metalness}
        roughness={roughness}
        transparent={translucent}
        opacity={translucent ? 0.31 : 1}
        depthWrite={!translucent}
      />
    </instancedMesh>
  );
}

const CONDO_X = -1.8;
const TTC_X = 2;
const steel = "#839dac";
const silver = "#bed0d7";
const iron = "#263a4b";
const stone = "#afa99e";
const navy = "#122634";
const red = "#ba2332";

// The windows, reflections and LEDs share a single vertex-coloured surface.
class Panels {
  positions: number[] = [];
  colors: number[] = [];
  indices: number[] = [];

  quad(color: string, a: Vec3, b: Vec3, c: Vec3, d: Vec3) {
    const n = this.positions.length / 3;
    this.positions.push(...a, ...b, ...c, ...d);
    const tint = new THREE.Color(color);
    for (let i = 0; i < 4; i++) this.colors.push(tint.r, tint.g, tint.b);
    this.indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }

  build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    return geometry;
  }
}

// A rounded rectangle below the setbacks becomes a continuous oval above.
// Reuse the same divisions at the roof and each ledge to close every edge.
function auraTower(panels: Panels) {
  const count = 36;
  const tiers = [
    { y: 1.42, floors: 9, rx: 1.36, rz: 1.52, curve: 0.38 },
    { y: 5.2, floors: 5, rx: 1.22, rz: 1.39, curve: 0.52 },
    { y: 7.3, floors: 9, rx: 1.08, rz: 1.255, curve: 1 },
  ];
  function edge(tier: typeof tiers[number], i: number, y: number, offset = 0): Vec3 {
    const angle = i * Math.PI * 2 / count;
    const bend = (v: number) => Math.sign(v) * Math.abs(v) ** tier.curve;
    return [CONDO_X + bend(Math.sin(angle)) * (tier.rx + offset), y,
      bend(Math.cos(angle)) * (tier.rz + offset)];
  }
  const cool = ["#143854", "#164360", "#255b74", "#346b83", "#234d66", "#17324c"];
  const lit = ["#b87e55", "#fed8a0", "#80aac0", "#d6ae7e"];
  tiers.forEach((tier, index) => {
    const roof = tier.y + tier.floors * 0.42;
    const next = tiers[index + 1];
    for (let i = 0; i < count; i++) {
      const p = (t: number, y: number, offset = 0): Vec3 => {
        const a = edge(tier, i, y, offset);
        const b = edge(tier, i + 1, y, offset);
        return [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t];
      };
      const strip = (color: string, from: number, to: number, start = 0, end = 1, depth = 0) =>
        panels.quad(color, p(start, from, depth), p(end, from, depth), p(end, to, depth), p(start, to, depth));
      const a = p(0, 0);
      const b = p(1, 0);
      const bays = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.33);
      strip("#112b40", tier.y, roof);
      for (let j = 0; j < tier.floors; j++) {
        const y = tier.y + j * 0.42;
        strip(index === 2 ? "#35556b" : "#627c89", y, y + 0.035, 0, 1, 0.012);
        for (let k = 0; k < bays; k++) {
          const seed = (i * 31 + j * 13 + k * 17 + i * j + 7 * index + i * i * 5 + j * j * 7) % 61;
          const reflection = cool[(Math.floor(i / 2) + index + (seed % 4 === 0 ? 1 : 0)) % cool.length];
          const left = (k + 0.055) / bays;
          const right = (k + 0.945) / bays;
          strip(seed % 9 === 0 ? lit[seed % 4] : reflection, y + 0.065, y + 0.362, left, right, 0.006);
          if (seed % 5 === 0) strip("#112a3b", y + 0.27, y + 0.286, left, right, 0.014);
        }
      }
      if (next) {
        panels.quad("#456077", p(0, roof), p(1, roof), edge(next, i + 1, roof), edge(next, i, roof));
      } else {
        // Vary the lengths of the white bars independently around the crown.
        const length = [1.82, 0.92, 1.31, 2.45, 1.17, 0.62, 2.04, 1.52, 0.76][i % 9];
        strip("#4e829b", roof - length, roof, 0.33, 0.67, 0.02);
        strip("#d2f3ff", roof - length, roof, 0.42, 0.58, 0.026);
        strip("#a3cddb", roof - 0.04, roof, 0, 1, 0.03);
        const center: Vec3 = [CONDO_X, roof, 0];
        panels.quad("#526575", p(0, roof), p(1, roof), center, center);
      }
    }
  });
}

function buildBlock() {
  const panels = new Panels();
  const signs = new TransitPanels();
  const solids: BoxItem[] = [];
  const trim: BoxItem[] = [];
  const lights: BoxItem[] = [];
  const glass: BoxItem[] = [];
  const box = (position: Vec3, scale: Vec3, color: string, batch = trim, rotation?: Vec3) =>
    batch.push({ position, scale, color, rotation });
  const blue = "#5184a1";
  const amber = "#ffd094";
  box([0, 0.045, 0], [7.33, 0.09, 4.84], "#65737c");
  for (let i = 0; i < 12; i++) {
    box([0.17, 0.105, -2.2 + i * 0.4], [0.79, 0.031, 0.382], i % 2 ? stone : "#8b9499");
  }

  auraTower(panels);
  const x = CONDO_X;
  box([x, 0.75, 0], [3.1, 1.34, 3.8], navy, solids);
  // A simple interior core casts the tower shadow without drawing the window grid twice.
  box([x, 6.12, 0], [1.49, 9.48, 1.66], navy, solids);
  box([x, 11.115, 0], [1.1, 0.07, 1.38], steel);
  for (const s of [-1, 1]) {
    box([x + s * 0.287, 11.18, 0], [0.47, 0.12, 1.14], iron);
    for (let k = -3; k <= 3; k++) {
      box([x + s * 0.287, 11.25, k * 0.145], [0.39, 0.023, 0.064], steel);
    }
  }

  // Projecting balcony bands on the flat portions of the lower tower.
  for (let floor = 0; floor < 14; floor++) {
    const y = 1.42 + floor * 0.42;
    const mid = floor >= 9;
    const half = mid ? 0.77 : 1.03;
    const depth = mid ? 1.39 : 1.52;
    for (const s of [-1, 1]) {
      box([x, y, s * (depth + 0.063)], [half * 2, 0.052, 0.33], silver);
      box([x, y + 0.116, s * (depth + 0.204)], [half * 2, 0.18, 0.026], blue, glass);
      box([x, y + 0.21, s * (depth + 0.205)], [half * 2, 0.022, 0.03], steel);
      for (const dx of [-half, 0, half]) {
        box([x + dx, y + 0.116, s * (depth + 0.204)], [0.024, 0.19, 0.036], iron);
      }
    }
  }
  // Two levels of retail, limestone piers and a recessed residential lobby.
  for (const s of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      const u = x + i * 0.426;
      box([u, 0.74, s * 1.918], [0.39, 1.17, 0.036], i % 3 === 0 ? "#9b765c" : "#315776");
      box([u, 1.11, s * 1.94], [0.366, 0.24, 0.018], i % 2 ? "#48677c" : "#c38953");
      box([u, 1.295, s * 1.963], [0.34, 0.028, 0.015], amber, lights);
      box([x + s * 1.564, 0.74, i * 0.516], [0.04, 1.16, 0.47], i % 2 ? "#355570" : "#966e52");
      box([x + s * 1.616, 0.735, i * 0.516 + 0.24], [0.09, 1.24, 0.053], stone);
    }
    for (const y of [0.86, 1.376]) {
      box([x, y, s * 1.964], [3.24, 0.09, 0.103], stone);
      box([x + s * 1.582, y, 0], [0.09, 0.09, 3.88], stone);
    }
    for (const offset of [0.67, 1.51]) {
      box([x + offset * s, 0.733, 1.977], [0.11, 1.29, 0.125], stone);
    }
    // Stone display plinths behind the shop windows and a pair of street planters.
    for (const offset of [0.84, 1.28]) {
      box([x + s * offset, 0.696, 1.946], [0.386, 0.036, 0.025], iron);
      box([x + s * offset, 0.318, 1.947], [0.38, 0.047, 0.029], steel);
      box([x + s * offset, 0.727, 1.948], [0.32, 0.024, 0.022], amber, lights);
    }
    box([x + s * 1.145, 0.212, 2.185], [0.53, 0.235, 0.32], iron);
    box([x + s * 1.145, 0.325, 2.185], [0.55, 0.05, 0.35], stone);
    for (const dx of [-0.15, 0, 0.15]) {
      box([x + s * 1.145 + dx, 0.416, 2.185], [0.152, dx ? 0.175 : 0.25, 0.23], "#43765a");
    }
    box([x + s * 0.21, 0.48, 1.991], [0.38, 0.69, 0.055], "#265170");
    box([x + s * 0.06, 0.47, 2.034], [0.035, 0.27, 0.03], silver);
  }
  box([x, 0.91, 2.16], [1.7, 0.075, 0.48], silver);
  box([x, 0.885, 2.406], [1.63, 0.032, 0.022], amber, lights);
  signs.upright([0, 200, 1024, 208], [x, 1.125, 1.998], 1.35, 0.288);
  signs.upright([416, 419, 608, 158], [x + 1.68, 1.123, 0], 1.33, 0.33, Math.PI / 2);

  const t = TTC_X;
  // Glass subway pavilion. The rear wall carries the station name in tile.
  box([t, 0.744, -1.301], [2.56, 1.32, 1.25], stone, solids);
  box([t, 1.454, -1.301], [2.73, 0.12, 1.41], silver);
  for (const sx of [-1, 1]) {
    box([t + sx * 0.655, 0.79, -1.937], [1.07, 0.664, 0.04], iron);
    for (let j = 0; j < 7; j++) {
      box([t + sx * 0.655, 0.53 + j * 0.084, -1.967], [1.01, 0.035, 0.045], steel);
    }
    box([t + sx * 1.29, 0.357, 0.62], [0.026, 0.047, 2.59], red);
    box([t + sx * 1.23, 0.894, 0.62], [0.065, 0.036, 2.59], steel);
    box([t + sx * 0.559, 0.598, 1.963], [0.46, 0.89, 0.025], blue, glass);
    box([t + sx * 0.328, 0.598, 1.973], [0.038, 0.89, 0.038], silver);
    box([t + sx * 0.408, 0.558, 2.002], [0.029, 0.229, 0.044], silver);
  }
  box([t, 0.112, 0.68], [2.7, 0.044, 2.89], "#9c9689");
  for (let i = -4; i <= 4; i++) {
    box([t + i * 0.265, 0.694, -0.658], [0.256, 1.03, 0.05], "#dbd0b8");
  }
  signs.upright([416, 750, 608, 270], [t, 0.88, -0.615], 1.26, 0.55);
  signs.upright([416, 600, 608, 126], [t, 1.14, 0.54], 1.1, 0.22);
  box([t, 1.15, 0.508], [1.13, 0.255, 0.058], navy);
  for (const s of [-1, 1]) {
    box([t + s * 1.23, 0.325, 0.608], [0.124, 0.4, 2.6], stone);
    box([t + s * 1.23, 0.89, 0.61], [0.035, 0.77, 2.58], "#487997", glass);
    box([t + s * 1.234, 1.33, 0.659], [0.143, 0.143, 2.9], iron);
    box([t + s * 1.307, 1.35, 0.659], [0.021, 0.051, 2.92], red);
    box([t + s * 0.969, 1.271, 0.658], [0.067, 0.05, 2.78], "#ffebbc", lights);
    for (let i = 0; i < 6; i++) {
      box([t + s * 1.23, 0.72, -0.66 + i * 0.514], [0.084, 1.24, 0.067], steel);
    }
    box([t + s * 1.097, 0.694, 1.931], [0.33, 1.15, 0.18], iron);
    box([t + s * 1.098, 0.78, 2.032], [0.28, 0.51, 0.024], silver);
    signs.upright([0, 420, 400, 600], [t + s * 1.098, 0.78, 2.052], 0.252, 0.447);
    box([t + s * 0.82, 0.66, 1.945], [0.076, 1.1, 0.089], red);
    box([t + s * 0.82, 1.62, -1.3], [0.566, 0.21, 0.71], steel);
    for (let i = -2; i <= 2; i++) {
      box([t + s * 0.82, 1.732, -1.3 + i * 0.12], [0.47, 0.03, 0.057], iron);
    }
  }

  // Arched glazing and regularly spaced ribs above the fare hall.
  const steps = 12;
  const roof = (i: number, z: number): Vec3 => {
    const a = Math.PI * i / steps;
    return [t - 1.28 * Math.cos(a), 1.38 + 0.53 * Math.sin(a), z];
  };
  for (let i = 0; i < steps; i++) {
    const a = roof(i, 0);
    const b = roof(i + 1, 0);
    const slope = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const width = Math.hypot(b[1] - a[1], b[0] - a[0]);
    const cx = (a[0] + b[0]) / 2;
    const cy = (a[1] + b[1]) / 2;
    box([cx, cy, 0.64], [width, 0.026, 2.94], "#5194af", glass, [0, 0, slope]);
    for (let j = 0; j <= 5; j++) {
      box([cx, cy, -0.8 + j * 0.58], [width + 0.018, 0.056, 0.049], steel, trim, [0, 0, slope]);
    }
    if (i % 3 === 0) box([a[0], a[1], 0.64], [0.039, 0.04, 2.94], iron);
  }

  // Ticket readers, glazed paddle gates, tactile paving and route wayfinding.
  for (const dx of [-0.735, -0.245, 0.245, 0.735]) {
    box([t + dx, 0.345, 0.69], [0.134, 0.421, 0.58], silver);
    box([t + dx, 0.571, 0.69], [0.143, 0.046, 0.592], iron);
    box([t + dx, 0.601, 0.868], [0.079, 0.023, 0.105], "#52f0c3", lights);
    if (dx < 0.7) box([t + dx + 0.245, 0.462, 0.62], [0.345, 0.417, 0.024], blue, glass);
  }
  for (let i = -6; i <= 6; i++) box([t + i * 0.123, 0.14, 1.823], [0.107, 0.016, 0.143], "#efbd42");
  for (let j = 0; j < 7; j++) {
    box([t, 0.136, -0.46 + 0.35 * j], [2.36, 0.004, 0.013], steel);
  }
  box([t, 1.241, 2.043], [2.82, 0.326, 0.161], navy);
  box([t, 1.409, 2.05], [2.86, 0.044, 0.19], red);
  for (const s of [-1, 1]) {
    box([t + s * 1.034, 1.069, 2.043], [0.594, 0.037, 0.172], "#fff2d6", lights);
  }
  signs.upright([384, 0, 640, 192], [t, 1.244, 2.134], 1.02, 0.303);
  signs.upright([0, 0, 380, 192], [t, 1.681, 2.143], 0.952, 0.48);
  signs.upright([384, 0, 640, 192], [t + 1.299, 0.93, -1.286], 1.11, 0.333, Math.PI / 2);
  signs.upright([0, 0, 380, 192], [t + 1.299, 0.59, -1.286], 0.63, 0.32, Math.PI / 2);
  for (const z of [-1.57, -0.46, 0.65, 1.76]) {
    box([0.42, 0.293, z], [0.108, 0.428, 0.108], iron);
    box([0.42, 0.489, z], [0.114, 0.064, 0.114], amber, lights);
  }
  return { solids, trim, glass, lights, facade: panels.build(), signs: signs.build() };
}

const block = buildBlock();

export default function NeighbourApartmentTTC() {
  const signs = useTexture("/college-park-signs.svg", (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  });
  return (
    <group>
      <Boxes items={block.solids} color="#ffffff" shadow />
      <Boxes items={block.trim} color="#ffffff" />
      <Boxes items={block.glass} color="#66aec9" emissive="#174567" emissiveIntensity={0.46} translucent />
      <Boxes items={block.lights} color="#ffffff" emissive="#f9ddaf" emissiveIntensity={0.6} />
      <mesh geometry={block.facade} raycast={() => undefined}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <mesh geometry={block.signs} raycast={() => undefined}>
        <meshBasicMaterial map={signs} toneMapped={false} />
      </mesh>
    </group>
  );
}
