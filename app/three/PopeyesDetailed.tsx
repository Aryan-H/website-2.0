"use client";

import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";

type Block = [color: string, x: number, y: number, z: number, width: number, height: number, depth: number, pitch?: number];

const iron = "#253337";
const red = "#bb2823";
const sandstone = "#c8a47c";
const stucco = "#de8239";

// Batch the masonry, standing seams and other small architectural details.
function Blocks({ items, glow = "#000000" }: { items: Block[]; glow?: string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const part = new THREE.Object3D();
    const tint = new THREE.Color();
    items.forEach(([color, x, y, z, w, h, d, pitch = 0], index) => {
      part.position.set(x, y, z);
      part.rotation.x = pitch;
      part.scale.set(w, h, d);
      part.updateMatrix();
      mesh.setMatrixAt(index, part.matrix);
      mesh.setColorAt(index, tint.set(color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      <boxGeometry />
      <meshStandardMaterial roughness={0.83} emissive={glow} />
    </instancedMesh>
  );
}

const site: Block[] = [
  ["#343c40", 0, 0.05, 0, 7.36, 0.1, 4.9],
  ["#87847d", -1.03, 0.13, -0.1, 5.15, 0.08, 4.16],
  ["#a9a397", -1.03, 0.13, 2.19, 1.13, 0.08, 0.44],
];
for (let i = 0; i < 5; i++) {
  const z = -2.08 + i * 0.85;
  site.push(["#b5ac98", 2.58, 0.108, z, 1.68, 0.012, 0.03]);
  if (i < 4) site.push(["#a69983", 1.89, 0.15, z + 0.425, 0.1, 0.1, 0.54]);
}

const shell: Block[] = [
  [stucco, 0, 1.09, 0, 4.4, 1.84, 3],
  [stucco, 0, 1.94, 1.41, 3.8, 0.65, 0.22],
  [red, 0, 2.03, 0, 4.48, 0.066, 3.08],
  [red, 0, 2.28, 1.41, 3.9, 0.07, 0.29],
];
const roof: Block[] = [
  ["#41494a", 0, 2.065, 0, 4.22, 0.04, 2.83],
  [iron, -0.1, 2.12, -0.42, 2.6, 0.065, 0.12],
  [iron, 0.9, 2.12, -0.05, 0.12, 0.065, 0.8],
];
for (const x of [-1.24, -0.54, 0.9]) {
  const z = x > 0 ? 0.28 : -0.42;
  roof.push(["#879092", x, 2.19, z, 0.51, 0.23, 0.62]);
  for (let i = -3; i <= 3; i++) {
    roof.push([iron, x, 2.31, z + i * 0.069, 0.39, 0.02, 0.04]);
  }
}

// The front and the two return walls use the same storefront construction.
function facade(width: number, entrance: boolean) {
  const trim: Block[] = [];
  const awning: Block[] = [
    [red, 0, 1.52, 0.17, width, 0.065, 0.49, 0.64],
    ["#8d201e", 0, 1.36, 0.365, width, 0.09, 0.055],
    [red, 0, 0.52, 0.052, width, 0.046, 0.1],
  ];
  const seams = Math.round(width / 0.18);
  for (let i = 0; i <= seams; i++) {
    trim.push(["#75191b", width * (i / seams - 0.5), 1.548, 0.19, 0.023, 0.039, 0.49, 0.64]);
  }
  const stones = ["#947761", "#b09678", sandstone, "#856c57", "#a58560"];
  for (let row = 0; row < 4; row++) {
    const count = Math.round(width / 0.29) + row % 2;
    const step = width / count;
    for (let i = 0; i < count; i++) {
      trim.push([stones[(row * 2 + i * 3) % stones.length], (i + 0.5) * step - width / 2,
        0.21 + row * 0.084, 0.032, step - 0.009, 0.076, 0.064]);
    }
  }
  for (const y of [0.56, 1.31]) trim.push([iron, 0, y, 0.045, width, 0.044, 0.055]);
  for (let i = 0; i <= 4; i++) {
    trim.push([iron, (i / 4 - 0.5) * width * 0.96, 0.94, 0.045, 0.038, 0.77, 0.06]);
  }
  if (entrance) {
    trim.push([iron, 0, 0.75, 0.09, 0.72, 1.16, 0.065]);
    for (const side of [-1, 1]) {
      trim.push(["#2d5056", side * 0.167, 0.78, 0.131, 0.292, 1.01, 0.022]);
      trim.push(["#debc89", side * 0.065, 0.72, 0.16, 0.018, 0.26, 0.035]);
    }
    for (const x of [-1.14, 0, 1.14]) {
      trim.push([iron, x, 2.225, 0.15, 0.032, 0.035, 0.29]);
      trim.push([iron, x, 2.18, 0.28, 0.04, 0.1, 0.04]);
    }
  }
  return { trim, awning, width, entrance };
}

const front = facade(4.23, true);
const side = facade(2.77, false);
const rear: Block[] = [
  [iron, 1.1, 0.72, -1.53, 0.72, 1.1, 0.08],
  ["#747778", 1.1, 0.71, -1.58, 0.61, 1.02, 0.035],
  [iron, 1.31, 0.69, -1.62, 0.04, 0.12, 0.05],
  [iron, -1.87, 1.08, -1.55, 0.065, 1.88, 0.075],
  ...roof,
];

function Storefront({ face }: { face: ReturnType<typeof facade> }) {
  const [sign, windowArt] = useTexture(["/popeyes-sign.svg", "/popeyes-window.svg"]);
  useLayoutEffect(() => {
    for (const map of [sign, windowArt]) {
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      map.needsUpdate = true;
    }
  }, [sign, windowArt]);

  return (
    <group>
      <Blocks items={face.trim} />
      <Blocks items={face.awning} glow="#410909" />
      <mesh position={[0, 0.935, 0.025]}>
        <planeGeometry args={[face.width * 0.96, 0.76]} />
        <meshBasicMaterial map={windowArt} color="#bda992" toneMapped={false} />
      </mesh>
      <mesh position={[0, face.entrance ? 1.977 : 1.855, 0.047]}>
        <planeGeometry args={face.entrance ? [1.65, 0.516] : [0.96, 0.3]} />
        <meshBasicMaterial map={sign} color="#d6be9f" transparent toneMapped={false} />
      </mesh>
      {face.entrance && [-1.14, 0, 1.14].map((x) => (
        <group key={x} position={[x, 2.12, 0.28]}>
          <mesh>
            <cylinderGeometry args={[0.035, 0.085, 0.075, 12]} />
            <meshStandardMaterial color={iron} />
          </mesh>
          <mesh position-y={-0.04}>
            <cylinderGeometry args={[0.064, 0.064, 0.012, 12]} />
            <meshBasicMaterial color="#ce9762" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function PopeyesDetailed() {
  return (
    <group>
      <Blocks items={site} />
      <group position={[-1.03, 0, -0.26]}>
        <Blocks items={shell} glow="#431b06" />
        <Blocks items={rear} />
        <group position-z={1.5}>
          <Storefront face={front} />
        </group>
        {[-1, 1].map((direction) => (
          <group key={direction} position-x={direction * 2.2} rotation-y={direction * Math.PI / 2}>
            <Storefront face={side} />
          </group>
        ))}
      </group>
    </group>
  );
}
