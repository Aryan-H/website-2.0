"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Only wrap fixed scenery. Animated meshes, transparent surfaces and existing
// instanced batches keep their own transforms, draw order and culling.
export function batchStaticMeshes(root: THREE.Group) {
  const buckets = new Map<string, THREE.Mesh[]>();
  const materialKeys = new Map<THREE.Material, string>();
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();

  root.traverseVisible((mesh) => {
    if (!(mesh instanceof THREE.Mesh) || mesh instanceof THREE.InstancedMesh || mesh.type !== "Mesh" || mesh.children.length) return;
    const { geometry, material } = mesh;
    if (Array.isArray(material) || material.transparent || material.map || mesh.matrixWorld.determinant() <= 0) return;
    if (!(material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshBasicMaterial)) return;
    if (geometry.attributes.color || !geometry.attributes.normal || !geometry.attributes.uv) return;
    if (Object.keys(geometry.attributes).length !== 3) return;

    // JSX creates separate materials even for identical finishes. Match their
    // serialized properties, retaining shadow flags and indexed geometry.
    let finish = materialKeys.get(material);
    if (!finish) {
      finish = JSON.stringify(material.toJSON(), (key, value) => key === "uuid" ? undefined : value);
      materialKeys.set(material, finish);
    }
    const key = [finish, mesh.castShadow, mesh.receiveShadow, !!geometry.index, mesh.renderOrder].join(":");
    const bucket = buckets.get(key) ?? [];
    bucket.push(mesh);
    buckets.set(key, bucket);
  });

  const batches: THREE.Mesh[] = [];
  const hidden: THREE.Mesh[] = [];
  for (const meshes of buckets.values()) {
    if (meshes.length < 2) continue;
    const parts = meshes.map((mesh) => mesh.geometry.clone().applyMatrix4(
      new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld),
    ));
    const geometry = mergeGeometries(parts);
    if (!geometry) continue;
    const first = meshes[0];
    const batch = new THREE.Mesh(geometry, first.material);
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    batch.renderOrder = first.renderOrder;
    batch.layers.mask = first.layers.mask;
    root.add(batch);
    batches.push(batch);
    for (const mesh of meshes) {
      mesh.visible = false;
      hidden.push(mesh);
    }
  }

  return () => {
    for (const mesh of hidden) mesh.visible = true;
    for (const batch of batches) {
      root.remove(batch);
      batch.geometry.dispose();
    }
  };
}

export default function StaticBatch({ children }: { children: ReactNode }) {
  const root = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (root.current) return batchStaticMeshes(root.current);
  }, []);
  return <group ref={root}>{children}</group>;
}
