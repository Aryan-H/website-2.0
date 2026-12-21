"use client";

import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type Vec3 = [number, number, number];

type Detail = {
  position: Vec3;
  scale: Vec3;
  color?: string;
};

function Instances({
  items,
  color,
  emissive,
  emissiveIntensity = 0,
  metalness = 0.1,
  roughness = 0.72,
  rounded = false,
}: {
  items: Detail[];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
  rounded?: boolean;
}) {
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
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, items.length]}
      raycast={() => undefined}
    >
      {rounded ? <sphereGeometry args={[0.5, 12, 8]} /> : <boxGeometry />}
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

const frontBays = [-1.95, -1.35, -0.75, -0.15, 0.45, 1.05, 1.65];
const sideBays = [-1.18, -0.56, 0.06, 0.98];

// Project the banner past the neighbouring storefront into the market lane.
const bannerZ = 2.24;
const lanterns: Detail[] = [
  ...[-1.65, -0.55, 0.55, 1.65].map((x): Detail => ({
    position: [x, 0.865, 2.115], scale: [0.215, 0.255, 0.215],
  })),
  ...[-0.52, 1.27].map((z): Detail => ({
    position: [2.775, 1.58, z], scale: [0.235, 0.28, 0.235],
  })),
];

function shopTrim() {
  const parts: Detail[] = [];
  const bronze = "#c28e50";
  const jade = "#25605d";
  const wood = "#783732";
  const add = (position: Vec3, scale: Vec3, color: string) => parts.push({ position, scale, color });

  // Shallow stepped cornice, with matching trim around the projecting sign.
  add([0, 2.29, -0.05], [5.38, 0.055, 3.56], jade);
  for (const side of [-1, 1]) {
    add([0, 2.45, -0.05 + side * 1.75], [5.34, 0.035, 0.03], bronze);
    add([side * 2.66, 2.45, -0.05], [0.03, 0.035, 3.47], bronze);
  }
  for (const z of [bannerZ - 0.435, bannerZ + 0.435]) add([2.6, 1.38, z], [0.16, 1.98, 0.045], bronze);
  for (const y of [0.395, 2.365]) {
    add([2.63, y, bannerZ], [0.19, 0.065, 1.02], jade);
    add([2.51, y, 1.675], [0.27, 0.065, 0.36], jade);
  }

  for (const x of frontBays) {
    add([x, 1.4, 1.66], [0.54, 0.055, 0.115], bronze);
    add([x, 1.84, 1.655], [0.49, 0.029, 0.035], wood);
    for (const dx of [-0.12, 0, 0.12]) {
      add([x + dx, 1.917, 1.655], [0.023, 0.15, 0.035], wood);
    }
  }
  for (const z of sideBays) {
    add([2.567, 1.4, z], [0.08, 0.055, 0.54], bronze);
    add([2.568, 1.84, z], [0.032, 0.029, 0.49], wood);
  }

  // Glazed double doors, handles and a stone threshold.
  add([-0.15, 0.12, 1.86], [0.73, 0.08, 0.48], "#afa18c");
  add([-0.15, 0.6, 1.685], [0.58, 0.89, 0.065], wood);
  for (const side of [-1, 1]) {
    add([-0.15 + side * 0.135, 0.66, 1.725], [0.217, 0.63, 0.02], "#39637a");
    add([-0.15 + side * 0.057, 0.565, 1.75], [0.026, 0.16, 0.036], bronze);
  }

  for (const { position: [x, y, z], scale } of lanterns) {
    const side = x > 2.5;
    if (side) add([2.69, 1.855, z], [0.38, 0.055, 0.058], bronze);
    else add([x, 1.093, 2.21], [0.924, 0.035, 0.033], bronze);
    add([x, y + (side ? 0.204 : 0.16), z], [0.019, side ? 0.134 : 0.093, 0.019], bronze);
    for (const end of [-1, 1]) {
      add([x, y + end * scale[1] * 0.47, z], [0.102, 0.034, 0.102], bronze);
    }
    add([x, y - 0.19, z], [0.025, 0.11, 0.025], "#b63527");
  }
  return parts;
}

const trim = shopTrim();

function ChinatownBanner() {
  const texture = useTexture("/chinatown-banner.png", (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  });

  return (
    <mesh
      position={[2.65, 1.38, bannerZ]}
      rotation-y={Math.PI / 2}
      raycast={() => undefined}
    >
      <planeGeometry args={[0.82, 1.92]} />
      <meshBasicMaterial
        map={texture}
        color="#ffffff"
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function ChinatownBuilding() {
  const frontWindows = useMemo<Detail[]>(
    () =>
      [0.69, 1.7].flatMap((y, floor) =>
        frontBays.map((x, column) => ({
          position: [x, y, 1.62] as Vec3,
          scale: [0.48, floor === 0 ? 0.72 : 0.58, 0.045] as Vec3,
          color: (floor + column) % 5 === 0 ? "#c18b55" : "#3e7488",
        })),
      ),
    [],
  );
  const sideWindows = useMemo<Detail[]>(
    () =>
      [0.69, 1.7].flatMap((y, floor) =>
        sideBays.map((z, column) => ({
          position: [2.535, y, z] as Vec3,
          scale: [0.045, floor === 0 ? 0.72 : 0.58, 0.48] as Vec3,
          color: (floor + column) % 4 === 0 ? "#bd8552" : "#376a7e",
        })),
      ),
    [],
  );
  const frontMullions = useMemo<Detail[]>(
    () =>
      [-2.23, -1.65, -1.05, -0.45, 0.15, 0.75, 1.35, 1.95].map((x) => ({
        position: [x, 1.19, 1.67] as Vec3,
        scale: [0.045, 1.93, 0.055] as Vec3,
      })),
    [],
  );
  const lintels = useMemo<Detail[]>(
    () => [
      ...frontBays.map((x) => ({
        position: [x, 2.05, 1.66] as Vec3,
        scale: [0.54, 0.07, 0.08] as Vec3,
      })),
      ...sideBays.map((z) => ({
        position: [2.57, 2.05, z] as Vec3,
        scale: [0.08, 0.07, 0.54] as Vec3,
      })),
    ],
    [],
  );
  const brickCourses = useMemo<Detail[]>(
    () =>
      [0.42, 0.75, 1.08, 1.41, 1.74, 2.07].flatMap((y) => [
        { position: [-2.55, y, -0.05] as Vec3, scale: [0.025, 0.018, 3.24] as Vec3 },
        { position: [0, y, -1.68] as Vec3, scale: [5.08, 0.018, 0.025] as Vec3 },
      ]),
    [],
  );
  const awnings = useMemo<Detail[]>(
    () =>
      [-1.65, -0.55, 0.55, 1.65].map((x) => ({
        position: [x, 1.13, 1.92] as Vec3,
        scale: [0.92, 0.1, 0.58] as Vec3,
      })),
    [],
  );
  const canopyLights = useMemo<Detail[]>(
    () =>
      [-1.94, -1.38, -0.82, -0.26, 0.3, 0.86, 1.42, 1.98].map((x) => ({
        position: [x, 1.075, 2.03] as Vec3,
        scale: [0.1, 0.025, 0.06] as Vec3,
      })),
    [],
  );

  return (
    <group>
      <mesh position={[0, 0.04, 0]} receiveShadow raycast={() => undefined}>
        <boxGeometry args={[6.2, 0.08, 4.82]} />
        <meshStandardMaterial color="#52595b" metalness={0.16} roughness={0.76} />
      </mesh>
      <mesh position={[0, 1.18, -0.05]} castShadow receiveShadow raycast={() => undefined}>
        <boxGeometry args={[5.05, 2.28, 3.25]} />
        <meshStandardMaterial color="#8f4938" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.38, -0.05]} castShadow receiveShadow raycast={() => undefined}>
        <boxGeometry args={[5.3, 0.18, 3.48]} />
        <meshStandardMaterial color="#27343a" metalness={0.42} roughness={0.52} />
      </mesh>

      <Instances
        items={frontWindows}
        color="#ffffff"
        emissive="#b87743"
        emissiveIntensity={0.19}
        metalness={0.48}
        roughness={0.24}
      />
      <Instances
        items={sideWindows}
        color="#ffffff"
        emissive="#aa7047"
        emissiveIntensity={0.16}
        metalness={0.48}
        roughness={0.24}
      />
      <Instances items={frontMullions} color="#27373e" metalness={0.7} roughness={0.35} />
      <Instances items={lintels} color="#b8a48d" roughness={0.82} />
      <Instances items={brickCourses} color="#70362b" roughness={0.92} />
      <Instances items={awnings} color="#174f78" metalness={0.32} roughness={0.5} />
      <Instances
        items={canopyLights}
        color="#f0d19a"
        emissive="#eebf68"
        emissiveIntensity={0.52}
        roughness={0.28}
      />

      <ChinatownBanner />
      <Instances items={trim} color="#ffffff" metalness={0.24} roughness={0.52} />
      <Instances
        items={lanterns}
        rounded
        color="#b82316"
        emissive="#f13c1e"
        emissiveIntensity={0.85}
        roughness={0.48}
      />

      <Instances
        items={[
          { position: [-1.7, 0.16, 2.05], scale: [0.52, 0.24, 0.42] },
          { position: [1.68, 0.16, 2.05], scale: [0.52, 0.24, 0.42] },
        ]}
        color="#343f42"
        metalness={0.22}
        roughness={0.72}
      />
      <Instances
        items={[
          { position: [-1.7, 0.43, 2.05], scale: [0.4, 0.36, 0.34], color: "#214933" },
          { position: [1.68, 0.43, 2.05], scale: [0.4, 0.36, 0.34], color: "#1f4531" },
        ]}
        color="#ffffff"
        roughness={0.92}
      />

      <Instances
        items={[
          { position: [-1.4, 2.59, -0.58], scale: [0.55, 0.24, 0.62] },
          { position: [0.15, 2.58, -0.7], scale: [0.72, 0.22, 0.54] },
          { position: [1.5, 2.58, -0.55], scale: [0.45, 0.2, 0.48] },
        ]}
        color="#44535a"
        metalness={0.36}
        roughness={0.62}
      />
    </group>
  );
}
