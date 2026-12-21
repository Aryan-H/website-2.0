"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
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
  translucent = false,
  castShadow = false,
}: {
  items: BoxItem[];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
  translucent?: boolean;
  castShadow?: boolean;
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
    <instancedMesh castShadow={castShadow} ref={mesh} args={[undefined, undefined, items.length]} raycast={() => undefined}>
      <boxGeometry />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={metalness}
        roughness={roughness}
        transparent={translucent}
        opacity={translucent ? 0.38 : 1}
        depthWrite={!translucent}
      />
    </instancedMesh>
  );
}

function Foliage({ items }: { items: BoxItem[] }) {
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
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#ffffff" roughness={0.94} />
    </instancedMesh>
  );
}

const silver = "#bdd2da";
const graphite = "#263e51";
const timber = "#b17749";

// All the glazing and small illuminated details share a single unlit mesh.
// Draw each elevation in local coordinates, with positive depth facing out.
class Facade {
  positions: number[] = [];
  colors: number[] = [];
  indices: number[] = [];

  face(turn: number) {
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    return (x: number, y: number, depth: number, width: number, height: number, tint: string) => {
      const base = this.positions.length / 3;
      const color = new THREE.Color(tint);
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const local = x + u * width / 2;
        this.positions.push(local * cos + depth * sin, y + v * height / 2, depth * cos - local * sin);
        this.colors.push(color.r, color.g, color.b);
      }
      this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };
  }

  build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    return geometry;
  }
}

function buildApartment() {
  const facade = new Facade();
  const structure: BoxItem[] = [];
  const fittings: BoxItem[] = [];
  const glass: BoxItem[] = [];
  const lights: BoxItem[] = [];
  const plants: BoxItem[] = [];
  const fit = (position: Vec3, scale: Vec3, color = silver) => fittings.push({ position, scale, color });
  const plant = (x: number, y: number, z: number, size: number) => {
    fit([x, y + 0.32 * size, z], [size, 0.64 * size, size], "#4d5b60");
    for (let i = -1; i <= 1; i++) {
      plants.push({
        position: [x + i * size * 0.28, y + size * (i ? 0.82 : 1.05), z],
        scale: [size * 0.39, size * (i ? 0.42 : 0.59), size * 0.46],
        color: i === 0 ? "#468266" : "#2c644f",
      });
    }
  };

  structure.push(
    { position: [0, 0.61, 0], scale: [4.85, 1.08, 4.08], color: "#153650" },
    { position: [0, 3.92, 0], scale: [3.68, 5.62, 2.92], color: "#103754" },
    { position: [0, 7.18, -0.16], scale: [2.55, 0.92, 1.9], color: "#153852" },
    { position: [0, 7.69, -0.16], scale: [2.85, 0.1, 2.16], color: silver },
    { position: [0, 1.1, 2.29], scale: [2.72, 0.1, 0.66], color: graphite },
  );
  const blues = ["#133654", "#184363", "#266184", "#153957", "#1b5073", "#225877"];
  const ambers = ["#c89062", "#98634b", "#e4b780", "#a6785c"];
  for (let level = 0; level <= 8; level++) {
    const y = 1.13 + level * 0.7;
    fit([0, y, 0], [3.78, 0.082, 3.02], "#94acbc");
    fit([0, y - 0.052, 0], [3.745, 0.03, 2.99], graphite);
  }

  for (let face = 0; face < 4; face++) {
    const angle = face * Math.PI / 2;
    const panel = facade.face(angle);
    const side = face % 2 === 1;
    const depth = side ? 1.848 : 1.468;
    const bays = side ? 4 : 5;
    const pitch = side ? 0.69 : 0.68;
    const upright = (u: number, y: number, d: number, width: number, height: number, color: string) =>
      fittings.push({
        position: [u * Math.cos(angle) + d * Math.sin(angle), y, d * Math.cos(angle) - u * Math.sin(angle)],
        scale: [width, height, 0.047], rotation: [0, angle, 0], color,
      });

    for (let i = 0; i <= bays; i++) {
      upright((i - bays / 2) * pitch, 3.93, depth + 0.023, 0.04, 5.6, silver);
    }
    for (let level = 0; level < 8; level++) {
      const y = 1.48 + level * 0.7;
      for (let i = 0; i < bays; i++) {
        const u = (i - (bays - 1) / 2) * pitch;
        const home = face === 0 && level === 6 && i === 3;
        const seed = (i * 13 + level * 17 + face * 29 + i * level * 3) % 53;
        const warm = seed % 7 < 2 && !home;
        const shade = home ? "#88d2e9" : warm ? ambers[seed % 4] : blues[seed % 6];
        panel(u, y, depth, pitch - 0.058, 0.536, shade);
        panel(u, y + 0.194, depth + 0.006, pitch - 0.058, 0.026, "#142f43");
        panel(u + 0.127, y, depth + 0.009, 0.019, 0.54, "#152c3e");
        if (home) continue;
        // Different blind heights and curtain positions break up the repeated bays.
        if (seed % 3 === 0) {
          const drop = 0.075 + (seed % 5) * 0.048;
          panel(u, y + 0.18 - drop / 2, depth + 0.013, pitch - 0.065, drop, warm ? "#946b53" : "#355c75");
        } else if (warm) {
          panel(u - 0.249, y - 0.04, depth + 0.014, 0.099, 0.44, "#7b5240");
          panel(u + 0.239, y - 0.04, depth + 0.014, 0.12, 0.44, "#835844");
          panel(u, y - 0.22, depth + 0.018, 0.56, 0.088, "#42363a");
        }
      }
    }

    // Carry the window grid around the lobby and rooftop lounge.
    const baseDepth = side ? 2.433 : 2.048;
    const basePitch = side ? 0.61 : 0.57;
    for (let i = 0; i < 7; i++) {
      if (face === 0 && i >= 2 && i <= 4) continue;
      const x = (i - 3) * basePitch;
      panel(x, 0.6, baseDepth, basePitch - 0.048, 0.78, i % 3 ? "#295271" : "#b18059");
      panel(x, 0.855, baseDepth + 0.008, basePitch - 0.048, 0.033, "#152d44");
      panel(x, 0.316, baseDepth + 0.011, basePitch - 0.048, 0.19, "#1b3548");
    }
    const loungeDepth = [0.8, 1.286, 1.12, 1.286][face];
    for (let i = -2; i <= 2; i++) {
      const w = side ? 0.364 : 0.49;
      const x = i * w + (side ? Math.sin(angle) * 0.16 : 0);
      panel(x, 7.22, loungeDepth, w - 0.04, 0.68, (i + face) % 3 ? "#38718b" : "#e2aa70");
      panel(x, 7.42, loungeDepth + 0.006, w - 0.04, 0.028, "#19384d");
    }
  }

  // A desk, two screens and a lamp in the original pale-blue window.
  const front = facade.face(0);
  front(0.68, 5.5, 1.492, 0.55, 0.052, "#4a3933");
  for (const x of [0.525, 0.72]) {
    front(x, 5.572, 1.499, 0.027, 0.112, "#1b2e40");
    front(x, 5.635, 1.504, 0.18, 0.13, "#092137");
    front(x, 5.635, 1.509, 0.15, 0.1, "#185481");
    for (let j = 0; j < 3; j++) {
      front(x - 0.018, 5.66 - j * 0.024, 1.515, j === 1 ? 0.06 : 0.092, 0.009, j === 1 ? "#ffba7d" : "#77daff");
    }
  }
  front(0.91, 5.64, 1.492, 0.032, 0.24, "#4b4543");
  front(0.91, 5.746, 1.498, 0.114, 0.075, "#fff0af");

  // Thin glass guards, handrails, privacy fins and a mix of patio furniture.
  for (const [index, y] of [2.53, 3.93, 5.33, 6.73].entries()) {
    fit([0, y, 1.72], [3.98, 0.088, 0.54]);
    fit([0, y + 0.356, 1.974], [3.94, 0.028, 0.04]);
    glass.push({ position: [0, y + 0.2, 1.97], scale: [3.88, 0.304, 0.019] });
    for (let j = -4; j <= 4; j++) {
      fit([j * 0.486, y + 0.197, 1.977], [0.023, 0.308, 0.03], graphite);
    }
    for (const sign of [-1, 1]) {
      fit([sign * 1.944, y + 0.356, 1.74], [0.04, 0.028, 0.5]);
      glass.push({ position: [sign * 1.944, y + 0.2, 1.74], scale: [0.018, 0.304, 0.47] });
      if (index < 3 && !(index === 2 && sign === 1)) {
        fit([sign * 1.01, y + 0.284, 1.734], [0.046, 0.49, 0.4], "#567488");
      }
    }
    const dir = index % 2 ? -1 : 1;
    plant(dir * 1.69, y + 0.044, 1.74, 0.246);
    plant(dir * 1.37, y + 0.044, 1.74, 0.154);
    lights.push({ position: [0, y - 0.026, 1.995], scale: [3.83, 0.017, 0.012] });
    if (index === 3) continue;
    const chair = -dir * 1.38;
    fit([chair, y + 0.13, 1.74], [0.36, 0.16, 0.24], timber);
    fit([chair, y + 0.234, 1.65], [0.36, 0.18, 0.063], "#95acaa");
  }

  // Wood-lined entrance with a pair of glazed doors and a lit canopy.
  fit([0, 0.083, 0], [5.35, 0.14, 4.72], "#66757b");
  for (let i = 0; i < 3; i++) {
    fit([0, 0.133 - 0.031 * i, 2.442 + i * 0.156], [2.36 + i * 0.2, 0.063, 0.18], "#93a4ab");
  }
  for (const side of [-1, 1]) {
    front(0.283 * side, 0.585, 2.065, 0.52, 0.82, "#9a795f");
    front(0.283 * side, 0.519, 2.071, 0.48, 0.64, "#355872");
    front(0.707 * side, 0.59, 2.065, 0.246, 0.81, "#dba76c");
    fit([0.078 * side, 0.542, 2.108], [0.03, 0.302, 0.032], "#d6af70");
    fit([0.556 * side, 0.59, 2.08], [0.044, 0.86, 0.047]);
    for (let j = 0; j < 6; j++) {
      fit([(0.91 + j * 0.084) * side, 0.593, 2.092], [0.051, 0.9, 0.104], timber);
    }
    lights.push({ position: [side * 0.855, 0.61, 2.127], scale: [0.019, 0.734, 0.022] });
    plant(1.91 * side, 0.156, 2.223, 0.41);
    fit([2.441 * side, 0.57, 0], [0.05, 0.042, 4.04], graphite);
    fit([2.448 * side, 1.117, 0], [0.09, 0.115, 4.18]);
    for (const z of [-1.87, -1.22, -0.61, 0, 0.61, 1.22, 1.87]) {
      fit([2.458 * side, 0.589, z], [0.065, 0.91, 0.046]);
    }
  }
  fit([0, 1.172, 2.29], [2.76, 0.056, 0.69]);
  lights.push({ position: [0, 1.071, 2.626], scale: [2.62, 0.026, 0.018] });
  for (let j = -4; j <= 4; j++) {
    fit([j * 0.29, 1.208, 2.31], [0.023, 0.021, 0.62], "#73909c");
  }

  // Roof garden, slatted pergola, seating and a screened mechanical unit.
  fit([0, 6.785, 0], [3.78, 0.075, 3.03], "#728993");
  fit([0, 6.825, 1.25], [3.61, 0.044, 0.86], timber);
  for (const side of [-1, 1]) {
    fit([side * 1.85, 6.98, 0], [0.057, 0.38, 3.01], graphite);
    fit([side * 1.85, 7.19, 0], [0.078, 0.046, 3]);
    plant(side * 1.56, 6.824, -0.78, 0.374);
    plant(side * 1.56, 6.824, 0.1, 0.31);
    fit([side * 1.146, 7.235, 1.426], [0.052, 0.8, 0.052], graphite);
    fit([side * 1.146, 7.597, 1.15], [0.06, 0.065, 0.77], graphite);
    fit([side * 0.723, 6.92, 1.103], [0.55, 0.145, 0.32], "#ddc8a7");
    fit([side * 0.723, 7.055, 0.969], [0.55, 0.154, 0.06], "#a7b7ba");
  }
  for (let j = 0; j < 7; j++) {
    fit([0, 7.652, 0.89 + j * 0.103], [2.43, 0.049, 0.065], timber);
  }
  lights.push({ position: [0, 7.578, 1.436], scale: [2.24, 0.028, 0.028] });
  fit([0, 6.98, -1.47], [3.7, 0.38, 0.063], graphite);
  for (const x of [-0.87, 0, 0.87]) plant(x, 7.74, 0.53, 0.347);
  fit([0, 7.864, -0.56], [1.93, 0.246, 0.74], "#506571");
  for (let j = -5; j <= 5; j++) {
    fit([j * 0.167, 8.001, -0.56], [0.086, 0.03, 0.69], "#8b9ba1");
  }

  return { windows: facade.build(), fittings, structure, lights, plants, glass };
}

const apartment = buildApartment();

export function ApartmentTennisCourt() {
  const courtZ = 6.5;
  const markings = useMemo<BoxItem[]>(
    () => [
      { position: [0, 0.151, courtZ - 1.5], scale: [6, 0.018, 0.045] },
      { position: [0, 0.151, courtZ + 1.5], scale: [6, 0.018, 0.045] },
      { position: [-3, 0.151, courtZ], scale: [0.045, 0.018, 3.04] },
      { position: [3, 0.151, courtZ], scale: [0.045, 0.018, 3.04] },
      { position: [0, 0.152, courtZ - 1.15], scale: [6, 0.018, 0.035] },
      { position: [0, 0.152, courtZ + 1.15], scale: [6, 0.018, 0.035] },
      { position: [-1.48, 0.152, courtZ], scale: [0.04, 0.018, 2.32] },
      { position: [1.48, 0.152, courtZ], scale: [0.04, 0.018, 2.32] },
      { position: [0, 0.153, courtZ], scale: [2.96, 0.018, 0.035] },
    ],
    [],
  );
  const fencePosts = useMemo<BoxItem[]>(() => {
    const items: BoxItem[] = [];
    [-3.28, 3.28].forEach((x) => {
      [-1.92, -0.96, 0, 0.96, 1.92].forEach((z) => {
        items.push({ position: [x, 0.65, courtZ + z], scale: [0.055, 1.18, 0.055] });
      });
    });
    [-3.28, -2.18, -1.09, 0, 1.09, 2.18, 3.28].forEach((x) => {
      [-1.92, 1.92].forEach((z) => {
        items.push({ position: [x, 0.65, courtZ + z], scale: [0.055, 1.18, 0.055] });
      });
    });
    return items;
  }, []);
  const fenceRails = useMemo<BoxItem[]>(
    () => [
      ...[-3.28, 3.28].flatMap((x) =>
        [0.3, 0.78, 1.23].map((y) => ({
          position: [x, y, courtZ] as Vec3,
          scale: [0.035, 0.035, 3.88] as Vec3,
        })),
      ),
      ...[-1.92, 1.92].flatMap((z) =>
        [0.3, 0.78, 1.23].map((y) => ({
          position: [0, y, courtZ + z] as Vec3,
          scale: [6.6, 0.035, 0.035] as Vec3,
        })),
      ),
    ],
    [],
  );
  const netPosts = useMemo<BoxItem[]>(
    () =>
      [-1.63, 1.63].map((z) => ({
        position: [0, 0.48, courtZ + z],
        scale: [0.055, 0.68, 0.055],
      })),
    [],
  );
  const benches = useMemo<BoxItem[]>(
    () =>
      [-1.45, 1.45].flatMap((x) => [
        { position: [x, 0.28, courtZ + 2.12] as Vec3, scale: [1.05, 0.12, 0.28] as Vec3 },
        { position: [x, 0.47, courtZ + 2.24] as Vec3, scale: [1.05, 0.38, 0.1] as Vec3 },
      ]),
    [],
  );

  return (
    <group>
      <mesh position={[0, 0.055, courtZ]} receiveShadow raycast={() => undefined}>
        <boxGeometry args={[6.85, 0.11, 4.72]} />
        <meshStandardMaterial color="#5b686d" metalness={0.12} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.125, courtZ]} receiveShadow raycast={() => undefined}>
        <boxGeometry args={[6.3, 0.08, 3.62]} />
        <meshPhysicalMaterial clearcoat={0.36} color="#10517a" metalness={0.08} roughness={0.56} />
      </mesh>
      <Boxes
        items={markings}
        color="#edfaff"
        emissive="#9de6ff"
        emissiveIntensity={0.35}
        roughness={0.4}
      />
      <Boxes items={fencePosts} color="#7894a2" metalness={0.78} roughness={0.32} />
      <Boxes items={fenceRails} color="#5d7b8a" metalness={0.76} roughness={0.34} />
      <Boxes items={netPosts} color="#4c6673" metalness={0.52} roughness={0.46} />
      <mesh position={[0, 0.49, courtZ]} rotation-y={Math.PI / 2} raycast={() => undefined}>
        <planeGeometry args={[3.2, 0.5, 4, 1]} />
        <meshBasicMaterial color="#344d59" opacity={0.3} transparent wireframe />
      </mesh>
      <Boxes items={benches} color="#b7cbd3" metalness={0.5} roughness={0.44} />
    </group>
  );
}

export default function GlassApartmentDetailed() {
  return (
    <group>
      <Boxes items={apartment.structure} color="#ffffff" metalness={0.42} roughness={0.31} castShadow />
      <Boxes items={apartment.fittings} color="#ffffff" metalness={0.28} roughness={0.48} />
      <Boxes items={apartment.glass} color="#55aed2" emissive="#185a7d" emissiveIntensity={0.6}
        metalness={0.43} roughness={0.2} translucent />
      <Boxes items={apartment.lights} color="#ffe7bd" emissive="#ffbf76" emissiveIntensity={1.04} />
      <Foliage items={apartment.plants} />
      <mesh geometry={apartment.windows} raycast={() => undefined}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
    </group>
  );
}
