"use client";

import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { TransitPanels } from "./UnionArtwork";

export type Point = [number, number, number];
const cube = new THREE.BoxGeometry();
const sphere = new THREE.IcosahedronGeometry(1, 0);
const pole = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
const up = new THREE.Vector3(0, 1, 0);

// Bake fixed decorations into one indexed mesh per finish per block. Keep
// the original hard edges on boxes and the smooth normals on curved pieces.
class Surface {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private indices: number[] = [];
  private point = new THREE.Vector3();
  private tint = new THREE.Color();
  private normalMatrix = new THREE.Matrix3();

  add(geometry: THREE.BufferGeometry, color: string, matrix: THREE.Matrix4, vertexColors = false) {
    const base = this.positions.length / 3;
    const { position, normal } = geometry.attributes;
    this.tint.set(color);
    this.normalMatrix.getNormalMatrix(matrix);
    for (let i = 0; i < position.count; i++) {
      const v = this.point.fromBufferAttribute(position, i).applyMatrix4(matrix);
      this.positions.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyNormalMatrix(this.normalMatrix);
      this.normals.push(v.x, v.y, v.z);
      if (vertexColors) this.tint.fromBufferAttribute(geometry.attributes.color, i);
      this.colors.push(this.tint.r, this.tint.g, this.tint.b);
    }
    const index = geometry.index;
    for (let i = 0; i < (index?.count ?? position.count); i++) {
      this.indices.push(base + (index ? index.getX(i) : i));
    }
  }

  box(at: Point, size: Point, color: string, rotation?: Point) {
    const m = new THREE.Matrix4();
    if (rotation) m.makeRotationFromEuler(new THREE.Euler(...rotation));
    this.add(cube, color, m.scale(new THREE.Vector3(...size)).setPosition(...at));
  }

  bud(at: Point, size: Point, color: string) {
    this.add(sphere, color, new THREE.Matrix4().makeScale(...size).setPosition(...at));
  }

  rod(a: Point, b: Point, radius: number, color: string) {
    const dir = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    const mid = new THREE.Vector3(...a).addScaledVector(dir, 0.5);
    const scale = new THREE.Vector3(radius, dir.length(), radius);
    this.add(pole, color, new THREE.Matrix4().compose(mid,
      new THREE.Quaternion().setFromUnitVectors(up, dir.normalize()), scale));
  }

  quad(color: string, a: Point, b: Point, c: Point, d: Point) {
    const n = this.positions.length / 3;
    const normal = new THREE.Triangle(new THREE.Vector3(...a), new THREE.Vector3(...b),
      new THREE.Vector3(...c)).getNormal(this.point);
    this.tint.set(color);
    this.positions.push(...a, ...b, ...c, ...d);
    for (let i = 0; i < 4; i++) {
      this.normals.push(normal.x, normal.y, normal.z);
      this.colors.push(this.tint.r, this.tint.g, this.tint.b);
    }
    this.indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }

  build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    return geometry;
  }
}

export class Block {
  masonry = new Surface();
  lit = new Surface();
  signs = new TransitPanels();

  build() {
    return { masonry: this.masonry.build(), lit: this.lit.build(), signs: this.signs.build() };
  }
}

export function BlockModel({ model, texturePath = "/downtown-signs.svg" }: { model: ReturnType<Block["build"]>; texturePath?: string }) {
  const atlas = useTexture(texturePath, (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  });
  return (
    <group>
      <mesh geometry={model.masonry} receiveShadow castShadow raycast={() => undefined}>
        <meshStandardMaterial vertexColors roughness={0.79} />
      </mesh>
      <mesh geometry={model.lit} raycast={() => undefined}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <mesh geometry={model.signs} raycast={() => undefined}>
        <meshBasicMaterial map={atlas} toneMapped={false} color="#d3d4db" alphaTest={0.5} />
      </mesh>
    </group>
  );
}
