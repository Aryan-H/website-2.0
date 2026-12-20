"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TransitPanels, UnionArtwork } from "./UnionArtwork";

type Vec3 = [number, number, number];

type BoxInstance = {
  position: Vec3;
  scale: Vec3;
  rotation?: Vec3;
  color?: string;
};

const COLORS = {
  limestone: "#9d8c72",
  limestoneLight: "#c3b394",
  limestoneHighlight: "#d2c4a7",
  limestoneShadow: "#62594d",
  limestoneDark: "#443f38",
  metal: "#26343b",
  metalLight: "#60717a",
  pavingDark: "#4d595f",
  blue: "#54c9ff",
  blueDark: "#0b5b88",
  planter: "#31383a",
  foliage: "#17392f",
};

function StaticBoxes({
  items,
  color,
  castShadow = false,
  emissive,
  emissiveIntensity = 0,
  metalness = 0.08,
  receiveShadow = true,
  roughness = 0.78,
}: {
  items: BoxInstance[];
  color: string;
  castShadow?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  receiveShadow?: boolean;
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
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, items.length]}
      castShadow={castShadow}
      raycast={() => undefined}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={[1, 1, 1]} />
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

function StaticCylinders({
  items,
  color,
  bottomRadius = 1,
  castShadow = false,
  emissive,
  emissiveIntensity = 0,
  metalness = 0.08,
  radialSegments = 8,
  receiveShadow = true,
  roughness = 0.78,
  topRadius = 1,
}: {
  items: BoxInstance[];
  color: string;
  bottomRadius?: number;
  castShadow?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  radialSegments?: number;
  receiveShadow?: boolean;
  roughness?: number;
  topRadius?: number;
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
      castShadow={castShadow}
      raycast={() => undefined}
      receiveShadow={receiveShadow}
    >
      <cylinderGeometry args={[topRadius, bottomRadius, 1, radialSegments]} />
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

function StaticSpheres({
  items,
  color,
  emissive,
  emissiveIntensity = 0,
  metalness = 0.04,
  receiveShadow = true,
  roughness = 0.88,
}: {
  items: BoxInstance[];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  receiveShadow?: boolean;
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
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, items.length]}
      raycast={() => undefined}
      receiveShadow={receiveShadow}
    >
      <sphereGeometry args={[1, 8, 6]} />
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

function StaticTori({
  items,
  color,
  metalness = 0.72,
  roughness = 0.3,
}: {
  items: BoxInstance[];
  color: string;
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
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [items]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} raycast={() => undefined}>
      <torusGeometry args={[1, 0.12, 5, 12, Math.PI]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </instancedMesh>
  );
}

function StonePavement() {
  const pavers = useMemo<BoxInstance[]>(() => {
    const palette = ["#697378", "#707a7e", "#667176", "#747d80"];
    const tiles: BoxInstance[] = [];
    const columns = 17;
    const rows = 12;
    const tileWidth = 8.32 / columns;
    const tileDepth = 5.82 / rows;

    for (let row = 0; row < rows; row += 1) {
      const offset = row % 2 === 0 ? 0 : tileWidth * 0.5;
      for (let column = -1; column <= columns; column += 1) {
        const x = -4.16 + tileWidth * 0.5 + column * tileWidth + offset;
        if (x < -4.16 || x > 4.16) continue;
        // The solid station footprint completely covers these tiles.
        if (Math.abs(x) < 3.72 && row >= 4 && row <= 7) continue;
        tiles.push({
          position: [x, 0.055, -2.91 + tileDepth * 0.5 + row * tileDepth],
          scale: [tileWidth - 0.025, 0.025, tileDepth - 0.025],
          color: palette[(row * 5 + column * 3 + 19) % palette.length],
        });
      }
    }
    return tiles;
  }, []);

  const frontInlays = useMemo<BoxInstance[]>(
    () => [
      { position: [-3.38, 0.083, 2.63], scale: [0.025, 0.015, 0.62] },
      { position: [-2.26, 0.083, 2.63], scale: [0.025, 0.015, 0.62] },
      { position: [2.26, 0.083, 2.63], scale: [0.025, 0.015, 0.62] },
      { position: [3.38, 0.083, 2.63], scale: [0.025, 0.015, 0.62] },
      { position: [0, 0.083, 2.95], scale: [3.4, 0.014, 0.018] },
    ],
    [],
  );

  const forecourtJoints = useMemo<BoxInstance[]>(
    () =>
      [-1.13, 0, 1.13].map((x) => ({
        position: [x, 0.087, 1.88] as Vec3,
        scale: [0.018, 0.01, 1.38] as Vec3,
      })),
    [],
  );

  return (
    <group>
      <mesh position={[0, 0.025, 0]} receiveShadow raycast={() => undefined}>
        <boxGeometry args={[8.5, 0.05, 6]} />
        <meshStandardMaterial color={COLORS.pavingDark} metalness={0.1} roughness={0.92} />
      </mesh>
      <StaticBoxes items={pavers} color="#ffffff" />
      <StaticBoxes
        items={frontInlays}
        color={COLORS.blue}
        emissive={COLORS.blueDark}
        emissiveIntensity={1.4}
        metalness={0.22}
        roughness={0.28}
      />
      <mesh position={[0, 0.073, 1.88]} receiveShadow raycast={() => undefined}>
        <boxGeometry args={[3.35, 0.018, 1.44]} />
        <meshStandardMaterial color="#798184" metalness={0.08} roughness={0.86} />
      </mesh>
      <StaticBoxes items={forecourtJoints} color="#4b575c" roughness={0.88} />
    </group>
  );
}

function buildStationDetails() {
  const panels = new TransitPanels();
  const trim: BoxInstance[] = [];
  function block(color: string, position: Vec3, scale: Vec3, rotation?: Vec3) {
    trim.push({ color, position, scale, rotation });
  }
  const bronze = "#a37b48";
  const copper = "#43665e";
  const stone = COLORS.limestoneLight;
  const iron = COLORS.metal;
  const windowTile = (lit: boolean): [number, number, number, number] =>
    [lit ? 512 : 640, 448, 128, 256];

  // Recessed wing windows, shared sills and the two rows of carved lintels.
  for (const side of [-1, 1]) {
    const center = side * 2.68;
    for (let i = 0; i < 5; i++) {
      const x = center - 0.92 + i * 0.46;
      for (const row of [0, 1]) {
        const y = 0.72 + row * 0.72;
        panels.upright(windowTile((i + row + side) % 3 !== 0), [x, y, 1.302], 0.244, 0.439);
        block(stone, [x, y - 0.249, 1.32], [0.322, 0.046, 0.101]);
        block(stone, [x, y + 0.249, 1.316], [0.31, 0.052, 0.084]);
        panels.upright(windowTile((i + row) % 3 === 1), [x, y, -1.387], 0.24, 0.445, Math.PI);
        if (side < 0) {
          panels.upright(windowTile((i + row) % 2 === 0), [-4.013, y, i * 0.46 - 0.98],
            0.25, 0.46, -Math.PI / 2);
        }
      }
      block(COLORS.limestoneHighlight, [x, 2.115, 1.354], [0.127, 0.106, 0.134]);
    }
    for (const z of [-1.397, 1.304]) {
      block(stone, [center, 1.078, z], [2.636, 0.062, 0.112]);
    }
    for (const x of [center - 1.221, center + 1.221]) {
      block(stone, [x, 1.176, 1.323], [0.102, 1.977, 0.104]);
    }

    // Low copper skylights break up the long flat roofs in the overview.
    block(iron, [center, 2.589, -0.332], [2.038, 0.056, 1.12]);
    for (const pitch of [-1, 1]) {
      const z = -0.332 + pitch * 0.51;
      const ridge = -0.332;
      const left = center - pitch * 0.96;
      const right = center + pitch * 0.96;
      panels.quad([192, 832, 512, 192], [left, 2.62, z], [right, 2.62, z],
        [right, 2.794, ridge], [left, 2.794, ridge]);
      block(copper, [center, 2.633, z], [2.00, 0.065, 0.059]);
      for (let j = -1; j <= 1; j++) {
        block(copper, [center + j * 0.95, 2.702, (ridge + z) / 2], [0.044, 0.052, 0.559],
          [pitch * 0.33, 0, 0]);
      }
    }
    for (const end of [-1, 1]) {
      const x = center + end * 0.959;
      const ridge: Vec3 = [x, 2.794, -0.332];
      panels.quad([2, 325, 14, 82], [x, 2.619, -0.332 + end * 0.51],
        [x, 2.619, -0.332 - end * 0.51], ridge, ridge);
    }
    block(copper, [center, 2.8, -0.332], [2, 0.057, 0.08]);

    // Hanging banners and framed departure boards in the forecourt.
    const banner = side * 1.777;
    block(bronze, [banner, 2.129, 1.488], [0.468, 0.045, 0.064]);
    block(iron, [banner, 1.729, 1.46], [0.366, 0.78, 0.048]);
    panels.upright([896, 448, 128, 256], [banner, 1.729, 1.49], 0.346, 0.75);
    const board = side * 2.635;
    block(iron, [board, 0.73, 1.872], [0.762, 0.513, 0.098]);
    for (const dx of [-0.276, 0.276]) block(iron, [board + dx, 0.28, 1.872], [0.052, 0.437, 0.055]);
    panels.upright([704, 832, 320, 192], [board, 0.732, 1.926], 0.709, 0.429);
    panels.upright([side < 0 ? 768 : 896, 704, 128, 128], [side * 0.691, 2.752, 1.322], 0.29, 0.29);
  }

  for (let i = -2; i <= 2; i++) {
    panels.upright([768, 448, 128, 256], [i * 0.52, 0.785, 1.384], 0.403, 1.05);
    panels.upright(windowTile(true), [i * 0.52, 1.7, 1.385], 0.394, 0.678);
    panels.upright(windowTile(i % 2 === 0), [i * 0.532, 1.462, -1.37], 0.371, 1.24, Math.PI);
  }
  for (let i = 0; i < 6; i++) {
    const x = -1.3 + i * 0.52;
    block(stone, [x, 0.381, 1.52], [0.254, 0.252, 0.254]);
    block(COLORS.limestoneHighlight, [x, 2.26, 1.52], [0.225, 0.072, 0.22]);
    block(bronze, [x, 2.208, 1.52], [0.17, 0.032, 0.17]);
  }
  block(bronze, [0, 2.404, 1.645], [2.428, 0.354, 0.066]);
  panels.upright([0, 704, 768, 128], [0, 2.407, 1.685], 2.378, 0.322);
  block(COLORS.limestoneLight, [0, 2.927, 1.303], [0.535, 0.528, 0.335]);
  panels.upright([0, 832, 192, 192], [0, 2.927, 1.477], 0.482, 0.482);
  block(copper, [0, 3.202, 1.304], [0.598, 0.058, 0.399]);
  block(copper, [0, 3.244, -0.43], [2.203, 0.043, 1.852]);
  for (let i = -4; i <= 4; i++) block(iron, [i * 0.236, 3.277, -0.43], [0.028, 0.04, 1.828]);
  panels.upright([0, 704, 768, 128], [0, 2.462, -1.387], 2.483, 0.413, Math.PI);

  // Wedge joints around the rail arch, kept clear of the moving coaches.
  for (let i = -7; i <= 7; i++) {
    const angle = i * Math.PI / 14;
    block(i === 0 ? stone : COLORS.limestoneShadow,
      [4.133, 1.075 + 1.12 * Math.cos(angle), 1.12 * Math.sin(angle)],
      [0.027, i === 0 ? 0.21 : 0.126, i === 0 ? 0.172 : 0.024], [angle, 0, 0]);
  }
  return { trim, artwork: panels.build() };
}

const station = buildStationDetails();

function Colonnade() {
  const columns = useMemo(() => Array.from({ length: 6 }, (_, index) => -1.3 + index * 0.52), []);
  const columnBodies = useMemo<BoxInstance[]>(
    () =>
      columns.map((x) => ({
        position: [x, 1.45, 1.52],
        scale: [0.092, 1.72, 0.092],
      })),
    [columns],
  );
  const columnBases = useMemo<BoxInstance[]>(
    () =>
      columns.map((x) => ({
        position: [x, 0.55, 1.52],
        scale: [0.13, 0.09, 0.13],
      })),
    [columns],
  );
  const columnCaps = useMemo<BoxInstance[]>(
    () =>
      columns.map((x) => ({
        position: [x, 2.34, 1.52],
        scale: [0.19, 0.09, 0.19],
      })),
    [columns],
  );
  return (
    <group>
      <mesh castShadow position={[0, 1.35, 1.285]} receiveShadow>
        <boxGeometry args={[2.86, 1.76, 0.18]} />
        <meshStandardMaterial color={COLORS.limestoneShadow} roughness={0.86} />
      </mesh>
      <StaticCylinders
        items={columnBodies}
        bottomRadius={1}
        castShadow
        color={COLORS.limestoneLight}
        radialSegments={10}
        roughness={0.81}
        topRadius={0.793}
      />
      <StaticCylinders
        items={columnBases}
        bottomRadius={1}
        color={COLORS.limestoneHighlight}
        radialSegments={10}
        roughness={0.83}
        topRadius={0.908}
      />
      <StaticBoxes items={columnCaps} color={COLORS.limestoneHighlight} roughness={0.8} />
      <mesh castShadow position={[0, 2.4, 1.48]} receiveShadow>
        <boxGeometry args={[3.08, 0.19, 0.32]} />
        <meshStandardMaterial color={COLORS.limestoneHighlight} roughness={0.82} />
      </mesh>
      <mesh castShadow position={[0, 2.54, 1.43]} receiveShadow>
        <boxGeometry args={[3.24, 0.095, 0.42]} />
        <meshStandardMaterial color={COLORS.limestone} roughness={0.83} />
      </mesh>
    </group>
  );
}

function BuildingShell() {
  const wingBodies = useMemo<BoxInstance[]>(
    () =>
      [-2.68, 2.68].map((x) => ({
        position: [x, 1.16, -0.05] as Vec3,
        scale: [2.65, 2.18, 2.66] as Vec3,
      })),
    [],
  );
  const lightBands = useMemo<BoxInstance[]>(
    () => [
      { position: [0, 0.22, 1.295], scale: [8.08, 0.075, 0.14] },
      { position: [0, 2.22, 1.331], scale: [7.84, 0.1, 0.14] },
    ],
    [],
  );
  const shadowBands = useMemo<BoxInstance[]>(
    () => [{ position: [0, 1.77, 1.313], scale: [7.96, 0.075, 0.14] }],
    [],
  );
  const lowerCornices = useMemo<BoxInstance[]>(
    () =>
      [-2.68, 2.68].map((x) => ({
        position: [x, 2.27, -0.05] as Vec3,
        scale: [2.9, 0.17, 2.9] as Vec3,
      })),
    [],
  );
  const middleCornices = useMemo<BoxInstance[]>(
    () =>
      [-2.68, 2.68].map((x) => ({
        position: [x, 2.37, -0.12] as Vec3,
        scale: [2.73, 0.08, 2.72] as Vec3,
      })),
    [],
  );
  const upperCornices = useMemo<BoxInstance[]>(
    () =>
      [-2.68, 2.68].map((x) => ({
        position: [x, 2.48, -0.32] as Vec3,
        scale: [2.36, 0.17, 2.1] as Vec3,
      })),
    [],
  );
  const parapets = useMemo<BoxInstance[]>(() => {
    const blocks: BoxInstance[] = [];
    for (const center of [-2.7, 2.7]) {
      for (let index = 0; index < 7; index += 1) {
        blocks.push({
          position: [center - 1.18 + index * 0.395, 2.42, 0.86],
          scale: [0.25, index % 3 === 1 ? 0.22 : 0.17, 0.22],
        });
      }
    }
    return blocks;
  }, []);

  return (
    <group>
      <StaticBoxes castShadow items={wingBodies} color={COLORS.limestone} roughness={0.9} />
      <mesh castShadow position={[0, 1.45, -0.05]} receiveShadow>
        <boxGeometry args={[2.92, 2.75, 2.62]} />
        <meshStandardMaterial color={COLORS.limestone} roughness={0.88} />
      </mesh>

      {/* Deep shadow bands make the masonry read as layered rather than a single block. */}
      <StaticBoxes items={lightBands} color={COLORS.limestoneLight} roughness={0.84} />
      <StaticBoxes items={shadowBands} color={COLORS.limestoneShadow} roughness={0.84} />

      {/* Wing cornices and stepped roof line. */}
      <StaticBoxes castShadow items={lowerCornices} color={COLORS.limestoneLight} roughness={0.8} />
      <StaticBoxes items={middleCornices} color={COLORS.limestoneShadow} roughness={0.82} />
      <StaticBoxes
        items={upperCornices}
        color="#55514a"
        metalness={0.1}
        roughness={0.72}
      />

      <mesh castShadow position={[0, 2.83, -0.09]} receiveShadow>
        <boxGeometry args={[3.1, 0.22, 2.78]} />
        <meshStandardMaterial color={COLORS.limestoneLight} roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 3.03, -0.28]} receiveShadow>
        <boxGeometry args={[2.62, 0.2, 2.24]} />
        <meshStandardMaterial color={COLORS.limestone} roughness={0.84} />
      </mesh>
      <mesh castShadow position={[0, 3.18, -0.43]} receiveShadow>
        <boxGeometry args={[2.18, 0.11, 1.84]} />
        <meshStandardMaterial color={COLORS.limestoneShadow} roughness={0.8} />
      </mesh>

      <StaticBoxes items={parapets} color={COLORS.limestoneLight} roughness={0.82} />
      <StaticBoxes items={station.trim} color="#ffffff" />
      <Colonnade />
      <UnionArtwork geometry={station.artwork} />
    </group>
  );
}

function EastRailPortal() {
  const { innerShape, surroundShape } = useMemo(() => {
    const createArch = (width: number, sideHeight: number, radius: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(-width * 0.5, 0);
      shape.lineTo(-width * 0.5, sideHeight);
      shape.absarc(0, sideHeight, radius, Math.PI, 0, true);
      shape.lineTo(width * 0.5, 0);
      shape.closePath();
      return shape;
    };

    const surround = createArch(2.38, 0.69, 1.19);
    const hole = createArch(2.08, 0.65, 1.04);
    surround.holes.push(hole);
    return { innerShape: createArch(2.08, 0.65, 1.04), surroundShape: surround };
  }, []);

  const sideStonework = useMemo<BoxInstance[]>(
    () => [
      { position: [4.035, 0.75, -1.2], scale: [0.12, 1.3, 0.28] },
      { position: [4.035, 0.75, 1.2], scale: [0.12, 1.3, 0.28] },
      { position: [4.035, 1.98, 0], scale: [0.12, 0.58, 2.68] },
      { position: [4.095, 0.4, -1.18], scale: [0.16, 0.12, 0.12] },
      { position: [4.095, 0.4, 1.18], scale: [0.16, 0.12, 0.12] },
    ],
    [],
  );

  return (
    <group>
      <StaticBoxes items={sideStonework} color={COLORS.limestone} roughness={0.89} />
      <mesh position={[4.101, 0.39, 0]} rotation-y={Math.PI / 2} raycast={() => undefined}>
        <shapeGeometry args={[innerShape]} />
        <meshBasicMaterial color="#02070b" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[4.118, 0.39, 0]} rotation-y={Math.PI / 2} raycast={() => undefined}>
        <shapeGeometry args={[surroundShape]} />
        <meshStandardMaterial
          color={COLORS.limestoneLight}
          metalness={0.04}
          roughness={0.82}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[4.126, 0.43, 0]} rotation-y={Math.PI / 2} raycast={() => undefined}>
        <planeGeometry args={[0.94, 0.035]} />
        <meshBasicMaterial color={COLORS.blue} toneMapped={false} />
      </mesh>
      <mesh position={[4.132, 1.24, 0]} rotation-y={Math.PI / 2} raycast={() => undefined}>
        <planeGeometry args={[0.54, 0.028]} />
        <meshBasicMaterial
          blending={THREE.AdditiveBlending}
          color={COLORS.blue}
          depthWrite={false}
          opacity={0.68}
          transparent
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function EntranceStepsAndDoors() {
  const steps = useMemo<BoxInstance[]>(
    () =>
      [0, 1, 2].map((step) => ({
        position: [0, 0.1 + step * 0.055, 1.69 - step * 0.13],
        scale: [3.35 - step * 0.18, 0.11, 0.3],
      })),
    [],
  );
  const finialPosts = useMemo<BoxInstance[]>(
    () =>
      [-1.56, 1.56].map((x) => ({
        position: [x, 0.62, 1.72] as Vec3,
        scale: [0.11, 0.65, 0.11] as Vec3,
      })),
    [],
  );
  const finialCaps = useMemo<BoxInstance[]>(
    () =>
      [-1.56, 1.56].map((x) => ({
        position: [x, 0.97, 1.72] as Vec3,
        scale: [0.1, 0.1, 0.1] as Vec3,
      })),
    [],
  );

  return (
    <group>
      <StaticBoxes castShadow items={steps} color={COLORS.limestoneLight} roughness={0.9} />
      <StaticBoxes items={finialPosts} color={COLORS.limestoneHighlight} roughness={0.84} />
      <StaticSpheres items={finialCaps} color={COLORS.limestoneHighlight} roughness={0.76} />
    </group>
  );
}

function PlazaPlanters() {
  const { bodies, foliage, soil } = useMemo(() => {
    const planters: Array<{ x: number; z: number; scale: number }> = [
      { x: -3.42, z: 2.05, scale: 0.9 },
      { x: -2.42, z: 2.48, scale: 0.76 },
      { x: 2.42, z: 2.48, scale: 0.76 },
      { x: 3.42, z: 2.05, scale: 0.9 },
    ];
    const bodyItems: BoxInstance[] = [];
    const soilItems: BoxInstance[] = [];
    const foliageItems: BoxInstance[] = [];

    planters.forEach(({ x, z, scale }) => {
      bodyItems.push({
        position: [x, 0.22 * scale, z],
        scale: [0.34 * scale, 0.4 * scale, 0.34 * scale],
      });
      soilItems.push({
        position: [x, 0.425 * scale, z],
        scale: [0.26 * scale, 0.035 * scale, 0.26 * scale],
      });
      foliageItems.push({
        position: [x, 0.56 * scale, z],
        scale: [0.31 * scale, 0.31 * scale, 0.31 * scale],
        color: COLORS.foliage,
      });
      for (let index = 0; index < 3; index += 1) {
        const angle = index * 2.1;
        foliageItems.push({
          position: [
            x + Math.cos(angle) * 0.19 * scale,
            (0.58 + index * 0.035) * scale,
            z + Math.sin(angle) * 0.19 * scale,
          ],
          scale: [0.18 * scale, 0.18 * scale, 0.18 * scale],
          color: index === 1 ? "#21503d" : "#183f33",
        });
      }
    });

    return { bodies: bodyItems, foliage: foliageItems, soil: soilItems };
  }, []);

  return (
    <group>
      <StaticCylinders
        items={bodies}
        bottomRadius={1}
        color={COLORS.planter}
        metalness={0.38}
        radialSegments={12}
        roughness={0.55}
        topRadius={0.882}
      />
      <StaticCylinders items={soil} color="#3d3329" radialSegments={12} roughness={1} />
      <StaticSpheres items={foliage} color="#ffffff" roughness={0.95} />
    </group>
  );
}

function PlazaLamps() {
  const { bulbs, housings, poles } = useMemo(() => {
    const lamps: Vec3[] = [
      [-3.86, 0, 2.72],
      [-1.88, 0, 2.78],
      [1.88, 0, 2.78],
      [3.86, 0, 2.72],
    ];
    return {
      bulbs: lamps.map(([x, , z]) => ({
        position: [x, 0.94, z] as Vec3,
        scale: [0.07, 0.07, 0.07] as Vec3,
      })),
      housings: lamps.map(([x, , z]) => ({
        position: [x, 0.92, z] as Vec3,
        scale: [0.075, 0.19, 0.075] as Vec3,
      })),
      poles: lamps.map(([x, , z]) => ({
        position: [x, 0.46, z] as Vec3,
        scale: [0.055, 0.86, 0.055] as Vec3,
      })),
    };
  }, []);

  return (
    <group>
      <StaticCylinders
        items={poles}
        bottomRadius={1}
        color={COLORS.metal}
        metalness={0.76}
        radialSegments={8}
        roughness={0.36}
        topRadius={0.636}
      />
      <StaticCylinders
        items={housings}
        bottomRadius={1}
        color={COLORS.metalLight}
        metalness={0.58}
        radialSegments={8}
        roughness={0.35}
        topRadius={1.6}
      />
      <StaticSpheres
        items={bulbs}
        color="#ffd59a"
        emissive="#ffbd6c"
        emissiveIntensity={3.4}
        receiveShadow={false}
      />
    </group>
  );
}

function BicycleRacks() {
  const racks = useMemo<BoxInstance[]>(
    () =>
      [-0.72, -0.36, 0, 0.36, 0.72].map((x) => ({
        position: [x, 0.18, 0],
        rotation: [Math.PI / 2, 0, 0],
        scale: [0.18, 0.18, 0.18],
      })),
    [],
  );
  return (
    <group position={[-2.75, 0.11, 2.8]} raycast={() => undefined}>
      <StaticTori items={racks} color={COLORS.metalLight} metalness={0.82} roughness={0.28} />
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[1.75, 0.055, 0.18]} />
        <meshStandardMaterial color={COLORS.metal} metalness={0.58} roughness={0.44} />
      </mesh>
    </group>
  );
}

function Bollards() {
  const positions = useMemo<BoxInstance[]>(
    () =>
      Array.from({ length: 9 }, (_, index) => ({
        position: [-1.6 + index * 0.4, 0.22, 2.74] as Vec3,
        scale: [0.075, 0.28, 0.075] as Vec3,
      })),
    [],
  );
  return <StaticBoxes items={positions} color="#303c42" metalness={0.7} roughness={0.36} />;
}

/**
 * A code-native, night-lit interpretation of Toronto Union Station. The
 * component is centred on an 8.5 x 6.0 parcel, faces local +z, and reserves
 * an arched rail portal on local +x. Its portal threshold aligns with a
 * rail-deck top near y=0.42.
 */
export default function UnionStationDetailed() {
  return (
    <group>
      <StonePavement />
      <BuildingShell />
      <EastRailPortal />
      <EntranceStepsAndDoors />
      <PlazaPlanters />
      <PlazaLamps />
      <BicycleRacks />
      <Bollards />
    </group>
  );
}
