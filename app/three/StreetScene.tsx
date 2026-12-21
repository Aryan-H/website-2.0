"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";
import { boulevardZ, WATERFRONT_JUNCTION_X } from "./CoastalGround";
import { TIDELINE_POSITION, YORK_POSITION } from "./NorthApartments";
import { EAST_APARTMENTS_POSITION } from "./EastApartments";
import { GARDENS_POSITION } from "./AllanGardens";
import { DISTILLERY_POSITION } from "./DistilleryDistrict";
import { StreetLife, signalPhase, marinaCrossing, type Walk } from "./StreetLife";

type Road = { start: number; end: number; fixed: number; axis: "x" | "z" };
const asphalt = "#263240";
const granite = "#78818a";
const pole = "#425566";
const steel = "#95a8b1";
const enamel = "#202d37";
const stripe = "#96a6ae";
const yellow = "#c9a451";
const pavement = 0.068;

function layout(roads: Road[]) {
  const block = new Block();
  const { masonry: m, lit, signs } = block;
  const pools = new Block().lit;
  const bulbs: number[] = [];
  const signals = Array.from({ length: 4 }, () => new Block().lit);
  const walks: Walk[] = [];

  // A soft pool on the asphalt avoids a separate dynamic light for every pole.
  function pool(x: number, z: number, radius: number, color: string) {
    for (let i = 0; i < 12; i++) {
      const point = (j: number): Point => [x + radius * Math.cos(j * Math.PI / 6), 0.079, z + radius * Math.sin(j * Math.PI / 6)];
      const center: Point = [x, 0.079, z];
      pools.quad(color, center, point(i + 1), point(i), center);
    }
  }

  function lantern(x: number, z: number, dx: number, dz: number, cool = false) {
    m.box([x, 0.233, z], [0.082, 0.31, 0.082], enamel);
    m.rod([x, 0.27, z], [x, 1.254, z], 0.025, pole);
    m.rod([x, 1.134, z], [x + dx, 1.308, z + dz], 0.019, steel);
    m.box([x + dx, 1.313, z + dz], [0.17, 0.051, 0.154], enamel);
    lit.box([x + dx, 1.28, z + dz], [0.15, 0.036, 0.137], cool ? "#b5edff" : "#ffd495");
    bulbs.push(x + dx, 1.258, z + dz);
    pool(x + dx, z + dz, 1.37, cool ? "#3f7794" : "#916339");
  }

  function signal(x: number, z: number, sx: number, sz: number, waterfront = false, crossingOnly = false) {
    m.rod([x, 0.089, z], [x, 1.16, z], 0.025, pole);
    m.box([x, 0.24, z], [0.09, 0.26, 0.09], enamel);
    for (const horizontal of [false, true]) {
      if (!horizontal && waterfront && (sx < 0 || crossingOnly)) continue;
      const dx = horizontal ? 0 : sx * 0.5;
      const dz = horizontal ? sz * 0.5 : 0;
      const u = x + dx;
      const v = z + dz;
      m.box([x + dx / 2, 1.125, z + dz / 2], [0.036 + Math.abs(dx), 0.035, 0.036 + Math.abs(dz)], steel);
      m.box([u, 0.973, v], [0.143, 0.335, 0.143], "#d49932");
      const fx = horizontal ? sx : 0;
      const fz = horizontal ? 0 : waterfront ? -1 : sz;
      m.box([u + fx * 0.074, 0.973, v + fz * 0.074], [0.117, 0.303, 0.117], "#121e24");
      for (let phase = 0; phase < 4; phase++) {
        const stop = (phase < 2) !== horizontal;
        const y = stop ? 1.069 : phase % 2 ? 0.973 : 0.877;
        signals[phase].bud([u + fx * 0.133, y, v + fz * 0.133], [0.051, 0.051, 0.051],
          stop ? "#ff4936" : phase % 2 ? "#ffbd2f" : "#4af7ac");
      }
    }
    if (waterfront && !crossingOnly) {
      m.box([x, 1.227, z], [0.748, 0.146, 0.044], "#154e8a");
      for (const s of [-1, 1]) signs.upright([0, 0, 1024, 192], [x, 1.228, z + s * 0.024], 0.74, 0.139, s < 0 ? Math.PI : 0);
    }
  }

  function shelter(x: number, z: number) {
    for (const dx of [-0.582, 0.582]) {
      for (const dz of [-0.158, 0.158]) m.box([x + dx, 0.494, z + dz], [0.034, 0.795, 0.034], steel);
    }
    m.box([x, 0.89, z], [1.305, 0.066, 0.437], enamel);
    lit.box([x, 0.872, z + 0.22], [1.277, 0.037, 0.019], "#ff5640");
    m.box([x, 0.524, z - 0.156], [1.146, 0.633, 0.031], "#294d61");
    m.box([x - 0.127, 0.305, z], [0.803, 0.053, 0.178], "#ad7844");
    for (const dx of [-0.45, 0.18]) m.box([x + dx, 0.225, z], [0.038, 0.157, 0.128], pole);
    signs.upright([0, 192, 512, 832], [x + 0.377, 0.522, z - 0.127], 0.354, 0.584);
    signs.upright([512, 192, 512, 832], [x + 0.594, 0.522, z], 0.31, 0.614, Math.PI / 2);
    pool(x, z + 0.52, 1.11, "#436a7c");
  }

  function hydrant(x: number, z: number) {
    m.box([x, 0.241, z], [0.105, 0.241, 0.108], "#ce3928");
    m.box([x, 0.282, z], [0.195, 0.057, 0.072], "#e4a240");
    m.bud([x, 0.363, z], [0.082, 0.065, 0.082], "#edb443");
  }

  function grid(road: Road) {
    const { axis, fixed, start } = road;
    const alongX = axis === "x";
    const meetsCoast = !alongX && WATERFRONT_JUNCTION_X.some(x => x === fixed);
    const end = meetsCoast ? boulevardZ(fixed) : road.end;
    const crossings = roads.filter(r => r.axis !== axis && fixed >= r.start && fixed <= r.end &&
      r.fixed >= start && r.fixed <= end).map(r => r.fixed);
    const at = (u: number, y: number, d: number): Point => alongX ? [u, y, fixed + d] : [fixed + d, y, u];
    function line(u: number, d: number, length: number, width: number, color: string, y = 0.073, h = 0.004) {
      const [x, , z] = at(u, y, d);
      const w = alongX ? length : width;
      const l = alongX ? width : length;
      if (y === 0.073 || y === 0.076) {
        const layer = y === 0.073 ? lit : m;
        layer.quad(color, [x - w / 2, y, z - l / 2], [x - w / 2, y, z + l / 2],
          [x + w / 2, y, z + l / 2], [x + w / 2, y, z - l / 2]);
      } else {
        m.box([x, y, z], [w, h, l], color);
      }
    }
    line((start + end) / 2, 0, end - start, 1.32, asphalt, pavement / 2, pavement);

    // Only paint on real approaches. The campus, stadium and rail parcels
    // terminate streets and must not get phantom zebra crossings.
    const nodes = [start, ...crossings, end];
    for (let j = 1; j < nodes.length; j++) {
      const a = nodes[j - 1] + (j > 1 ? 0.66 : 0);
      const b = nodes[j] - (j < nodes.length - 1 ? 0.66 : meetsCoast ? 0.84 : 0);
      const span = b - a;
      if (span < 0.1) continue;
      const mid = (a + b) / 2;
      for (const direction of [-1, 1]) {
        // End the curb flush with the tangent of the curved lakeside sidewalk.
        const stop = meetsCoast && j === nodes.length - 1 ? boulevardZ(fixed + direction * 0.64, -0.84) - 0.26 : b;
        line((a + stop) / 2, direction * 0.746, stop - a, 0.253, granite, 0.08, 0.076);
        line((a + stop) / 2, direction * 0.636, stop - a, 0.049, steel, 0.11, 0.035);
        if (span < 2) continue;
        line(mid, direction * 0.56, span - 0.84, 0.014, "#687987");
        if ((direction < 0 && j > 1) || (direction > 0 && (j < nodes.length - 1 || meetsCoast))) {
          const edge = direction < 0 ? a : b;
          for (let i = -3; i <= 3; i++) line(edge - direction * 0.206, i * 0.166, 0.287, 0.084, stripe);
          line(edge - direction * 0.462, direction * (alongX ? 0.292 : -0.292), 0.054, 0.526, stripe);
        }
      }
      if (span < 2) continue;
      const count = Math.max(1, Math.round((span - 1.12) / 0.825));
      for (let k = 0; k < count; k++) line(a + 0.56 + (k + 0.5) * (span - 1.12) / count, 0, 0.424, 0.031, yellow);

      const side = (j + Math.round(fixed)) % 2 === 0 ? 1 : -1;
      const [x, , z] = at(mid + 0.32, 0, side * 0.704);
      lantern(x, z, alongX ? 0 : -side * 0.386, alongX ? -side * 0.386 : 0, j % 3 === 0);
      line(a + 0.73, side * 0.531, 0.256, 0.128, "#101c22");
      for (let i = -2; i <= 2; i++) line(a + 0.73 + i * 0.05, side * 0.531, 0.015, 0.116, "#56646b", 0.076, 0.002);
      if (j % 3 === 1) {
        const [hx, , hz] = at(b - 0.61, 0, side * 0.714);
        hydrant(hx, hz);
      }
      if (alongX && span > 3.5) {
        walks.push({ x: mid, z: fixed - side * 0.772, length: span - 1.3, y: 0.136 });
      }
    }
    if (alongX) {
      for (const x of crossings) {
        if (x > 25 || x < -30 || (fixed < -15 && x !== -3)) continue;
        signal(x - 0.745, fixed - 0.746, 1, 1);
        signal(x + 0.745, fixed + 0.746, -1, -1);
        pool(x, fixed, 1.12, "#3c617a");
      }
    }
  }
  roads.forEach(grid);

  // Keep the inland walk, curb and lane paint on identical slices. Extra
  // samples at each mouth let the pavement follow the rounded curb returns.
  const joins = [...WATERFRONT_JUNCTION_X];
  const cuts = Array.from({ length: 289 }, (_, i) => i / 4 - 36);
  for (const x of joins) {
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 6; i++) cuts.push(x + s * (0.64 + 0.26 * (1 - Math.cos(i * Math.PI / 12))));
    }
  }
  cuts.sort((a, b) => a - b);
  const distance = (x: number) => Math.min(...joins.map(j => Math.abs(j - x)));
  const corner = (x: number) => {
    const t = Math.max(0, 0.9 - distance(x));
    return boulevardZ(x, -0.84) - 0.26 + Math.sqrt(Math.max(0, 0.26 ** 2 - t ** 2));
  };
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1], b = cuts[i];
    if (b - a < 0.00001) continue;
    const mid = (a + b) / 2;
    const strip = (color: string, y: number, a0: number, a1: number, b0: number, b1: number, glow = false) =>
      (glow ? lit : m).quad(color, [a, y, a0], [a, y, a1], [b, y, b1], [b, y, b0]);
    const path = (d: number, w: number, color: string) => {
      const u = boulevardZ(a, d), v = boulevardZ(b, d);
      strip(color, 0.074, u - w / 2, u + w / 2, v - w / 2, v + w / 2, true);
    };
    strip(asphalt, pavement, boulevardZ(a, -1.15), boulevardZ(a, 0.89), boulevardZ(b, -1.15), boulevardZ(b, 0.89));
    if (distance(mid) >= 0.64) {
      const u = corner(a), v = corner(b);
      strip(granite, 0.112, boulevardZ(a, -1.59), u, boulevardZ(b, -1.59), v);
      strip(steel, 0.123, u - 0.067, u, v - 0.067, v);
      m.quad(granite, [a, pavement, u], [b, pavement, v], [b, 0.123, v], [a, 0.123, u]);
    }
    if (distance(mid) > 1.35 && Math.abs(mid - marinaCrossing) > 0.59) {
      path(-0.702, 0.023, "#92a3ac");
      if (Math.floor(mid * 2) % 2 === 0) path(0, 0.042, yellow);
    }
    path(0.702, 0.023, "#92a3ac");
  }

  function crossing(u: number) {
    for (let j = -4; j <= 4; j++) {
      const a = u - 0.159, b = u + 0.159;
      const h = j * 0.166;
      const z1 = boulevardZ(a, h), z2 = boulevardZ(b, h);
      lit.quad(stripe, [a, 0.075, z1 - 0.046], [a, 0.075, z1 + 0.046], [b, 0.075, z2 + 0.046], [b, 0.075, z2 - 0.046]);
    }
  }
  for (const x of joins) {
    for (const s of [-1, 1]) {
      const u = x + s * 1.01;
      signal(u, boulevardZ(u, -1.022), -s, 1, true);
      crossing(u);
      const stop = u + s * 0.288;
      m.box([stop, 0.076, boulevardZ(stop, -s * 0.365)], [0.058, 0.004, 0.648], "#dee1d5");
    }
    pool(x, boulevardZ(x), 1.46, "#976842");
  }
  // Promenade entrance immediately west of the Harbourfront pavilion.
  crossing(marinaCrossing);
  for (const s of [-1, 1]) {
    const x = marinaCrossing + s * 0.47;
    signal(x, boulevardZ(x, -1.04), -s, 1, true, true);
    m.box([x, 0.076, boulevardZ(x, -s * 0.365)], [0.058, 0.004, 0.648], "#dee1d5");
  }
  pool(marinaCrossing, boulevardZ(marinaCrossing), 1.32, "#976842");
  const shelters = [-22.5, -6.4, 6.82, 16.5];
  for (let x = -32; x < 35; x += 3.75) {
    if (shelters.some(stop => Math.abs(stop - x) < 0.95) || distance(x) < 1.52 || Math.abs(x - marinaCrossing) < 1.22) continue;
    lantern(x, boulevardZ(x, -0.97), 0, 0.52);
  }
  for (const x of shelters) {
    shelter(x, boulevardZ(x, -1.282));
  }
  // Commuters on the forecourt between the steps and Union's bollards.
  walks.push({ x: 1.5, z: 7.357, length: 3.36, y: 0.09 }, { x: 1.4, z: 7.19, length: 2.7, y: 0.09 });
  for (let x = -31; x < 33; x += 5) {
    if (Math.abs(x - 6) > 5) walks.push({ x, z: 0, length: 4.5, y: 0.087, quay: true });
  }

  const [millX, , millZ] = DISTILLERY_POSITION;
  walks.push(
    { x: millX + 0.71, z: millZ + 0.609, length: 4.94, y: 0.109 },
    { x: millX + 0.86, z: millZ + 1.002, length: 4.73, y: 0.109 },
  );

  const [gardenX, , gardenZ] = GARDENS_POSITION;
  walks.push(
    { x: gardenX, z: gardenZ + 2.072, length: 4.01, y: 0.106 },
    { x: gardenX, z: gardenZ + 1.044, length: 1.437, y: 0.106 },
  );

  const [shopsX, , shopsZ] = EAST_APARTMENTS_POSITION;
  walks.push(
    { x: shopsX, z: shopsZ + 1.356, length: 5.91, y: 0.109 },
    { x: shopsX + 1.73, z: shopsZ + 0.919, length: 2.375, y: 0.109 },
  );

  for (const [x, , z] of [TIDELINE_POSITION, YORK_POSITION]) {
    walks.push({ x, z: z + 1.548, length: 5.93, y: 0.112 });
  }

  const glow = pools.build();
  const colors = glow.attributes.color;
  for (let i = 0; i < colors.count; i += 4) {
    colors.setXYZ(i + 1, 0, 0, 0);
    colors.setXYZ(i + 2, 0, 0, 0);
  }
  const halos = new THREE.BufferGeometry();
  halos.setAttribute("position", new THREE.Float32BufferAttribute(bulbs, 3));
  return { model: block.build(), glow, halos, signals: signals.map(s => s.build()), walks };
}

export default function StreetScene({ roads, reducedMotion }: { roads: Road[]; reducedMotion: boolean }) {
  const scene = useMemo(() => layout(roads), [roads]);
  const lights = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const phase = signalPhase(reducedMotion ? 2 : clock.elapsedTime);
    lights.current?.children.forEach((child, i) => { child.visible = i === phase; });
  });
  return (
    <group>
      <BlockModel model={scene.model} texturePath="/street-signs.svg" />
      <mesh geometry={scene.glow} raycast={() => undefined}>
        <meshBasicMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} vertexColors toneMapped={false} opacity={0.51} />
      </mesh>
      <points geometry={scene.halos} raycast={() => undefined}>
        <shaderMaterial
          transparent depthWrite={false} blending={THREE.AdditiveBlending}
          vertexShader={`
            void main() {
              vec4 p = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = clamp(690.0 / -p.z, 3.0, 88.0);
              gl_Position = projectionMatrix * p;
            }
          `}
          fragmentShader={`
            void main() {
              float r = length(gl_PointCoord - 0.5) * 2.0;
              gl_FragColor = vec4(1.0, 0.78, 0.46, 0.49 * pow(max(0.0, 1.0-r), 3.0));
            }
          `}
        />
      </points>
      <group ref={lights}>
        {scene.signals.map((geometry, i) => (
          <mesh key={i} geometry={geometry} raycast={() => undefined}>
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
        ))}
      </group>
      <StreetLife walks={scene.walks} reducedMotion={reducedMotion} />
    </group>
  );
}
