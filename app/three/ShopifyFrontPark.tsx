"use client";

import { useTexture } from "@react-three/drei";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { useLayoutEffect, useRef } from "react";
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
  geometry,
  metalness = 0.04,
  roughness = 0.88,
  emissive = "#000000",
}: {
  items: InstanceItem[];
  color: string;
  geometry: "box" | "cylinder" | "foliage" | "flowers";
  metalness?: number;
  roughness?: number;
  emissive?: string;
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
      {geometry === "box" ? (
        <boxGeometry />
      ) : geometry === "cylinder" ? (
        <cylinderGeometry args={[1, 1, 1, 7]} />
      ) : (
        <icosahedronGeometry args={[1, geometry === "flowers" ? 0 : 1]} />
      )}
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        metalness={metalness}
        roughness={roughness}
      />
    </instancedMesh>
  );
}

// The south edge follows the waterfront sidewalk. Keep the texture in local
// coordinates so the circular plaza stays round along the angled boundary.
function gardenFloor() {
  const floor = new THREE.PlaneGeometry(6.4, 9.2);
  floor.rotateX(-Math.PI / 2).translate(0, 0.073, 8.6);
  const { position, uv } = floor.attributes;
  for (let i = 0; i < position.count; i++) {
    if (position.getZ(i) < 5) continue;
    const z = 12.49 - position.getX(i) * 0.21;
    position.setZ(i, z);
    uv.setY(i, (13.2 - z) / 9.2);
  }
  return floor;
}

function fountain() {
  const basin = new THREE.LatheGeometry([
    [0.83, 0.07], [0.83, 0.14], [0.765, 0.14], [0.765, 0.305],
    [0.8, 0.305], [0.8, 0.36], [0.675, 0.36], [0.675, 0.25],
  ].map(([r, y]) => new THREE.Vector2(r, y)), 36);
  const pedestal = new THREE.LatheGeometry([
    [0.19, 0.27], [0.17, 0.37], [0.105, 0.4], [0.09, 0.61],
    [0.28, 0.72], [0.29, 0.77], [0.24, 0.77], [0.24, 0.72],
  ].map(([r, y]) => new THREE.Vector2(r, y)), 24);

  const water = mergeGeometries([
    new THREE.CircleGeometry(0.68, 36).rotateX(-Math.PI / 2).translate(0, 0.29, 0),
    new THREE.CircleGeometry(0.25, 24).rotateX(-Math.PI / 2).translate(0, 0.76, 0),
  ]);
  // Batch the highlights separately so the streams stay visible over the pool.
  const highlights: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const arc = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.08, 0.75, 0),
      new THREE.Vector3(0.33, 1.2, 0),
      new THREE.Vector3(0.58, 0.28, 0),
    );
    highlights.push(
      new THREE.TubeGeometry(arc, 10, 0.017, 4).rotateY(angle),
      new THREE.TorusGeometry(0.063, 0.009, 4, 10).rotateX(-Math.PI / 2)
        .translate(0.58, 0.296, 0).rotateY(angle),
    );
  }
  return { stone: mergeGeometries([basin, pedestal]), water, highlights: mergeGeometries(highlights) };
}

function parkFurniture() {
  const fixtures: InstanceItem[] = [];
  const lamps: InstanceItem[] = [];
  const flowers: InstanceItem[] = [];
  const trunks: InstanceItem[] = [];
  const blossoms: InstanceItem[] = [];
  const granite = "#808d8d";
  const bronze = "#4b4840";
  const add = (position: Vec3, scale: Vec3, color: string, yaw = 0) =>
    fixtures.push({ position, scale, color, rotation: [0, yaw, 0] });

  for (const side of [-1, 1]) {
    // Leave entrances on all four sides of the garden.
    add([side * 1.84, 0.115, 4], [2.68, 0.14, 0.08], granite);
    add([side * 1.84, 0.115, 12.39 - side * 1.84 * 0.21], [2.74, 0.14, 0.09], granite, Math.atan(0.21));
    const end = 12.39 - side * 3.18 * 0.21;
    add([side * 3.16, 0.115, 5.21], [0.08, 0.14, 2.42], granite);
    add([side * 3.16, 0.115, (end + 7.36) / 2], [0.08, 0.14, end - 7.36], granite);

    for (const [dx, z] of [[0.63, 4.52], [1.96, 6.31], [1.74, 8.65], [0.8, 11.47]]) {
      const x = dx * side;
      add([x, 0.15, z], [0.26, 0.16, 0.26], granite);
      add([x, 0.36, z], [0.116, 0.27, 0.116], granite);
      add([x, 0.5, z], [0.24, 0.06, 0.24], bronze);
      lamps.push({ position: [x, 0.62, z], scale: [0.17, 0.19, 0.17] });
      add([x, 0.74, z], [0.31, 0.058, 0.31], bronze);
      add([x, 0.8, z], [0.18, 0.065, 0.18], bronze);
      add([x, 0.865, z], [0.07, 0.075, 0.07], granite);
    }

    for (const z of [5.64, 9.41]) {
      const x = 1.62 * side;
      for (const dz of [-0.32, 0.32]) {
        add([x, 0.17, z + dz], [0.27, 0.2, 0.048], bronze);
        add([x + side * 0.135, 0.42, z + dz], [0.036, 0.36, 0.042], bronze);
      }
      for (let i = -1; i <= 1; i++) {
        add([x + i * 0.1, 0.28, z], [0.087, 0.05, 0.86], "#ac7447");
        add([x + side * 0.118, 0.465 + i * 0.09, z], [0.042, 0.077, 0.86], "#94613d");
      }
    }

    for (const z of [5.05, 7.75, 10.95]) {
      const x = side * 2.47;
      trunks.push({ position: [x, 0.66, z], scale: [0.094, 1.2, 0.094] });
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + z;
        blossoms.push({
          position: [x + Math.cos(a) * 0.32, 1.42 + (i % 3) * 0.2, z + Math.sin(a) * 0.32],
          scale: [0.43, 0.4, 0.43],
          color: ["#ed93b4", "#ce658f", "#f5b7d1"][i % 3],
        });
      }
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        flowers.push({
          position: [x + Math.cos(a) * 0.345, 0.134, z + Math.sin(a) * 0.345],
          scale: [0.105, 0.09 + (i % 3) * 0.035, 0.105],
          color: ["#47795a", "#db8c9b", "#36694f", "#f4c88d"][i % 4],
        });
      }
    }
  }
  return { fixtures, lamps, flowers, trunks, blossoms };
}

const floor = gardenFloor();
const pool = fountain();
const park = parkFurniture();

export default function ShopifyFrontPark() {
  const paving = useTexture("/shopify-garden.svg", (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  });
  return (
    <group>
      <mesh geometry={floor} receiveShadow raycast={() => undefined}>
        <meshStandardMaterial map={paving} emissiveMap={paving} emissive="#ffffff" emissiveIntensity={0.1} />
      </mesh>
      <group position={[0, 0, 7.78]}>
        <mesh geometry={pool.stone} receiveShadow raycast={() => undefined}>
          <meshStandardMaterial color="#adb8bd" roughness={0.68} />
        </mesh>
        <mesh geometry={pool.water} raycast={() => undefined}>
          <meshStandardMaterial color="#498fba" emissive="#267da5" roughness={0.18} metalness={0.35} />
        </mesh>
        <mesh geometry={pool.highlights} raycast={() => undefined}>
          <meshBasicMaterial color="#9fe4fa" toneMapped={false} />
        </mesh>
      </group>
      <Instances items={park.fixtures} color="#ffffff" geometry="box" />
      <Instances items={park.lamps} color="#ffe7ad" emissive="#ffac51" geometry="box" />
      <Instances items={park.trunks} color="#604333" geometry="cylinder" />
      <Instances items={park.blossoms} color="#ffffff" emissive="#461426" geometry="foliage" />
      <Instances items={park.flowers} color="#ffffff" geometry="flowers" />
    </group>
  );
}
