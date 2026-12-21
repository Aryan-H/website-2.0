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
  metalness = 0.1,
  roughness = 0.75,
  vertexColors = false,
  fog = true,
}: {
  items: BoxItem[];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
  vertexColors?: boolean;
  fog?: boolean;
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
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={metalness}
        roughness={roughness}
        vertexColors={vertexColors}
        fog={fog}
      />
    </instancedMesh>
  );
}

function Shrubs({ items }: { items: BoxItem[] }) {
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
      <meshStandardMaterial color="#ffffff" roughness={0.96} />
    </instancedMesh>
  );
}

const BLOCK_ZS = [9.75, 3.25, -3.25, -9.75] as const;
const LAWNS = { drive: "#417745", picket: "#53844a", cedar: "#467e50", hedge: "#59894a" };
const GARDENS = [
  ["picket", "drive", "cedar", "hedge"],
  ["drive", "hedge", "picket"],
  ["cedar", "picket", "hedge", "drive"],
  ["hedge", "cedar", "drive"],
] as const;
const BRICK_COLORS = ["#a94d31", "#bd6038", "#963f2c", "#c66c40"] as const;
const ROOF_COLORS = ["#25292d", "#302b2b", "#20282d", "#342b29"] as const;

function BangladeshFlag() {
  return (
    <group position={[1.24, 0, BLOCK_ZS[0] + 0.76]}>
      <mesh position={[0, 0.76, 0]} raycast={() => undefined}>
        <cylinderGeometry args={[0.025, 0.035, 1.48, 10]} />
        <meshStandardMaterial color="#aeb8bc" metalness={0.78} roughness={0.3} />
      </mesh>
      <mesh position={[0.42, 1.18, 0]} raycast={() => undefined}>
        <planeGeometry args={[0.8, 0.48]} />
        <meshBasicMaterial color="#006a4e" side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0.35, 1.18, 0.008]} raycast={() => undefined}>
        <circleGeometry args={[0.145, 32]} />
        <meshBasicMaterial color="#f42a41" side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.51, 0]} raycast={() => undefined}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshStandardMaterial color="#c6d0d3" metalness={0.75} roughness={0.28} />
      </mesh>
    </group>
  );
}

export default function BrickHouseStreet() {
  const details = useMemo(() => {
    const lots: BoxItem[] = [];
    const sidewalks: BoxItem[] = [];
    const bodies: BoxItem[] = [];
    const waterfrontWhiteBodies: BoxItem[] = [];
    const waterfrontBrickBodies: BoxItem[] = [];
    const foundations: BoxItem[] = [];
    const roofPanels: BoxItem[] = [];
    const chimneys: BoxItem[] = [];
    const windows: BoxItem[] = [];
    const doors: BoxItem[] = [];
    const lintels: BoxItem[] = [];
    const brickCourses: BoxItem[] = [];
    const steps: BoxItem[] = [];
    const railings: BoxItem[] = [];
    const shrubs: BoxItem[] = [];
    const houseTrim: BoxItem[] = [];
    const porchLights: BoxItem[] = [];

    // Local +X points from the porches toward the street.
    const trim = (position: Vec3, scale: Vec3, color: string) =>
      houseTrim.push({ position, scale, color });
    const bush = (x: number, y: number, z: number, radius: number, color: string) =>
      shrubs.push({ position: [x, y, z], scale: [radius, radius * 1.1, radius], color });

    function tree(x: number, z: number, color: string) {
      trim([x, 0.45, z], [0.085, 0.72, 0.085], "#78503a");
      bush(x, 0.93, z, 0.35, color);
      bush(x - 0.12, 1.23, z + 0.06, 0.24, color);
    }

    function driveway(start: number, z: number, paint?: string) {
      trim([(start + 2.84) / 2, 0.114, z], [2.84 - start, 0.046, 0.62], "#727478");
      for (const side of [-1, 1]) {
        trim([(start + 2.32) / 2, 0.134, z + side * 0.3], [2.32 - start, 0.03, 0.04], "#c4b6a4");
      }
      if (!paint) return;
      const x = start + 0.61;
      trim([x, 0.28, z], [0.98, 0.2, 0.45], paint);
      trim([x - 0.05, 0.44, z], [0.56, 0.15, 0.4], "#233e51");
      trim([x - 0.05, 0.525, z], [0.52, 0.04, 0.41], paint);
      for (const side of [-1, 1]) {
        trim([x + side * 0.3, 0.22, z], [0.18, 0.17, 0.49], "#19212a");
        trim([x + 0.49, 0.32, z + side * 0.15], [0.02, 0.06, 0.11], "#ffdfa1");
      }
    }

    function garden(front: number, z: number, door: number, width: number, style: keyof typeof LAWNS) {
      const side = door > 0 ? -1 : 1;
      const bed = z + side * (width / 2 - 0.32);
      const pathStart = front + 0.49;
      const slab = (2.32 - pathStart) / 4;
      for (let i = 0; i < 4; i++) {
        trim([pathStart + (i + 0.5) * slab, 0.126, z + door],
          [slab - 0.025, 0.04, 0.34], style === "cedar" ? "#be8260" : "#b8b4aa");
      }
      if (style === "drive") {
        driveway(front + 0.52, z + side * (width / 2 - 0.36), width > 1.3 ? (door > 0 ? "#a94338" : "#d1cabb") : undefined);
        return;
      }

      const wood = style === "picket" ? "#eee2c9" : "#ae754d";
      const fenceZ = z + side * (width / 2 - 0.04);
      const length = width / 2 + Math.abs(door) - 0.28;
      const middle = fenceZ - side * length / 2;
      // Stop the front fence at the path, leaving an open gate.
      if (style === "hedge") {
        trim([2.12, 0.25, middle], [0.21, 0.29, length], "#45864c");
        tree(1.48, bed, width > 1.3 ? "#d78140" : "#70a74f");
      } else {
        for (const y of [0.2, 0.35]) {
          trim([2.18, y, middle], [0.045, 0.05, length], wood);
          trim([(front + 2.18) / 2, y, fenceZ], [2.18 - front, 0.05, 0.04], wood);
        }
        for (const x of [front + 0.1, 2.18]) trim([x, 0.28, fenceZ], [0.06, 0.4, 0.06], wood);
        trim([2.18, 0.28, fenceZ - side * length], [0.065, 0.4, 0.065], wood);
        if (style === "picket") {
          for (let i = 1; i < 5; i++) trim([2.18, 0.28, fenceZ - side * length * i / 5], [0.04, 0.36, 0.055], wood);
        }
        trim([1.74, 0.16, bed], [0.4, 0.1, 0.34], "#81482e");
        for (const d of [-0.1, 0, 0.1]) {
          bush(1.74 + d, 0.24, bed + d, 0.09, d === 0 ? "#f8be49" : "#e36570");
        }
      }
      if (style === "cedar") {
        trim([2.18, 0.51, fenceZ - side * length], [0.16, 0.12, 0.12], "#ab3940");
      }
      bush(front + 0.28, 0.3, z - door, 0.19, "#539155");
    }

    BLOCK_ZS.forEach((blockZ, blockIndex) => {
      lots.push({ position: [0, 0.04, blockZ], scale: [5.68, 0.08, 4.82] });
      sidewalks.push({ position: [2.47, 0.1, blockZ], scale: [0.34, 0.08, 4.82] });

      const gardens = GARDENS[blockIndex];
      const width = gardens.length === 3 ? 1.56 : 1.16;
      gardens.forEach((style, houseIndex) => {
        const zOffset = (houseIndex - (gardens.length - 1) / 2) * width;
        const variant = (blockIndex + houseIndex) % 4;
        const height = 1.35 + ((blockIndex * 3 + houseIndex * 5) % 7) * 0.075;
        const bodyX = blockIndex === 0 ? -0.28 : -0.92 + variant * 0.14;
        const houseZ = blockZ + zOffset;
        const frontX = bodyX + 0.98;
        const doorOffset = (houseIndex + blockIndex) % 2 === 0 ? -0.28 : 0.28;
        trim([0, 0.093, houseZ], [5.24, 0.034, width], LAWNS[style]);
        garden(frontX, houseZ, doorOffset, width, style);

        // Back gardens along the opposite sidewalk.
        const back = bodyX - 1;
        trim([(-2.48 + back) / 2, 0.32, houseZ - width / 2],
          [2.48 + back, 0.46, 0.05], "#955f40");
        trim([-2.48, 0.3, houseZ], [0.055, 0.42, width], "#ae7956");
        if (variant % 2) tree((-2.48 + back) / 2, houseZ, variant === 1 ? "#56894d" : "#b55742");
        else trim([back - 0.22, 0.16, houseZ], [0.45, 0.1, 0.76], "#b18966");

        foundations.push({
          position: [bodyX, 0.18, houseZ],
          scale: [2.02, 0.3, 1.08],
          color:
            blockIndex === 0
              ? variant % 2
                ? "#777772"
                : "#888681"
              : variant % 2
                ? "#554942"
                : "#62554b",
        });
        const body: BoxItem = {
          position: [bodyX, 0.3 + height * 0.5, houseZ],
          scale: [1.94, height, 1.05],
          color:
            blockIndex === 0
              ? variant % 2
                ? "#deddd7"
                : "#f0eee7"
              : BRICK_COLORS[variant],
        };
        (blockIndex === 0 ? waterfrontWhiteBodies : bodies).push(body);

        const flat = blockIndex !== 0 && (variant === 2 || (blockIndex === 2 && variant === 3));
        if (flat) {
          roofPanels.push({ position: [bodyX, height + 0.33, houseZ], scale: [2.04, 0.1, 1.13], color: "#41474b" });
          trim([frontX, height + 0.42, houseZ], [0.14, 0.14, 1.14], "#c4ad90");
          trim([bodyX + 0.24, height + 0.45, houseZ], [0.4, 0.13, 0.42], "#687882");
        } else {
          for (const side of [-1, 1]) {
            roofPanels.push({
              position: [bodyX, height + 0.48, houseZ + side * 0.25],
              rotation: [side * 0.52, 0, 0],
              scale: [2.16, 0.09, 0.66],
              color: ROOF_COLORS[variant],
            });
          }
        }

        chimneys.push({
          position: [bodyX - 0.48, height + 0.63, houseZ - 0.3],
          scale: [0.22, 0.58, 0.18],
          color:
            blockIndex === 0
              ? variant % 2
                ? "#aaa8a1"
                : "#c4c1b8"
              : variant % 2
                ? "#9f472f"
                : "#853925",
        });

        [0.72, 1.18].forEach((y, floor) => {
          [-0.28, 0.28].forEach((offset, column) => {
            if (floor === 0 && Math.abs(offset - doorOffset) < 0.1) return;
            windows.push({
              position: [frontX + 0.018, y, houseZ + offset],
              scale: [0.035, 0.27, 0.24],
              color:
                (blockIndex + houseIndex + floor + column) % 5 === 0
                  ? "#e7c58f"
                  : "#557f94",
            });
            if (blockIndex === 0 || variant !== 3) {
              const z = houseZ + offset;
              houseTrim.push(
                { position: [frontX + 0.045, y, z], scale: [0.019, 0.27, 0.019], color: "#eeeae0" },
                { position: [frontX + 0.045, y + 0.04, z], scale: [0.019, 0.019, 0.24], color: "#eeeae0" },
                { position: [frontX + 0.048, y - 0.15, z], scale: [0.103, 0.036, 0.314], color: "#eeeae0" },
              );
            }
            lintels.push({
              position: [frontX + 0.04, y + 0.18, houseZ + offset],
              scale: [0.055, 0.055, 0.32],
            });
          });
        });

        doors.push({
          position: [frontX + 0.025, 0.52, houseZ + doorOffset],
          scale: [0.05, 0.68, 0.3],
          color:
            blockIndex === 0
              ? variant % 2
                ? "#202c35"
                : "#31566b"
              : ["#21746d", "#953b32", "#294464", "#cb893e"][variant],
        });
        lintels.push({
          position: [frontX + 0.045, 0.9, houseZ + doorOffset],
          scale: [0.055, 0.06, 0.38],
        });

        if (blockIndex === 0) {
          const doorZ = houseZ + doorOffset;
          const ivory = "#eeeae0";
          const slate = "#425967";
          const trim = (position: Vec3, scale: Vec3, color = ivory) =>
            houseTrim.push({ position, scale, color });

          // The porch posts sit on the same line as the existing front rails.
          trim([0.91, 0.961, doorZ], [0.46, 0.055, 0.49], slate);
          trim([1.13, 0.919, doorZ], [0.048, 0.041, 0.49]);
          trim([0.76, 0.69, doorZ], [0.024, 0.19, 0.19], "#7997a0");
          trim([0.77, 0.46, doorZ + 0.105], [0.038, 0.043, 0.037], "#e4b368");
          trim([1.2, 0.106, doorZ], [0.27, 0.085, 0.48], "#a59e93");
          porchLights.push({ position: [0.945, 0.889, doorZ], scale: [0.11, 0.068, 0.115] });
          for (const side of [-1, 1]) {
            trim([1.075, 0.55, doorZ + side * 0.202], [0.041, 0.75, 0.041]);
            trim([0.9, 0.506, doorZ + side * 0.27], [0.36, 0.035, 0.04], slate);
            trim([0.718, 0.57, doorZ + side * 0.17], [0.046, 0.73, 0.036]);

            houseTrim.push({
              position: [0.808, height + 0.478, houseZ + side * 0.25],
              rotation: [side * 0.52, 0, 0],
              scale: [0.038, 0.05, 0.66],
              color: ivory,
            });
          }
          trim([bodyX - 0.48, height + 0.938, houseZ - 0.3], [0.28, 0.055, 0.24], slate);
          trim([0.71, height + 0.123, houseZ], [0.052, 0.18, 0.22], slate);
          for (const dy of [-0.05, 0, 0.05]) {
            trim([0.744, height + 0.123 + dy, houseZ], [0.025, 0.017, 0.192]);
          }

        } else {
          const door = houseZ + doorOffset;
          const wide = variant === 1 || variant === 3;
          const awning = wide ? houseZ : door;
          const paint = ["#408078", "#c39b69", "#496174", "#8c4641"][variant];
          trim([frontX + 0.21, 0.97, awning], [0.52, 0.075, wide ? 1.1 : 0.49], paint);
          trim([frontX + 0.46, 0.93, awning], [0.04, 0.05, wide ? 1.1 : 0.5], "#e9d6ab");
          trim([frontX + 0.06, 0.69, door], [0.025, 0.19, 0.18], "#8aa6af");
          porchLights.push({ position: [frontX + 0.18, 0.896, door], scale: [0.09, 0.08, 0.1] });
          if (wide) {
            trim([frontX + 0.21, 0.16, houseZ], [0.41, 0.13, 1.08], "#ae8d73");
            for (const side of [-1, 1]) trim([frontX + 0.4, 0.56, houseZ + side * 0.48], [0.055, 0.75, 0.055], "#ded1ba");
          }
        }

        for (const y of [0.72, 1.18]) {
          windows.push({ position: [back + 0.025, y, houseZ], scale: [0.034, 0.29, 0.48], color: variant === 1 ? "#efba78" : "#557f94" });
          trim([back, y - 0.16, houseZ], [0.09, 0.04, 0.55], "#d4c4ad");
        }
        // Keep the shared walls plain and carry the windows around both ends.
        if (houseIndex === 0 || houseIndex === gardens.length - 1) {
          const end = houseIndex === 0 ? -1 : 1;
          const z = houseZ + end * 0.54;
          for (const x of [bodyX - 0.54, bodyX + 0.505]) {
            for (const y of [0.72, 1.18]) {
              windows.push({ position: [x, y, z], scale: [0.31, 0.3, 0.037],
                color: x < bodyX && y > 1 ? "#f3c081" : "#557f94" });
              trim([x, y, z + end * 0.024], [0.022, 0.3, 0.024], "#dad3c5");
              trim([x, y + 0.04, z + end * 0.024], [0.31, 0.02, 0.024], "#dad3c5");
              trim([x, y - 0.163, z], [0.39, 0.045, 0.124], "#dad3c5");
              trim([x, y + 0.17, z], [0.37, 0.046, 0.086], "#425967");
            }
          }
        }

        [0.52, 0.82, 1.12].forEach((y) => {
          brickCourses.push({
            position: [frontX + 0.006, y, houseZ],
            scale: [0.018, 0.018, 1.01],
            color:
              blockIndex === 0
                ? variant % 2
                  ? "#bab8b1"
                  : "#cbc8bf"
                : variant % 2
                  ? "#713022"
                  : "#7f3726",
          });
        });

        steps.push(
          { position: [frontX + 0.21, 0.12, houseZ + doorOffset], scale: [0.36, 0.16, 0.52] },
          { position: [frontX + 0.45, 0.11, houseZ + doorOffset], scale: [0.2, 0.08, 0.5] },
        );
        [-1, 1].forEach((side) => {
          railings.push({
            position: [frontX + 0.25, 0.31, houseZ + doorOffset + side * 0.27],
            scale: [0.035, 0.39, 0.035],
          });
        });
      });

      if (blockIndex === 0) {
        const coastalHouseX = -0.25;
        const coastalHouseZ = blockZ + 4.2;
        const coastalHouseFrontX = 0.73;

        lots.push({
          position: [0, 0.04, coastalHouseZ],
          scale: [5.68, 0.08, 3.2],
        });
        sidewalks.push({
          position: [2.47, 0.1, coastalHouseZ],
          scale: [0.34, 0.08, 3.2],
        });

        trim([0, 0.093, coastalHouseZ], [5.24, 0.034, 3.16], "#4b8246");
        driveway(0.82, coastalHouseZ + 0.82, "#6584a4");
        trim([1.74, 0.12, coastalHouseZ], [1.16, 0.045, 0.45], "#b8b4aa");
        trim([2.16, 0.27, coastalHouseZ - 0.91], [0.22, 0.34, 1.23], "#42834d");
        trim([-2.24, 0.38, coastalHouseZ - 0.38], [0.08, 0.57, 2.26], "#a16b4a");
        tree(-1.74, coastalHouseZ - 0.84, "#c7663c");
        tree(1.43, coastalHouseZ - 1.06, "#649b50");
        trim([1, 1.01, coastalHouseZ], [0.62, 0.09, 0.77], "#456074");
        porchLights.push({ position: [1, 0.92, coastalHouseZ], scale: [0.12, 0.09, 0.12] });
        for (const side of [-1, 1]) {
          trim([1.24, 0.54, coastalHouseZ + side * 0.34], [0.06, 0.87, 0.06], "#e1d5bf");
          for (const y of [0.78, 1.34]) {
            const z = coastalHouseZ + side * 1.05;
            windows.push({ position: [-0.25, y, z], scale: [0.55, 0.33, 0.04], color: "#7295a4" });
            trim([-0.25, y, z + side * 0.02], [0.03, 0.33, 0.035], "#dfd3bf");
            trim([-0.25, y - 0.18, z], [0.65, 0.04, 0.11], "#dfd3bf");
          }
        }

        foundations.push({
          position: [coastalHouseX, 0.19, coastalHouseZ],
          scale: [2.04, 0.32, 2.18],
          color: "#65544b",
        });
        waterfrontBrickBodies.push({
          position: [coastalHouseX, 1.14, coastalHouseZ],
          scale: [1.94, 1.88, 2.08],
          color: "#ad5136",
        });
        [-1, 1].forEach((side) => {
          roofPanels.push({
            position: [coastalHouseX, 2.18, coastalHouseZ + side * 0.48],
            rotation: [side * 0.5, 0, 0],
            scale: [2.2, 0.1, 1.24],
            color: "#27292b",
          });
        });
        chimneys.push({
          position: [coastalHouseX - 0.42, 2.36, coastalHouseZ - 0.52],
          scale: [0.18, 0.52, 0.18],
          color: "#843b2b",
        });
        [0.78, 1.34].forEach((y) => {
          [-0.56, 0.56].forEach((zOffset) => {
            windows.push({
              position: [coastalHouseFrontX, y, coastalHouseZ + zOffset],
              scale: [0.04, 0.32, 0.3],
              color: y > 1 ? "#6d9bb1" : "#e6b979",
            });
            lintels.push({
              position: [coastalHouseFrontX + 0.025, y + 0.21, coastalHouseZ + zOffset],
              scale: [0.055, 0.055, 0.4],
            });
          });
        });
        [0.52, 0.86, 1.2, 1.54].forEach((y) => {
          brickCourses.push({
            position: [coastalHouseFrontX + 0.008, y, coastalHouseZ],
            scale: [0.02, 0.018, 2.02],
            color: "#763123",
          });
        });
        doors.push({
          position: [coastalHouseFrontX + 0.01, 0.53, coastalHouseZ],
          scale: [0.055, 0.76, 0.34],
          color: "#273c47",
        });
        steps.push(
          {
            position: [coastalHouseFrontX + 0.18, 0.13, coastalHouseZ],
            scale: [0.32, 0.16, 0.62],
          },
          {
            position: [coastalHouseFrontX + 0.38, 0.115, coastalHouseZ],
            scale: [0.16, 0.08, 0.74],
          },
        );
        shrubs.push({
          position: [coastalHouseFrontX + 0.3, 0.28, coastalHouseZ - 0.7],
          scale: [0.24, 0.3, 0.24],
          color: "#24513a",
        });
      }
    });

    return {
      bodies,
      brickCourses,
      chimneys,
      doors,
      foundations,
      houseTrim,
      porchLights,
      lintels,
      lots,
      railings,
      roofPanels,
      shrubs,
      sidewalks,
      steps,
      windows,
      waterfrontBrickBodies,
      waterfrontWhiteBodies,
    };
  }, []);

  return (
    <group>
      <Boxes items={details.lots} color="#17241d" roughness={0.96} />
      <Boxes items={details.sidewalks} color="#747b7b" metalness={0.06} roughness={0.86} />
      <Boxes items={details.foundations} color="#ffffff" metalness={0.08} roughness={0.9} vertexColors />
      <Boxes items={details.bodies} color="#ffffff" metalness={0.02} roughness={0.9} vertexColors />
      <Boxes
        items={details.waterfrontBrickBodies}
        color="#ffffff"
        emissive="#6d2a1d"
        emissiveIntensity={0.38}
        metalness={0.02}
        roughness={0.9}
        vertexColors
        fog={false}
      />
      <Boxes
        items={details.waterfrontWhiteBodies}
        color="#ffffff"
        emissive="#c9c7c0"
        emissiveIntensity={0.48}
        metalness={0.02}
        roughness={0.88}
        vertexColors
        fog={false}
      />
      <Boxes items={details.roofPanels} color="#ffffff" metalness={0.16} roughness={0.72} vertexColors />
      <Boxes items={details.chimneys} color="#ffffff" roughness={0.88} vertexColors />
      <Boxes
        items={details.windows}
        color="#ffffff"
        emissive="#a96d35"
        emissiveIntensity={0.16}
        metalness={0.34}
        roughness={0.28}
        vertexColors
      />
      <Boxes items={details.doors} color="#ffffff" metalness={0.24} roughness={0.48} vertexColors />
      <Boxes items={details.lintels} color="#b8aa95" roughness={0.8} />
      <Boxes items={details.brickCourses} color="#ffffff" roughness={0.92} vertexColors />
      <Boxes items={details.steps} color="#827b72" roughness={0.88} />
      <Boxes items={details.railings} color="#3d4b50" metalness={0.74} roughness={0.38} />
      <Shrubs items={details.shrubs} />
      <Boxes items={details.houseTrim} color="#ffffff" roughness={0.76} fog={false} />
      <Boxes items={details.porchLights} color="#ffe8b1" emissive="#ffb55f" emissiveIntensity={0.94} />
      <BangladeshFlag />
    </group>
  );
}
