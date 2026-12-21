"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Block } from "./BlockGeometry";
import { boulevardZ } from "./CoastalGround";

export type Walk = { x: number; z: number; length: number; y: number; quay?: boolean };
const halfCycle = 5;
const cycleTime = 2 * halfCycle;
export function signalPhase(t: number) {
  return 2 * (Math.floor(t / halfCycle) % 2) + (t % halfCycle > 4.18 ? 1 : 0);
}

type Node = [x: number, z: number | null]; // null follows Queens Quay
type Leg = { path: THREE.CatmullRomCurve3; start: number; duration: number; horizontal: boolean };
type Route = { legs: Leg[]; duration: number; offset: number };
const lane = 0.308;
export const marinaCrossing = 2.24;

function approach([x, z]: Node) {
  if (z !== null) return 1.475;
  return x === marinaCrossing ? 0.86 : 1.68;
}

// Each leg starts behind a stop line and ends at the next one. Straight
// movements come back to the same green, right turns meet the other phase.
function route(nodes: Node[], loop = true): Route {
  const legs: Leg[] = [];
  let duration = 0;
  for (let i = loop ? 0 : 1; i < nodes.length - (loop ? 0 : 1); i++) {
    const [px, pz] = nodes[(i + nodes.length - 1) % nodes.length];
    const [x, z] = nodes[i];
    const [nx, nz] = nodes[(i + 1) % nodes.length];
    const horizontal = px !== x;
    const turn = horizontal !== (x !== nx);
    const center = z ?? boulevardZ(x);
    const incoming = Math.sign(horizontal ? x - px : center - (pz ?? boulevardZ(px)));
    const outgoing = Math.sign(x !== nx ? nx - x : (nz ?? boulevardZ(nx)) - center);
    const distance = Math.abs(x !== nx ? nx - x : (nz ?? boulevardZ(nx)) - center);
    const point = (alongX: boolean, dir: number, d: number) => {
      const u = x + dir * d;
      if (!alongX) return new THREE.Vector3(x - dir * lane, 0.07, center + dir * d);
      return new THREE.Vector3(u, 0.07, z === null ? boulevardZ(u, dir * lane) : z + dir * lane);
    };
    const finish = distance - approach([nx, nz]);
    const points = [point(horizontal, incoming, -approach([x, z]))];
    if (turn) {
      points.push(point(horizontal, incoming, -0.94), point(horizontal, incoming, -0.57),
        point(!horizontal, outgoing, 0.57), point(!horizontal, outgoing, 0.94));
    }
    for (let d = 1.5; d < finish - 0.3; d += 1) points.push(point(x !== nx, outgoing, d));
    points.push(point(x !== nx, outgoing, finish));
    // An open route can leave on the opposite phase. Finish its final
    // outbound leg in half a cycle so re-entry stays aligned with the lights.
    const leaving = !loop && i === nodes.length - 2;
    const cycleSteps = leaving ? (horizontal === legs[0].horizontal ? 2 : 1) : turn ? 1 : 2;
    const period = (cycleSteps + 2 * Math.floor(distance / 13)) * halfCycle;
    const path = new THREE.CatmullRomCurve3(points);
    path.getLengths();
    legs.push({ path, start: duration, duration: period, horizontal });
    duration += period;
  }
  return { legs, duration, offset: legs[0].horizontal ? 0 : halfCycle };
}

function circuit(xs: number[], north: number, south: number | null) {
  return route([...xs.map((x): Node => [x, north]), ...xs.slice().reverse().map((x): Node => [x, south])]);
}

// Clockwise circuits use separate lanes along shared boundaries. Leave the
// campus field, stadium plaza, rail yard and the interior of the mall clear.
const routes = [
  circuit([-34, -27, -19], -18.5, -12),
  circuit([-19, -11], -18.5, -12),
  circuit([6, 15], -18.5, -12),
  circuit([15, 24, 32], -18.5, -12),
  circuit([-34, -27], -12, -5.5),
  circuit([-27, -19, -11], -12, -5.5),
  circuit([6, 15, 24, 32], -12, -5.5),
  circuit([-34, -27, -19], -5.5, 1),
  circuit([-19, -11, -3], -5.5, 1),
  route([[6, -5.5], [15, -5.5], [24, -5.5], [24, 1], [6, 1]]),
  circuit([-34, -27], 1, null),
  circuit([-27, -19], 1, null),
  route([[-19, 1], [-11, 1], [-3, 1], [-3, null], [-19, null]]),
  route([[-38, null], [-34, null], [-27, null], [-19, null], [-3, null], [marinaCrossing, null], [37, null]], false),
  route([[40, null], [34, null], [marinaCrossing, null], [-3, null],
    [-3, 1], [-3, -5.5], [-3, -12], [-3, -18.5], [-3, -23]], false),
  route([[40, -18.5], [34, -18.5], [32, -18.5], [24, -18.5], [15, -18.5], [6, -18.5],
    [-3, -18.5], [-11, -18.5], [-19, -18.5], [-27, -18.5], [-34, -18.5], [-37, -18.5]], false),
];

function vehicle(kind: number) {
  const block = new Block();
  const { masonry: m, lit } = block;
  const cab = kind === 1;
  const van = kind === 2;
  const bus = kind === 5;
  const paint = ["#adbfc9", "#ffc037", "#dde0d7", "#b73739", "#4383af", "#ee382c"][kind];
  const trim = "#1a2730";
  const length = bus ? 0.904 : van ? 0.665 : 0.543;
  const h = van ? 0.249 : 0.199;
  m.box([0, 0.087, 0], [0.244, 0.106, length], paint);
  m.box([0, 0.049, 0], [0.214, 0.047, length + 0.01], trim);
  if (bus) {
    m.box([0, 0.218, 0], [0.243, 0.164, length], trim);
    m.box([0, 0.319, 0], [0.25, 0.042, length], "#ebe6da");
    m.box([0, 0.356, -0.154], [0.206, 0.043, 0.382], "#8596a2");
    lit.box([0, 0.273, 0.454], [0.172, 0.036, 0.009], "#ffb644");
    m.box([0, 0.149, 0], [0.25, 0.024, length], "#f1ece3");
    for (let j = 0; j < 6; j++) {
      const pos = -0.353 + j * 0.141;
      lit.box([0, 0.227, pos], [0.245, 0.116, 0.115], j === 2 || j === 5 ? "#437397" : "#da9964");
    }
  } else {
    m.box([0, (h + 0.14) / 2, -0.033], [0.223, h - 0.14, van ? 0.508 : 0.311], "#28516a");
    m.box([0, h + 0.008, -0.039], [0.229, 0.022, van ? 0.516 : 0.279], paint);
    if (van) m.box([0, 0.188, -0.154], [0.236, 0.123, 0.316], paint);
    if (cab) lit.box([0, 0.235, -0.063], [0.125, 0.036, 0.053], "#ffda71");
    m.box([0, 0.166, -0.016], [0.239, 0.073, 0.023], trim);
  }
  for (const s of [-1, 1]) {
    for (const dz of [-1, 1]) {
      const matrix = new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(s * 0.115, 0.049, dz * length * 0.318);
      m.add(wheel, "#10161c", matrix);
    }
    const x = s * 0.083;
    const z = length / 2 + 0.004;
    lit.quad("#d2f5ff", [x - 0.031, 0.081, z], [x + 0.031, 0.081, z], [x + 0.031, 0.124, z], [x - 0.031, 0.124, z]);
    lit.quad("#ff4432", [x + 0.031, 0.081, -z], [x - 0.031, 0.081, -z], [x - 0.031, 0.121, -z], [x + 0.031, 0.121, -z]);
  }
  return { body: m.build(), lamps: lit.build() };
}
const wheel = new THREE.CylinderGeometry(0.05, 0.05, 0.042, 6);
const models = Array.from({ length: 6 }, (_, i) => vehicle(i));
type Drive = { path: Route; offset: number; delay: number };
const cars: Drive[][] = models.map(() => []);
routes.forEach((path, i) => {
  const count = Math.floor(path.duration / 13) + 1;
  const coastal = path.legs.some(l => l.path.points[0].z > 5);
  for (let j = 0; j < count; j++) {
    const offset = Math.floor(j * path.duration / count / cycleTime) * cycleTime - path.offset;
    const bus = coastal && j % 4 === 1;
    cars[bus ? 5 : (i * 3 + j) % 5].push({ path, offset, delay: 0.14 + ((i * 7 + j * 3) % 9) * 0.097 });
  }
});

// Feathered headlight and brake light reflections share the car transforms.
const busBeamScale = new THREE.Vector3(1, 1, 1.57);
const wash = new THREE.PlaneGeometry(0.464, 1.462, 4, 10);
wash.rotateX(-Math.PI / 2).translate(0, 0.011, 0.169);
const tint = [];
for (let i = 0; i < wash.attributes.position.count; i++) {
  const x = Math.abs(wash.attributes.position.getX(i));
  const z = wash.attributes.position.getZ(i);
  const edge = Math.max(0, 1 - (x / 0.232) ** 2);
  const intensity = edge * (z > 0 ? Math.max(0, 1 - Math.abs(z - 0.27) / 0.62) : Math.max(0, 1 - Math.abs(z + 0.27) / 0.28));
  tint.push(...new THREE.Color(z > 0 ? "#88cbff" : "#ea4426").multiplyScalar(intensity ** 3).toArray());
}
wash.setAttribute("color", new THREE.Float32BufferAttribute(tint, 3));

function MotorPool({ kind, reducedMotion }: { kind: number; reducedMotion: boolean }) {
  const body = useRef<THREE.InstancedMesh>(null);
  const lamps = useRef<THREE.InstancedMesh>(null);
  const beams = useRef<THREE.InstancedMesh>(null);
  const matrix = useMemo(() => new THREE.Matrix4(), []);
  const point = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);
  const drives = cars[kind];
  useFrame(({ clock }) => {
    if (!body.current || !lamps.current || !beams.current) return;
    const time = reducedMotion ? 2 : clock.elapsedTime;
    for (let i = 0; i < drives.length; i++) {
      const { path, offset, delay } = drives[i];
      const t = (time + path.duration + offset) % path.duration;
      const leg = path.legs.find(l => t < l.start + l.duration)!;
      // Short blocks leave more waiting time at the next red light.
      const duration = Math.min(leg.duration - delay - 0.25, leg.path.getLength() / (1.02 + delay * 0.27) + 0.6);
      const u = THREE.MathUtils.clamp((t - leg.start - delay) / duration, 0, 1);
      // Short acceleration and braking ramps with a constant-speed middle.
      const r = 0.53 / duration;
      const progress = (u < r ? u * u / (2 * r) : u > 1 - r ? 1 - r - (1 - u) ** 2 / (2 * r) : u - r / 2) / (1 - r);
      leg.path.getPointAt(progress, point);
      leg.path.getTangentAt(progress, tangent);
      matrix.makeRotationY(Math.atan2(tangent.x, tangent.z)).setPosition(point);
      body.current.setMatrixAt(i, matrix);
      lamps.current.setMatrixAt(i, matrix);
      if (kind === 5) matrix.scale(busBeamScale);
      beams.current.setMatrixAt(i, matrix);
    }
    body.current.instanceMatrix.needsUpdate = lamps.current.instanceMatrix.needsUpdate = beams.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={body} args={[models[kind].body, undefined, drives.length]} frustumCulled={false} raycast={() => undefined}>
        <meshStandardMaterial vertexColors roughness={0.52} />
      </instancedMesh>
      <instancedMesh ref={lamps} args={[models[kind].lamps, undefined, drives.length]} frustumCulled={false} raycast={() => undefined}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={beams} args={[wash, undefined, drives.length]} frustumCulled={false} raycast={() => undefined}>
        <meshBasicMaterial vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.59} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

type Walker = Walk & { phase: number; speed: number; cross?: boolean; size: number };
const coats = ["#cd603b", "#4487a8", "#c79d52", "#478276", "#952f4c", "#c7cdd1", "#364b6a"];
const skin = ["#ad7455", "#eeb790", "#764837", "#d59870"];

function pedestrians(walks: Walk[]) {
  const people: Walker[] = [];
  walks.forEach((walk, i) => {
    const phase = (i * 0.618) % 1;
    const speed = 0.29 + (i % 4) * 0.048;
    people.push({ ...walk, phase, speed, size: 0.92 + (i % 5) * 0.04 });
    if (walk.quay || i % 3 === 0) {
      people.push({ ...walk, phase: phase + 0.036, speed, size: 0.91 });
    }
  });
  for (const x of [-25.89, -17.89, -1.89, marinaCrossing]) {
    const z = boulevardZ(x);
    people.push({ x, z, y: 0.074, length: 2.16, phase: x < -10 ? 0 : 1, speed: 0, cross: true, size: 1 });
  }
  return people;
}

function Walkers({ walks, reducedMotion }: { walks: Walk[]; reducedMotion: boolean }) {
  const figures = useRef<THREE.InstancedMesh>(null);
  const people = useMemo(() => pedestrians(walks), [walks]);
  const helper = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const initialized = useRef(false);
  useFrame(({ clock }) => {
    const mesh = figures.current;
    if (!mesh) return;
    const t = reducedMotion ? 2 : clock.elapsedTime;
    let index = 0;
    for (const [i, person] of people.entries()) {
      const { length, speed, phase, size } = person;
      const cycle = (phase + t * speed / (2 * length)) % 1;
      const direction = cycle < 0.5 ? 1 : -1;
      let x = person.x + length * (0.5 - Math.abs(2 * cycle - 1));
      let z = person.quay ? boulevardZ(x, 2.288) : person.z;
      let y = person.y;
      let yaw = direction * Math.PI / 2;
      let stride = Math.sin(t * speed * 25 + i) * 0.48;
      if (person.cross) {
        x = person.x;
        const step = (t + phase * cycleTime) % (2 * cycleTime);
        const progress = THREE.MathUtils.clamp((step % cycleTime - halfCycle - 0.15) / 3.97, 0, 1);
        z += (step < cycleTime ? 1 : -1) * (progress - 0.5) * length;
        yaw = step < cycleTime ? 0 : Math.PI;
        if (progress === 0 || progress === 1) stride = 0;
        if (Math.abs(z - person.z) > 0.83) y = 0.118;
      }
      const cos = Math.cos(yaw), sin = Math.sin(yaw);
      const part = (dx: number, dy: number, dz: number, w: number, h: number, d: number, tint: string, swing = 0) => {
        helper.position.set(x + size * (dx * cos + dz * sin), y + size * dy,
          z + size * (dz * cos - dx * sin));
        helper.rotation.set(swing, yaw, 0, "YXZ");
        helper.scale.set(w * size, h * size, d * size);
        helper.updateMatrix();
        mesh.setMatrixAt(index, helper.matrix);
        if (!initialized.current) mesh.setColorAt(index, color.set(tint));
        index++;
      };
      const coat = coats[i % coats.length];
      part(0, 0.181, 0, 0.095, 0.128, 0.075, coat);
      part(0, 0.273, 0, 0.074, 0.074, 0.072, skin[i % skin.length]);
      part(0, 0.307, -0.009, 0.083, 0.035, 0.082, i % 4 ? "#302830" : "#e59c42");
      for (const s of [-1, 1]) {
        part(s * 0.024, 0.068, -s * stride * 0.062, 0.038, 0.137, 0.044, "#202d42", s * stride);
        part(s * 0.058, 0.175, s * stride * 0.054, 0.028, 0.108, 0.042, coat, -s * stride);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (!initialized.current && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    initialized.current = true;
  });
  return (
    <instancedMesh ref={figures} args={[undefined, undefined, people.length * 7]} frustumCulled={false} raycast={() => undefined}>
      <boxGeometry />
      <meshStandardMaterial roughness={0.86} emissive="#334050" emissiveIntensity={0.18} />
    </instancedMesh>
  );
}

export function StreetLife({ walks, reducedMotion }: { walks: Walk[]; reducedMotion: boolean }) {
  return (
    <group>
      {models.map((_, i) => <MotorPool key={i} kind={i} reducedMotion={reducedMotion} />)}
      <Walkers walks={walks} reducedMotion={reducedMotion} />
    </group>
  );
}
