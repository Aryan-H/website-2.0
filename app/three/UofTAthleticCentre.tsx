"use client";

import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as THREE from "three";

type Vec3 = [number, number, number];

type InstanceItem = {
  position: Vec3;
  scale: Vec3;
  rotation?: Vec3;
  color?: string;
};

function Instances({
  items,
  color,
  emissive,
  emissiveIntensity = 0,
  metalness = 0.08,
  roughness = 0.82,
  castShadow = false,
  foliage = false,
}: {
  items: InstanceItem[];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
  castShadow?: boolean;
  foliage?: boolean;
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
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, items.length]}
      raycast={() => undefined}
      castShadow={castShadow}
      receiveShadow
    >
      {foliage ? <icosahedronGeometry args={[1, 0]} /> : <boxGeometry />}
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={metalness}
        roughness={roughness}
      />
    </instancedMesh>
  );
}

const limestone = "#b9b7ac";
const concrete = "#a5a397";
const seam = "#797c75";
const steel = "#434d53";
const red = "#a92e32";
const iron = "#302d32";

function buildCentre() {
  const walls: InstanceItem[] = [];
  const trim: InstanceItem[] = [];
  const glazing: InstanceItem[] = [];
  const leaves: InstanceItem[] = [];
  const cladding: InstanceItem[] = [];
  const lamps: InstanceItem[] = [];
  const fins: THREE.BufferGeometry[] = [];
  const hoops: THREE.BufferGeometry[] = [];
  const box = (position: Vec3, scale: Vec3, color: string) => trim.push({ position, scale, color });

  box([0, 0.045, 0], [6.5, 0.09, 4.96], "#767e80");
  walls.push(
    { position: [-0.24, 0.61, -0.26], scale: [5.04, 1.05, 3.28], color: iron },
    { position: [0, 1.48, 0], scale: [5.56, 0.76, 3.92], color: concrete },
    { position: [-0.18, 2.24, -0.18], scale: [5.16, 0.76, 3.54], color: seam },
    { position: [0, 2.85, 0], scale: [6.08, 0.54, 4.36], color: limestone },
  );

  // Work in each street's local coordinates. Depth points out toward the
  // sidewalk and the same upper wall profile wraps the Harbord/Spadina corner.
  function elevation(side: boolean, span: number, depth: number, piers: number[]) {
    const point = (u: number, y: number, d: number): Vec3 => side ? [d, y, -u] : [u, y, d];
    function panel(u: number, y: number, d: number, w: number, h: number, t: number,
      color: string, batch = trim, pitch = 0) {
      batch.push({
        position: point(u, y, d), scale: side ? [t, h, w] : [w, h, t], color,
        rotation: side ? [0, 0, -pitch] : [pitch, 0, 0],
      });
    }

    // The folded metal cladding rises from a narrow flashing, then turns
    // vertical under the recessed red soffit.
    const pitch = -Math.atan2(0.39, 0.32);
    const width = span - 0.44;
    panel(0, 2.02, depth - 0.195, width, 0.51, 0.042, red, cladding, pitch);
    panel(0, 2.39, depth - 0.39, width, 0.44, 0.048, "#91252b", cladding);
    panel(0, 2.577, depth - 0.08, span, 0.024, 0.6, "#76242a");
    panel(0, 1.861, depth, span, 0.044, 0.075, "#d1d4d0");
    const ribs = Math.round(width / 0.087);
    for (let i = 1; i < ribs; i++) {
      const u = width * (i / ribs - 0.5);
      panel(u, 2.04, depth - 0.178, 0.016, 0.5, 0.018, "#ca4844", cladding, pitch);
      panel(u, 2.39, depth - 0.357, 0.016, 0.4, 0.022, "#bb3b3c", cladding);
    }
    const profile = new THREE.Shape();
    profile.moveTo(-0.48, 1.845);
    profile.lineTo(0.045, 1.845);
    profile.lineTo(-0.17, 2.22);
    profile.lineTo(-0.17, 2.59);
    profile.lineTo(-0.48, 2.59);
    profile.closePath();
    for (const u of piers) {
      const fin = new THREE.ExtrudeGeometry(profile, { depth: 0.15, bevelEnabled: false });
      fin.translate(0, 0, -0.075);
      if (!side) fin.rotateY(-Math.PI / 2);
      fin.translate(...point(u, 0, depth));
      fins.push(fin);
    }

    for (const y of [1.3, 1.49, 1.68]) panel(0, y, depth, span, 0.012, 0.01, seam);
    const fascia = side ? 3.04 : 2.18;
    for (const y of [2.76, 2.94]) panel(0, y, fascia, span + 0.44, 0.012, 0.01, "#888980");
    for (let u = -span / 2 + 0.78; u < span / 2; u += 0.82) {
      panel(u, 1.48, depth, 0.009, 0.75, 0.009, "#8e9089");
      panel(u, 2.85, fascia, 0.009, 0.53, 0.009, "#989a92");
    }

    // Deep rectangular openings with a continuous glazed lobby behind them.
    for (const u of piers) {
      panel(u, 0.595, depth - 0.29, 0.36, 1.02, 0.58, concrete, walls);
      for (const y of [0.35, 0.6, 0.85]) panel(u, y, depth, 0.36, 0.011, 0.012, seam);
    }
    for (let i = 1; i < piers.length; i++) {
      const center = (piers[i] + piers[i - 1]) / 2;
      const opening = piers[i] - piers[i - 1] - 0.36;
      const count = opening > 1.32 ? 6 : 4;
      const pane = opening / count;
      const glassDepth = depth - 0.45;
      panel(center, 0.59, glassDepth - 0.05, opening, 1, 0.08, iron);
      for (let j = 0; j < count; j++) {
        const u = center + (j + 0.5 - count / 2) * pane;
        panel(u, 0.51, glassDepth, pane - 0.024, 0.66, 0.032,
          j === 0 || j === count - 1 ? "#bc8351" : "#30617a", glazing);
        panel(u, 0.96, glassDepth, pane - 0.024, 0.16, 0.032, "#cfa275", glazing);
        panel(u, 0.5, glassDepth + 0.02, pane, 0.023, 0.02, steel);
      }
      for (const sign of [-1, 1]) {
        panel(center + sign * 0.042, 0.47, glassDepth + 0.044, 0.019, 0.18, 0.026, limestone);
      }
      panel(center, 1.078, depth - 0.18, opening * 0.67, 0.04, 0.11, "#ffe5b8", lamps);
      panel(center, 0.115, depth - 0.08, opening, 0.055, 0.85, "#929390");
    }
  }
  elevation(false, 5.56, 1.96, [-2.55, -1.01, 0.87, 2.42]);
  elevation(true, 3.92, 2.78, [-1.68, 0.08, 1.69]);

  // Close the corner piers and the two service elevations.
  for (const x of [-2.58, 2.58]) {
    for (const z of [-1.76, 1.76]) {
      walls.push({ position: [x, 1.33, z], scale: [0.39, 2.49, 0.39], color: concrete });
    }
  }
  box([-2.755, 0.6, 0], [0.05, 1.04, 3.9], concrete);
  box([0, 0.6, -1.935], [5.56, 1.04, 0.05], concrete);
  for (let i = 0; i < 8; i++) {
    const x = i * 0.65 - 2.3;
    box([x, 2.23, -1.967], [0.62, 0.64, 0.055], "#883134");
    box([x, 0.85, -1.967], [0.55, 0.21, 0.055], steel);
  }

  for (let i = -2; i <= 2; i++) {
    box([-2.785, 2.23, i * 0.625], [0.06, 0.64, 0.59], "#883134");
    box([-2.79, 0.77, i * 0.625], [0.045, 0.42, 0.48], steel);
    box([-2.81, 0.78, i * 0.625], [0.025, 0.34, 0.42], "#284458");
    box([-2.82, 1.015, i * 0.625], [0.12, 0.055, 0.52], limestone);
  }
  for (let i = 1; i < 8; i++) {
    box([-2.784, 0.09 + i * 0.22, 0], [0.012, 0.012, 3.9], seam);
    box([0, 0.09 + i * 0.22, -1.965], [5.56, 0.012, 0.012], seam);
  }
  box([-1.47, 0.52, -1.995], [0.79, 0.86, 0.08], steel);
  box([-1.47, 1.01, -2.058], [0.98, 0.085, 0.24], limestone);
  box([-1.47, 0.52, -2.04], [0.02, 0.86, 0.02], iron);

  // Parapet, standing seams and screened mechanical plant on the flat roof.
  box([0, 3.125, 0], [5.92, 0.026, 4.23], "#787e7f");
  for (const side of [-1, 1]) {
    box([0, 3.155, side * 2.15], [6.1, 0.08, 0.085], "#c5c5be");
    box([side * 3, 3.155, 0], [0.085, 0.08, 4.23], "#c5c5be");
  }
  for (let i = -5; i <= 5; i++) box([i * 0.53, 3.14, 0], [0.015, 0.014, 4.18], "#60696b");
  for (const x of [-1.85, -0.61, 1.47]) {
    box([x, 3.26, -0.92], [0.9, 0.24, 0.67], "#949997");
    box([x, 3.39, -0.92], [0.98, 0.04, 0.74], "#adb2af");
    for (let j = -2; j <= 2; j++) {
      box([x + j * 0.148, 3.416, -0.92], [0.084, 0.016, 0.5], steel);
    }
  }
  box([-1.23, 3.2, -0.92], [0.4, 0.11, 0.24], steel);

  // Cycle stands, low planting beds and pedestrian rails at street level.
  for (let i = 0; i < 5; i++) {
    hoops.push(new THREE.TorusGeometry(0.145, 0.017, 5, 14, Math.PI)
      .rotateY(Math.PI / 2).translate(-2.42 + i * 0.22, 0.105, 2.26));
  }
  for (const x of [1.97, 2.81]) {
    box([x, 0.21, 2.21], [0.82, 0.24, 0.37], "#868881");
    box([x, 0.36, 2.21], [0.74, 0.16, 0.3], "#315242");
    for (let i = -1; i <= 1; i++) box([x + i * 0.23, 0.46, 2.21], [0.22, i ? 0.12 : 0.19, 0.25], "#406849");
  }
  for (const x of [-0.72, 0.57]) {
    for (const z of [1.87, 2.34]) box([x, 0.29, z], [0.031, 0.37, 0.031], steel);
    for (const y of [0.31, 0.47]) box([x, y, 2.105], [0.031, 0.03, 0.51], steel);
  }
  // Narrow street trees leave the red bays and the corner address exposed.
  for (const [x, z, height, autumn] of [[-2.91, 2.15, 1.36, true], [3.03, -1.65, 1.56, false]] as const) {
    box([x, 0.106, z], [0.42, 0.04, 0.44], steel);
    box([x, 0.65, z], [0.068, 1.1, 0.068], "#684631");
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      leaves.push({
        position: [x + Math.cos(a) * 0.125, height + (i - 3) * 0.113, z + Math.sin(a) * 0.135],
        scale: autumn ? [0.28, 0.32, 0.29] : [0.2, 0.375, 0.25],
        color: autumn ? (i % 2 ? "#cd772e" : "#dfa434") : (i % 2 ? "#325342" : "#477052"),
      });
    }
  }
  return { walls, trim, glazing, lamps, leaves, cladding, fins: mergeGeometries(fins), hoops: mergeGeometries(hoops) };
}

function signGeometry() {
  const signs: THREE.BufferGeometry[] = [];
  function sign(position: Vec3, width: number, height: number, crop: [number, number, number, number], side = false) {
    const plane = new THREE.PlaneGeometry(width, height);
    const [left, top, w, h] = crop;
    const uv = plane.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (left + uv.getX(i) * w) / 1024, 1 - (top + (1 - uv.getY(i)) * h) / 1024);
    }
    if (side) plane.rotateY(Math.PI / 2);
    signs.push(plane.translate(...position));
  }
  sign([2.035, 1.672, 1.976], 1.2, 0.27, [0, 0, 1024, 234]);
  sign([-0.04, 1.34, 1.978], 1.46, 0.222, [2, 242, 1020, 156]);
  sign([2.42, 1.047, 1.997], 0.35, 0.89, [2, 414, 236, 608]);
  sign([-1.01, 0.945, 1.995], 0.34, 0.87, [258, 414, 236, 608]);
  sign([2.795, 1.308, 0.82], 1.33, 0.21, [2, 242, 1020, 156], true);
  sign([2.795, 1.598, 1.17], 0.95, 0.21, [514, 414, 508, 108], true);
  return mergeGeometries(signs);
}

const ac = buildCentre();
const signs = signGeometry();

export default function UofTAthleticCentre() {
  const sign = useTexture("/uoft-athletic-centre-sign.svg", (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  });

  return (
    <group>
      <Instances items={ac.walls} color="#ffffff" castShadow />
      <Instances items={ac.trim} color="#ffffff" />
      <Instances items={ac.leaves} color="#ffffff" foliage />
      <Instances items={ac.cladding} color="#ffffff" emissive="#8b1b1b" emissiveIntensity={0.19} />
      <Instances items={ac.glazing} color="#ffffff" emissive="#a76b3a" emissiveIntensity={0.24} roughness={0.24} />
      <Instances items={ac.lamps} color="#ffffff" emissive="#ffca83" emissiveIntensity={1.05} />
      <mesh geometry={ac.fins} receiveShadow raycast={() => undefined}>
        <meshStandardMaterial color={limestone} roughness={0.87} />
      </mesh>
      <mesh geometry={ac.hoops} raycast={() => undefined}>
        <meshStandardMaterial color="#8a989f" metalness={0.58} roughness={0.42} />
      </mesh>
      <mesh geometry={signs} raycast={() => undefined}>
        <meshBasicMaterial map={sign} alphaTest={0.45} color="#ced7e1" toneMapped={false} />
      </mesh>
    </group>
  );
}
