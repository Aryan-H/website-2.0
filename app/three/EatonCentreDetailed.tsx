"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

type Vec3 = [number, number, number];

type InstanceItem = {
  position: Vec3;
  scale: Vec3;
  rotation?: Vec3;
  color?: string;
};

const COLORS = {
  glass: "#3d7186",
  steel: "#8da2ad",
  steelDark: "#334852",
  facade: "#d0d2cd",
  facadeDark: "#555f64",
  pavement: "#6a7375",
};

// The mall spans the original block and the block immediately east of it.
// Keeping the main entrance at x=0 preserves the route arrival point while
// the galleria extends into the newly joined block.
const MALL_CENTER_X = 4.5;
const MALL_PARCEL_WIDTH = 16;
const MALL_BODY_WIDTH = 15.55;
const MALL_ROOF_LENGTH = 15;
const SECONDARY_ENTRANCE_X = 8.4;

function BoxInstances({
  items,
  color,
  unlit = false,
  metalness = 0.12,
  roughness = 0.72,
}: {
  items: InstanceItem[];
  color: string;
  unlit?: boolean;
  metalness?: number;
  roughness?: number;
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
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} raycast={() => undefined}>
      <boxGeometry />
      {unlit ? <meshBasicMaterial color={color} toneMapped={false} /> : (
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      )}
    </instancedMesh>
  );
}

function SphereInstances({ items }: { items: InstanceItem[] }) {
  const mesh = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const helper = new THREE.Object3D();
    items.forEach((item, index) => {
      helper.position.set(...item.position);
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
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} raycast={() => undefined}>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color="#ffffff" roughness={0.94} emissive="#081a12" />
    </instancedMesh>
  );
}

function RoofRibs() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const rib = new THREE.Object3D();
    rib.rotation.y = Math.PI / 2;
    for (let i = 0; i <= 40; i++) {
      rib.position.set(-3 + i * 0.375, 1.96, 0);
      rib.scale.set(1, 1, i % 4 === 0 ? 2 : 0.65);
      rib.updateMatrix();
      mesh.setMatrixAt(i, rib.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 41]}>
      <torusGeometry args={[1.5, 0.021, 6, 40, Math.PI]} />
      <meshStandardMaterial color="#adc4cc" metalness={0.47} roughness={0.36} emissive="#112432" />
    </instancedMesh>
  );
}

function EndWindows() {
  return (
    <group>
      {[-1, 1].map((end) => (
        <group key={end} position={[MALL_CENTER_X + end * 7.544, 1.96, 0]} rotation-y={end * Math.PI / 2}>
          <mesh>
            <circleGeometry args={[1.5, 40, 0, Math.PI]} />
            <meshPhysicalMaterial
              color={COLORS.glass} metalness={0.18} roughness={0.17}
              transparent opacity={0.39} side={THREE.DoubleSide} depthWrite={false}
            />
          </mesh>
          {[0.61, 1.05, 1.476].map((radius) => (
            <mesh key={radius} position-z={0.055}>
              <torusGeometry args={[radius, 0.024, 6, 40, Math.PI]} />
              <meshStandardMaterial color={COLORS.steel} emissive="#204051" metalness={0.45} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function GalleriaRoof() {
  const purlins = useMemo<InstanceItem[]>(
    () =>
      Array.from({ length: 11 }, (_, index) => {
        const angle = 0.16 + index * ((Math.PI - 0.32) / 10);
        return {
          position: [MALL_CENTER_X, 1.96 + Math.sin(angle) * 1.5, -Math.cos(angle) * 1.5] as Vec3,
          scale: [MALL_ROOF_LENGTH + 0.06, 0.024, 0.024] as Vec3,
        };
      }),
    [],
  );

  return (
    <group>
      <mesh position={[MALL_CENTER_X, 1.96, 0]} rotation-z={Math.PI / 2} raycast={() => undefined}>
        <cylinderGeometry args={[1.5, 1.5, MALL_ROOF_LENGTH, 32, 1, true, 0, Math.PI]} />
        <meshPhysicalMaterial
          clearcoat={0.8}
          clearcoatRoughness={0.12}
          color={COLORS.glass}
          depthWrite={false}
          metalness={0.16}
          opacity={0.35}
          roughness={0.13}
          side={THREE.DoubleSide}
          transparent
        />
      </mesh>
      <RoofRibs />
      <BoxInstances items={purlins} color={COLORS.steel} metalness={0.72} roughness={0.32} />
      <mesh position={[MALL_CENTER_X, 1.97, 1.51]} raycast={() => undefined}>
        <boxGeometry args={[MALL_ROOF_LENGTH + 0.12, 0.08, 0.1]} />
        <meshStandardMaterial color={COLORS.steelDark} metalness={0.68} roughness={0.38} />
      </mesh>
      <mesh position={[MALL_CENTER_X, 1.97, -1.51]} raycast={() => undefined}>
        <boxGeometry args={[MALL_ROOF_LENGTH + 0.12, 0.08, 0.1]} />
        <meshStandardMaterial color={COLORS.steelDark} metalness={0.68} roughness={0.38} />
      </mesh>
    </group>
  );
}

// The complete set of shop windows, upper galleries and signs shares one texture.
type Tile = [left: number, top: number, width: number, height: number];
const gallery: Tile = [0, 1536, 1024, 256];
const sign: Tile = [0, 1792, 1024, 256];
const lobby: Tile = [1024, 1536, 1024, 512];
const dark = "#293c49";
const silver = "#a2b3b8";
const bronze = "#947658";
const ice = "#82c7db";
const gold = "#edba76";

function buildMallDetails() {
  const structure: InstanceItem[] = [];
  const lights: InstanceItem[] = [];
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  function box(color: string, position: Vec3, scale: Vec3, rotation?: Vec3) {
    structure.push({ color, position, scale, rotation });
  }
  function glow(color: string, position: Vec3, scale: Vec3, rotation?: Vec3) {
    lights.push({ color, position, scale, rotation });
  }
  function panel(tile: Tile, center: Vec3, width: number, height: number, yaw = 0) {
    const [x, y, z] = center;
    const [left, top, w, h] = tile;
    const base = positions.length / 3;
    for (const v of [-1, 1]) {
      for (const u of [-1, 1]) {
        const dx = u * width / 2;
        positions.push(x + dx * Math.cos(yaw), y + v * height / 2, z - dx * Math.sin(yaw));
        uvs.push((left + w / 2 + u * (w / 2 - 2)) / 2048, 1 - (top + h / 2 - v * (h / 2 - 2)) / 2048);
      }
    }
    indices.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
  }

  // Unequal bays leave the two original arrival points clear.
  const bays = [[-3.12, -1], [1, 3.15], [3.15, 5.32], [5.32, 7.4], [9.4, 10.8], [10.8, 12.12]];
  bays.forEach(([a, b], i) => {
    const x = (a + b) / 2;
    const w = b - a;
    const tile: Tile = [(i % 2) * 1024, Math.floor(i / 2) * 512, 1024, 512];
    panel(tile, [x, 0.585, 2.24], w - 0.085, 0.92);
    // Recessed glazing, projecting fascias and metal door pulls.
    box(dark, [x, 0.6, 2.205], [w, 1, 0.055]);
    box(silver, [x, 1.082, 2.286], [w, 0.056, 0.2]);
    glow(i % 2 ? ice : gold, [x, 1.054, 2.361], [w - 0.07, 0.017, 0.02]);
    for (const side of [-1, 1]) {
      box(dark, [x + side * w * 0.1, 0.409, 2.255], [0.025, 0.58, 0.034]);
      box(silver, [x + side * 0.041, 0.372, 2.275], [0.013, 0.12, 0.032]);
      box(dark, [x + side * w * 0.285, 0.445, 2.256], [0.021, 0.65, 0.043]);
    }
    for (const edge of [a, b]) {
      box("#92999a", [edge, 1.134, 2.23], [0.092, 2.05, 0.15]);
      box(bronze, [edge, 1.05, 2.313], [0.044, 1.83, 0.026]);
      glow(gold, [edge, 1.87, 2.336], [0.031, 0.23, 0.014]);
    }
  });

  // Both street elevations have upper shop galleries and louvered roof edges.
  for (const side of [-1, 1]) {
    const yaw = side > 0 ? 0 : Math.PI;
    for (let i = 0; i < 10; i++) {
      const x = -2.34 + i * 1.52;
      const upper = i % 3 === 1 ? lobby : gallery;
      panel(upper, [x, 1.523, side * 2.211], 1.52, 0.664, yaw);
      if (i % 3 === 1) {
        for (const dx of [-0.57, -0.19, 0.19, 0.57]) {
          box(bronze, [x + dx, 1.43, side * 2.235], [0.185, 0.057, 0.049]);
          glow(gold, [x + dx, 1.748, side * 2.227], [0.092, 0.034, 0.019]);
        }
      }
      if (side < 0) panel(i % 3 === 0 ? lobby : gallery, [x, 0.6, -2.212], 1.52, 0.91, yaw);
      for (let j = 0; j < 4; j++) {
        const post = x - 0.76 + j * 0.38;
        box(dark, [post, 1.529, side * 2.235], [0.03, 0.724, 0.048]);
        if (side < 0) box(silver, [post, 0.63, -2.237], [0.043, 0.98, 0.054]);
      }
      box("#879598", [x, 1.994, side * 2.208], [1.49, 0.2, 0.08]);
      for (const y of [1.933, 1.997, 2.061]) {
        box(dark, [x, y, side * 2.253], [1.41, 0.029, 0.029]);
      }
      box("#697981", [x, 2.243, side * 1.878], [1.5, 0.05, 0.567]);
      box(silver, [x, 2.292, side * 1.594], [0.055, 0.17, 0.082]);
    }
    for (const y of [1.13, 1.64, 1.866, 2.154]) {
      box(dark, [MALL_CENTER_X, y, side * 2.239], [15.33, 0.048, 0.082]);
    }
    glow("#6f9cb1", [MALL_CENTER_X, 2.198, side * 2.223], [15.34, 0.017, 0.034]);
    box(silver, [MALL_CENTER_X, 2.377, side * 1.594], [15.18, 0.028, 0.04]);
    box("#d1c0a8", [MALL_CENTER_X, 1.943, side * 1.175], [14.98, 0.052, 0.48]);
    glow("#dfa465", [MALL_CENTER_X, 1.977, side * 0.94], [14.96, 0.035, 0.047]);
  }
  panel(sign, [4.5, 1.56, -2.32], 2.5, 0.625, Math.PI);
  box(dark, [4.5, 1.56, -2.27], [2.58, 0.72, 0.096]);

  for (const x of [0, SECONDARY_ENTRANCE_X]) {
    box(dark, [x, 1.238, 2.274], [1.994, 2.25, 0.144]);
    panel(lobby, [x, 0.89, 2.355], 1.83, 1.52);
    panel(sign, [x, 2.037, 2.382], 1.874, 0.468);
    box("#125277", [x, 2.04, 2.345], [1.963, 0.56, 0.065]);
    for (let i = -3; i <= 3; i++) {
      const post = x + i * 0.294;
      box(silver, [post, 0.9, 2.381], [0.026, 1.547, 0.041]);
      box(COLORS.steelDark, [post, 1.29, 2.51], [0.032, 0.049, 0.396]);
      if (i % 2) {
        box(bronze, [post, 0.421, 2.405], [0.091, 0.017, 0.043]);
        glow(gold, [post, 1.245, 2.59], [0.065, 0.02, 0.069]);
      }
    }
    for (const y of [0.795, 1.096, 1.645]) box(dark, [x, y, 2.389], [1.85, 0.04, 0.065]);
    box("#49798c", [x, 1.275, 2.514], [1.99, 0.04, 0.38]);
    glow(ice, [x, 1.27, 2.708], [2, 0.027, 0.023]);
    for (const side of [-1, 1]) {
      box(silver, [x + side * 0.96, 1.25, 2.37], [0.114, 2.302, 0.187]);
      glow(ice, [x + side * 0.96, 1.297, 2.469], [0.024, 2.155, 0.017]);
      box(dark, [x + side * 0.81, 1.474, 2.527], [0.027, 0.464, 0.027], [-0.68, 0, 0]);
    }
  }

  // Radial trusses and doors close both ends of the barrel vault.
  for (const end of [-1, 1]) {
    const x = MALL_CENTER_X + end * (MALL_ROOF_LENGTH / 2 + 0.044);
    const yaw = end * Math.PI / 2;
    panel(lobby, [x + end * 0.263, 0.99, 0], 2.93, 1.755, yaw);
    panel(sign, [x + end * 0.325, 1.774, 0], 1.86, 0.465, yaw);
    box(dark, [x + end * 0.289, 1.774, 0], [0.065, 0.55, 1.96]);
    for (let j = -5; j <= 5; j++) {
      box(COLORS.steelDark, [x + end * 0.28, 1, j * 0.29], [0.032, 1.81, 0.025]);
      const angle = j * Math.PI / 10;
      box(silver, [x + end * 0.035, 1.96 + 0.75 * Math.cos(angle), 0.75 * Math.sin(angle)],
        [0.054, 1.5, 0.03], [angle, 0, 0]);
    }
    for (const y of [0.815, 1.183, 1.489]) box(COLORS.steelDark, [x + end * 0.29, y, 0], [0.047, 0.045, 3.01]);
    for (const side of [-1, 1]) {
      box(COLORS.steelDark, [x + end * 0.24, 1.155, side * 1.833], [0.159, 2.096, 0.674]);
      glow(ice, [x + end * 0.329, 2.146, side * 1.833], [0.027, 0.024, 0.65]);
      for (let k = -2; k <= 2; k++) {
        box(silver, [x + end * 0.331, 1.15, side * 1.833 + k * 0.115], [0.069, 1.96, 0.032]);
      }
    }
  }

  // Vertical fins return around the corners to meet the end glazing.
  for (const x of [-3.19, 12.19]) {
    for (const side of [-1, 1]) {
      box(COLORS.steelDark, [x, 1.15, side * 2.197], [0.145, 2.08, 0.122]);
      glow(ice, [x, 1.16, side * 2.264], [0.032, 1.94, 0.02]);
    }
  }

  // Paving joints and timber seats outside the display windows.
  for (let i = 0; i < 37; i++) box("#474e51", [-3.24 + i * 0.43, 0.107, 2.426], [0.012, 0.005, 0.43]);
  for (const x of [-2.08, 2.15, 4.78, 6.18, 10.75]) {
    for (const z of [2.396, 2.458, 2.52]) box("#bc8556", [x, 0.259, z], [0.533, 0.034, 0.05]);
    for (const dx of [-0.18, 0.18]) box(dark, [x + dx, 0.173, 2.45], [0.048, 0.148, 0.173]);
  }

  return {
    structure, lights,
    vertices: new Float32Array(positions),
    coords: new Float32Array(uvs),
    triangles: new Uint16Array(indices),
  };
}

const details = buildMallDetails();

function ShoppingGalleries() {
  const artwork = useTexture("/eaton-shops.svg", (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  });
  return (
    <group>
      <BoxInstances items={details.structure} color="#ffffff" metalness={0.3} roughness={0.53} />
      <BoxInstances items={details.lights} color="#ffffff" unlit />
      <mesh>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[details.vertices, 3]} />
          <bufferAttribute attach="attributes-uv" args={[details.coords, 2]} />
          <bufferAttribute attach="index" args={[details.triangles, 1]} />
        </bufferGeometry>
        <meshBasicMaterial map={artwork} color="#c2c5cd" toneMapped={false} />
      </mesh>
    </group>
  );
}

function GalleriaInterior() {
  const { birds, suspension, balconies, lamps } = useMemo(() => {
    const birds: InstanceItem[] = [];
    const suspension: InstanceItem[] = [];
    const balconies: InstanceItem[] = [];
    const lamps: InstanceItem[] = [];
    // Three staggered chevrons of suspended geese, with swept wing tips.
    for (const center of [-0.25, 4.55, 9.35]) {
      for (let i = -3; i <= 3; i++) {
        const x = center + 0.86 - Math.abs(i) * 0.64;
        const y = 2.77 - Math.abs(i) * 0.099;
        const z = i * 0.253;
        const top = 1.96 + Math.sqrt(1.5 ** 2 - z ** 2);
        suspension.push({ position: [x, (top + y) / 2, z], scale: [0.008, top - y, 0.008] });
        birds.push({ position: [x, y, z], scale: [0.257, 0.058, 0.074], color: "#e2ddd1" });
        birds.push({ position: [x + 0.187, y + 0.026, z], scale: [0.163, 0.03, 0.031], rotation: [0, 0, 0.29], color: "#1a2632" });
        birds.push({ position: [x + 0.28, y + 0.059, z], scale: [0.068, 0.049, 0.046], color: "#222834" });
        for (const side of [-1, 1]) {
          birds.push({ position: [x, y + 0.053, z + side * 0.124], scale: [0.112, 0.026, 0.267],
            rotation: [-side * 0.44, -side * 0.22, 0], color: "#f9edcf" });
          birds.push({ position: [x - 0.078, y + 0.088, z + side * 0.314], scale: [0.073, 0.023, 0.173],
            rotation: [side * 0.18, -side * 0.57, 0], color: "#a3abb6" });
        }
      }
    }
    for (const side of [-1, 1]) {
      for (const y of [1.45, 1.725]) {
        balconies.push({ position: [MALL_CENTER_X, y, side * 0.89], scale: [14.96, 0.04, 0.04] });
      }
      for (let i = 0; i < 40; i++) {
        balconies.push({ position: [-2.85 + i * 0.375, 1.582, side * 0.89], scale: [0.017, 0.287, 0.019] });
      }
      for (let i = 0; i < 20; i++) {
        const x = -2.625 + i * 0.75;
        lamps.push({ position: [x, 2.396, side * 1.265], scale: [0.37, 0.043, 0.072] });
        suspension.push({ position: [x, 2.576, side * 1.265], scale: [0.012, 0.362, 0.012] });
      }
    }
    return { birds, suspension, balconies, lamps };
  }, []);

  return (
    <group>
      <BoxInstances items={balconies} color="#c8dbe2" metalness={0.5} />
      <BoxInstances items={birds} color="#ffffff" unlit />
      <BoxInstances items={suspension} color={COLORS.steel} />
      <BoxInstances items={lamps} color="#ffd092" unlit />
    </group>
  );
}

function EntranceAndPlaza() {
  const planters = useMemo<InstanceItem[]>(
    () =>
      [-2.65, -1.65, 1.65, 2.65, 5.6, 6.55, 10.25, 11.2].map((x) => ({
        position: [x, 0.233, 2.449],
        scale: [0.222, 0.273, 0.222],
      })),
    [],
  );
  const foliage = useMemo<InstanceItem[]>(
    () =>
      planters.flatMap(({ position }, planterIndex) =>
        Array.from({ length: 3 }, (_, index) => ({
          position: [
            position[0] + (index - 1) * 0.12,
            0.446 + (index % 2) * 0.055,
            position[2] + (index % 2) * 0.08,
          ] as Vec3,
          scale: [0.151, 0.159, 0.127] as Vec3,
          color: planterIndex % 2 === 0 ? "#275442" : "#1e4939",
        })),
      ),
    [planters],
  );
  const bollards = useMemo<InstanceItem[]>(
    () =>
      [-0.92, -0.56, 0.56, 0.92, 7.72, 8.08, 8.72, 9.08].map((x) => ({
        position: [x, 0.231, 2.565],
        scale: [0.052, 0.267, 0.052],
      })),
    [],
  );

  return (
    <group>
      <mesh position={[MALL_CENTER_X, 0.065, 2.352]} receiveShadow raycast={() => undefined}>
        <boxGeometry args={[MALL_PARCEL_WIDTH - 0.25, 0.08, 0.516]} />
        <meshStandardMaterial color={COLORS.pavement} roughness={0.9} />
      </mesh>
      <BoxInstances items={planters} color="#3b454a" metalness={0.34} roughness={0.58} />
      <SphereInstances items={foliage} />
      <BoxInstances items={bollards} color="#77858b" metalness={0.72} roughness={0.38} />
    </group>
  );
}

export default function EatonCentreDetailed() {
  return (
    <group>
      <mesh position={[MALL_CENTER_X, 0.045, 0]} receiveShadow>
        <boxGeometry args={[MALL_PARCEL_WIDTH, 0.09, 4.82]} />
        <meshStandardMaterial color="#414a4e" metalness={0.22} roughness={0.66} />
      </mesh>
      <mesh position={[MALL_CENTER_X, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[MALL_BODY_WIDTH, 1.1, 4.35]} />
        <meshStandardMaterial color={COLORS.facadeDark} metalness={0.3} roughness={0.52} />
      </mesh>
      <mesh position={[MALL_CENTER_X, 1.38, 1.78]} castShadow receiveShadow>
        <boxGeometry args={[MALL_BODY_WIDTH - 0.2, 1.68, 0.83]} />
        <meshStandardMaterial color={COLORS.facade} metalness={0.12} roughness={0.6} />
      </mesh>
      <mesh position={[MALL_CENTER_X, 1.38, -1.78]} castShadow receiveShadow>
        <boxGeometry args={[MALL_BODY_WIDTH - 0.2, 1.68, 0.83]} />
        <meshStandardMaterial color="#8f9697" metalness={0.18} roughness={0.56} />
      </mesh>

      <GalleriaInterior />
      <GalleriaRoof />
      <EndWindows />
      <ShoppingGalleries />
      <EntranceAndPlaza />
    </group>
  );
}
