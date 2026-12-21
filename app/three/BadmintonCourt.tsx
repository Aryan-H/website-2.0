"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useEffect } from "react";
import * as THREE from "three";
import { Block, type Point } from "./BlockGeometry";

const floor = 0.165;
const navy = "#203848";
const white = "#edf7fe";
const silver = "#91a5af";

function court() {
  const { masonry: m, lit } = new Block();
  m.box([0, 0.055, 0], [6.85, 0.11, 4.72], "#586872");
  m.box([0, 0.127, 0], [6.39, 0.076, 3.62], "#11727b");
  m.box([0, floor, 0], [6, 0.004, 2.74], "#116596");

  // The short service line spans the full court. Each centre line runs
  // from there to the baseline, with a rear service line for doubles.
  const line = (x: number, z: number, w: number, d: number) =>
    lit.box([x, floor + 0.006, z], [w, 0.004, d], "#b6dce5");
  for (const s of [-1, 1]) {
    for (const z of [1.37, 1.16]) line(0, s * z, 6.02, 0.022);
    for (const x of [0.89, 2.66, 3]) line(s * x, 0, 0.022, 2.74);
    line(s * 1.945, 0, 2.11, 0.022);

    const end = 3.28 * s;
    for (let i = -2; i <= 2; i++) m.box([end, 0.67, i * 0.96], [0.046, 1.12, 0.046], silver);
    for (let i = -2; i <= 2; i++) m.box([i * 1.09, 0.67, 1.92 * s], [0.042, 1.12, 0.042], silver);
    for (const y of [0.31, 0.76, 1.21]) {
      m.box([end, y, 0], [0.031, 0.032, 3.84], navy);
      m.box([0, y, 1.92 * s], [6.56, 0.032, 0.031], navy);
    }
    m.box([0, 0.516, s * 1.45], [0.044, 0.7, 0.044], navy);
    m.box([0, 0.203, s * 1.45], [0.156, 0.077, 0.086], silver);
    m.box([0, 0.824, s * 1.45], [0.064, 0.062, 0.064], "#ffc04e");

    // Shielded lights along the far fence.
    m.box([end, 0.998, -1.92], [0.067, 1.78, 0.067], navy);
    m.box([end, 1.896, -1.883], [0.416, 0.158, 0.113], navy, [-0.35, 0, 0]);
    for (let i = -1; i <= 1; i++) lit.box([end + i * 0.123, 1.866, -1.824],
      [0.101, 0.106, 0.018], "#c8edff", [-0.35, 0, 0]);

    const bench = s * 1.53;
    for (const dx of [-0.42, 0.42]) m.box([bench + dx, 0.23, 2.135], [0.048, 0.24, 0.218], navy);
    for (const z of [2.062, 2.183]) m.box([bench, 0.347, z], [1.21, 0.044, 0.106], "#b38758");
    m.box([bench, 0.455, 2.249], [1.21, 0.195, 0.046], "#96704e");
    m.box([bench + 0.27, 0.442, 2.11], [0.373, 0.14, 0.167], navy);
    m.box([bench + 0.27, 0.516, 2.11], [0.054, 0.021, 0.169], s < 0 ? "#e95732" : "#399ac8");
    m.box([bench - 0.37, 0.448, 2.105], [0.07, 0.159, 0.07], silver);
    m.box([bench - 0.37, 0.54, 2.105], [0.045, 0.03, 0.045], "#f55943");
  }
  for (let j = -17; j <= 17; j++) m.box([0, 0.68, j * 0.081], [0.009, 0.33, 0.009], navy);
  for (let i = 0; i < 5; i++) m.box([0, 0.515 + i * 0.066, 0], [0.009, 0.009, 2.9], navy);
  lit.box([0, 0.85, 0], [0.026, 0.033, 2.9], "#c9e7ed");
  return { surface: m.build(), accents: lit.build() };
}

const model = court();
const ring = new THREE.TorusGeometry(0.081, 0.011, 4, 16).rotateY(Math.PI / 2);
const shuttle = new Block().lit;
shuttle.add(new THREE.CylinderGeometry(0.021, 0.047, 0.078, 8), white, new THREE.Matrix4());
shuttle.bud([0, 0.047, 0], [0.027, 0.028, 0.027], "#ffd050");
const bird = shuttle.build();
const up = new THREE.Vector3(0, 1, 0);

// Both players and the shuttle use the same impact positions.
const shots = [
  // depth, lateral target, racket elevation, flight time, extra arc height
  [1.92, -0.58, 1.12, 1.43, 0.95],
  [2.09, 0.62, 1.19, 1.02, 0.47],
  [0.99, 0.72, 0.32, 1.37, 0.96],
  [1.85, -0.64, 1.03, 0.95, 0.38],
  [1.42, -0.33, 0.62, 1.07, 0.45],
  [1.07, 0.43, 0.38, 1.5, 1.12],
].map(([depth, z, pitch, time, arc], i) => {
  const face = i % 2 ? -1 : 1;
  return { x: -face * depth, z, pitch, time, arc, contact: new THREE.Vector3(
    face * (0.616 * Math.cos(pitch) - depth), 0.731 + 0.616 * Math.sin(pitch), z,
  ) };
});
const period = shots.reduce((total, shot) => total + shot.time, 0);
const smooth = (t: number) => THREE.MathUtils.smoothstep(t, 0, 1);
const partCount = 18;

function rally() {
  const figure = new THREE.InstancedMesh(new THREE.BoxGeometry(),
    new THREE.MeshStandardMaterial({ roughness: 0.76 }), partCount * 2);
  const rackets = new THREE.InstancedMesh(ring, new THREE.MeshBasicMaterial({ color: "#ffe993" }), 2);
  const ball = new THREE.Mesh(bird, new THREE.MeshBasicMaterial({ vertexColors: true }));
  const helper = new THREE.Object3D();
  const color = new THREE.Color();
  const direction = new THREE.Vector3();
  let initialized = false;
  const group = new THREE.Group();
  for (const mesh of [figure, rackets, ball]) {
    mesh.raycast = () => undefined;
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  function update(seconds: number) {
    let time = seconds % period;
    let i = 0;
    while (i < shots.length - 1 && time >= shots[i].time) {
      time -= shots[i].time;
      i++;
    }
    const a = shots[i], b = shots[(i + 1) % shots.length];
    const u = time / a.time;
    const travel = u * (1.36 - 0.36 * u);
    ball.position.lerpVectors(a.contact, b.contact, travel);
    ball.position.y += 4 * a.arc * u * (1 - u);
    direction.subVectors(b.contact, a.contact).multiplyScalar(1.36 - 0.72 * u);
    direction.y += 4 * a.arc * (1 - 2 * u);
    ball.quaternion.setFromUnitVectors(up, direction.normalize());

    let index = 0;
    for (let p = 0; p < 2; p++) {
      const face = p ? -1 : 1;
      const hitting = i % 2 === p;
      const target = hitting ? a : b;
      const t = hitting ? time : time - a.time;
      const reach = smooth(1 - Math.abs(t) / (a.time * 0.9));
      const x = THREE.MathUtils.lerp(-face * 1.48, target.x, reach);
      const z = target.z * reach - face * 0.115;
      const stride = Math.sin(Math.PI * u) * Math.sin(u * Math.PI * 4);
      const y = 0.731 - 0.048 * Math.abs(stride);
      const jersey = p ? "#ff6234" : "#2ee4e2";
      const skin = p ? "#bd7956" : "#edb580";
      function part(at: Point, size: Point, tint: string, angle = 0) {
        helper.position.set(...at);
        helper.scale.set(...size);
        helper.rotation.set(0, 0, angle);
        helper.updateMatrix();
        figure.setMatrixAt(index, helper.matrix);
        if (!initialized) figure.setColorAt(index, color.set(tint));
        index++;
      }
      part([x, y - 0.089, z], [0.154, 0.22, 0.216], jersey, -face * 0.13);
      part([x, y - 0.208, z], [0.157, 0.075, 0.207], navy);
      part([x + face * 0.024, y + 0.096, z], [0.135, 0.149, 0.137], skin);
      part([x + face * 0.008, y + 0.17, z], [0.15, 0.061, 0.151], "#272231");
      part([x, floor + 0.009, z], [0.33, 0.002, 0.26], "#113e61");
      for (const s of [-1, 1]) {
        const footZ = z + s * 0.104;
        const footX = x + face * s * (0.102 + stride * 0.087);
        const lift = Math.max(0, stride * s) * 0.064;
        const ankle = floor + 0.064 + lift;
        const kneeX = (x + footX) / 2 + face * (0.054 + lift);
        const kneeY = (ankle + y - 0.211) / 2;
        part([footX, floor + 0.039 + lift, footZ], [0.138, 0.066, 0.086], white);
        const leg = (endX: number, endY: number, tint: string) =>
          part([(endX + kneeX) / 2, (endY + kneeY) / 2, footZ],
            [0.074, Math.hypot(endY - kneeY, endX - kneeX) + 0.025, 0.073], tint,
            Math.atan2(kneeX - endX, endY - kneeY));
        leg(x, y - 0.211, navy);
        leg(footX, ankle, skin);
      }
      part([x - face * 0.035, y - 0.093, z - face * 0.14], [0.069, 0.231, 0.064], jersey, -face * 0.43);
      const windup = -Math.sin(THREE.MathUtils.clamp(t / 0.255, -1, 1) * Math.PI);
      const pitch = THREE.MathUtils.lerp(0.65, target.pitch, reach) + windup * 0.53;
      const arm = (d: number, len: number, width: number, tint: string) => {
        part([x + face * d * Math.cos(pitch), y + d * Math.sin(pitch), z + face * 0.115],
          [len, width, width], tint, face * pitch);
      };
      arm(0.071, 0.15, 0.084, jersey);
      arm(0.222, 0.161, 0.061, skin);
      arm(0.337, 0.105, 0.035, navy);
      arm(0.461, 0.171, 0.016, silver);
      const head: Point = [x + face * 0.616 * Math.cos(pitch), y + 0.616 * Math.sin(pitch), z + face * 0.115];
      part(head, [0.009, 0.182, 0.009], white, face * pitch * 0.32);
      part(head, [0.009, 0.009, 0.16], white);
      helper.position.set(...head);
      helper.scale.set(1, 1.16, 1);
      helper.rotation.z = face * pitch * 0.32;
      helper.updateMatrix();
      rackets.setMatrixAt(p, helper.matrix);
    }
    figure.instanceMatrix.needsUpdate = rackets.instanceMatrix.needsUpdate = true;
    initialized = true;
  }
  update(0.35);
  function dispose() {
    figure.dispose();
    rackets.dispose();
    figure.geometry.dispose();
    figure.material.dispose();
    rackets.material.dispose();
    ball.material.dispose();
  }
  return { group, update, dispose };
}

export default function BadmintonCourt({ reducedMotion }: { reducedMotion: boolean }) {
  const game = useMemo(() => rally(), []);
  useEffect(() => game.dispose, [game]);
  useFrame(({ clock }) => {
    game.update(reducedMotion ? 0.35 : clock.elapsedTime);
  });
  return (
    <group position={[0, 0, 6.5]}>
      <mesh geometry={model.surface} receiveShadow raycast={() => undefined}>
        <meshStandardMaterial vertexColors roughness={0.76} />
      </mesh>
      <mesh geometry={model.accents} raycast={() => undefined}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <primitive object={game.group} />
    </group>
  );
}
