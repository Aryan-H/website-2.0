"use client";

import { useTexture } from "@react-three/drei";
import * as THREE from "three";

type Point = [number, number, number];
type Tile = [left: number, top: number, width: number, height: number];

// One static mesh per independently moving object, all sampling the same atlas.
export class TransitPanels {
  private positions: number[] = [];
  private uvs: number[] = [];
  private indices: number[] = [];

  quad([x, y, width, height]: Tile, bl: Point, br: Point, tr: Point, tl: Point) {
    const base = this.positions.length / 3;
    this.positions.push(...bl, ...br, ...tr, ...tl);
    const u = (x + 2) / 1024;
    const v = 1 - (y + height - 2) / 1024;
    const right = (x + width - 2) / 1024;
    const top = 1 - (y + 2) / 1024;
    this.uvs.push(u, v, right, v, right, top, u, top);
    this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  upright(tile: Tile, [x, y, z]: Point, width: number, height: number, yaw = 0) {
    const dx = Math.cos(yaw) * width / 2;
    const dz = -Math.sin(yaw) * width / 2;
    const bottom = y - height / 2;
    const top = y + height / 2;
    this.quad(tile, [x - dx, bottom, z - dz], [x + dx, bottom, z + dz],
      [x + dx, top, z + dz], [x - dx, top, z - dz]);
  }

  // Crop the round mechanical hub in the roof artwork to an octagonal wheel.
  wheel(x: number, y: number, side: number) {
    const base = this.positions.length / 3;
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const u = Math.cos(angle);
      const v = Math.sin(angle);
      this.positions.push(x + side * u * 0.081, y + v * 0.081, side * 0.234);
      this.uvs.push((260 + 54 * u) / 1024, 1 - (374 - 54 * v) / 1024);
      if (i >= 2) this.indices.push(base, base + i - 1, base + i);
    }
  }

  build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(this.uvs, 2));
    geometry.setIndex(this.indices);
    geometry.computeBoundingSphere();
    return geometry;
  }
}

export function UnionArtwork({ geometry }: { geometry: THREE.BufferGeometry }) {
  const atlas = useTexture("/union-transit.svg", (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  });
  return (
    <mesh geometry={geometry} raycast={() => undefined}>
      <meshBasicMaterial map={atlas} color="#c8d0df" toneMapped={false} />
    </mesh>
  );
}
