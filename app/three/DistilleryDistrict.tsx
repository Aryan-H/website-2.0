"use client";

import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";
import { amber, festoon, flowerBox, wood } from "./MarketStreet";

export const DISTILLERY_POSITION: Point = [19.5, 0, -8.75];
const iron = "#2a2929";
const stone = "#be936c";
const brick = "#a24b34";
const slate = "#394046";

function mill({ masonry: m, signs, lit }: Block, x: number, z: number, width: number,
  depth: number, floors: number, bays: number, store: number) {
  const top = 0.25 + floors * 0.77;
  const front = z + depth / 2;
  const paint = [brick, "#8b4134", "#bd6140", "#93492e"][store];
  m.box([x, (top + 0.1) / 2, z], [width, top - 0.1, depth], paint);
  m.box([x, 0.16, z], [width + 0.04, 0.13, depth + 0.04], "#836957");

  // Recessed arched windows on all four walls, including the cross lane.
  for (let wall = 0; wall < 4; wall++) {
    const yaw = wall * Math.PI / 2;
    const span = wall % 2 ? depth : width;
    const count = wall % 2 ? Math.round(depth / 0.61) : bays;
    const pitch = span / count;
    const at = (u: number, y: number, v: number): Point => {
      const offset = (wall % 2 ? width : depth) / 2 + v;
      return [x + u * Math.cos(yaw) + offset * Math.sin(yaw), y,
        z - u * Math.sin(yaw) + offset * Math.cos(yaw)];
    };
    for (let j = 0; j <= count; j++) {
      const u = j * pitch - span / 2;
      m.box(at(u, top / 2 + 0.06, 0.016), [0.081, top - 0.12, 0.08], paint, [0, yaw, 0]);
      if (j === count) continue;
      for (let k = 0; k < floors; k++) {
        const tile = (j + wall + k * 3 + store) % 5;
        signs.upright([tile === 1 ? 208 : tile === 3 ? 416 : 0, 512, 208, 292],
          at(u + pitch / 2, 0.585 + k * 0.77, 0.007), pitch, 0.777, yaw);
      }
    }
  }
  for (let i = 1; i <= floors; i++) {
    m.box([x, 0.191 + i * 0.77, z], [width + 0.121, 0.052, depth + 0.122], i === floors ? stone : "#793927");
  }

  // Brick gable, slate roof, ridge flashing and paired bargeboards.
  const rise = width * 0.204;
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, rise);
  shape.closePath();
  m.add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), paint,
    new THREE.Matrix4().makeTranslation(x, top, z - depth / 2));
  for (const s of [-1, 1]) {
    const rotation: Point = [0, 0, -s * Math.atan(0.408)];
    const length = Math.hypot(width / 2, rise) + 0.134;
    m.box([x + s * width / 4, top + rise / 2, z], [length, 0.088, depth + 0.18], slate, rotation);
    m.box([x + s * width / 4, top + rise / 2, front + 0.095], [length, 0.052, 0.023], stone, rotation);
    for (let i = 1; i < 5; i++) {
      m.box([x + s * width / 4, top + rise / 2 + 0.046, z + depth * (i / 5 - 0.5)],
        [length, 0.019, 0.022], "#50585b", rotation);
    }
  }
  m.box([x, top + rise, z], [0.09, 0.113, depth + 0.21], iron);
  const door = x + (bays % 2 ? 0 : width / (2 * bays));
  m.box([door, 0.47, front + 0.057], [0.47, 0.733, 0.076], iron);
  for (const s of [-1, 1]) {
    lit.box([door + s * 0.102, 0.554, front + 0.1], [0.163, 0.374, 0.014], "#bd8050");
    m.box([door + s * 0.04, 0.406, front + 0.121], [0.014, 0.104, 0.027], stone);
  }
  m.box([x, 0.894, front + 0.126], [width * 0.82, 0.061, 0.291], iron);
  signs.upright([256 * store, 932, 256, 92], [x, 1.01, front + 0.136], width * 0.58, 0.218);
}

function chimney({ masonry: m }: Block) {
  const x = -1.117, z = -1.657;
  const course = (y: number, top: number, base: number, height: number, color: string) =>
    m.add(new THREE.CylinderGeometry(top, base, height, 14), color, new THREE.Matrix4().makeTranslation(x, y, z));
  m.box([x, 0.51, z], [0.682, 0.84, 0.682], brick);
  course(2.479, 0.183, 0.315, 3.16, brick);
  for (let i = 0; i < 8; i++) {
    const r = 0.325 - i * 0.0174;
    course(0.96 + i * 0.419, r, r, 0.037, iron);
  }
  course(4.02, 0.237, 0.206, 0.13, "#bf5b39");
  course(4.104, 0.251, 0.251, 0.052, stone);
  course(4.139, 0.171, 0.171, 0.019, iron);
}

function courtyard(block: Block) {
  const { masonry: m, signs, lit } = block;
  for (const x of [-1.596, 1.276]) {
    m.box([x, 0.806, 2.197], [0.085, 1.411, 0.084], iron);
    m.box([x, 0.253, 2.197], [0.167, 0.301, 0.161], "#836957");
    for (const y of [0.423, 1.405]) m.box([x, y, 2.197], [0.14, 0.047, 0.144], stone);
    m.rod([x, 0.856, 2.197], [x * 0.723, 1.223, 2.197], 0.023, iron);
    lit.bud([x, 1.553, 2.197], [0.082, 0.095, 0.082], amber);
  }
  m.box([-0.16, 1.283, 2.197], [2.849, 0.341, 0.062], iron);
  for (const face of [-1, 1]) signs.upright([0, 804, 1024, 126],
    [-0.16, 1.283, 2.197 + face * 0.035], 2.797, 0.336, face < 0 ? Math.PI : 0);
  for (let i = 0; i < 3; i++) {
    const z = -0.067 + i * 0.845;
    m.rod([3.49, 0.102, z], [3.49, 1.648, z], 0.024, iron);
    festoon(block, [-2.06, 1.633, z], [3.49, 1.633, z], 15);
  }

  // Patio tables and barrel planters leave the middle of the lane clear.
  for (const x of [0.457, 1.573, 2.677]) {
    m.rod([x, 0.112, 0.002], [x, 0.417, 0.002], 0.034, iron);
    m.add(new THREE.CylinderGeometry(0.216, 0.216, 0.044, 12), wood,
      new THREE.Matrix4().makeTranslation(x, 0.417, 0.002));
    lit.box([x, 0.483, 0.002], [0.059, 0.082, 0.058], amber);
    for (const s of [-1, 1]) {
      m.box([x + s * 0.324, 0.224, 0], [0.168, 0.236, 0.182], iron);
      m.box([x + s * 0.406, 0.377, 0], [0.036, 0.283, 0.194], "#b14534");
    }
  }
  for (const x of [-1.636, 1.828]) {
    m.add(new THREE.CylinderGeometry(0.163, 0.133, 0.341, 10), wood,
      new THREE.Matrix4().makeTranslation(x, 0.284, 1.648));
    for (const y of [0.185, 0.394]) m.rod([x, y, 1.648], [x, y + 0.044, 1.648], 0.181, iron);
    m.bud([x, 0.55, 1.648], [0.22, 0.219, 0.224], "#48734c");
  }
  flowerBox(block, -2.77, 0.18, 2.297, 1.32);

  // Freestanding bent-steel heart facing the corner.
  const outline = new THREE.CatmullRomCurve3([
    [0, 0], [-0.53, 0.616], [-0.335, 0.91], [0, 0.735],
    [0.335, 0.91], [0.53, 0.616], [0, 0],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  m.box([2.793, 0.186, 1.798], [1.172, 0.16, 0.374], iron, [0, 0.424, 0]);
  lit.add(new THREE.TubeGeometry(outline, 32, 0.061, 6), "#ed483b",
    new THREE.Matrix4().makeRotationY(0.424).setPosition(2.793, 0.264, 1.798));
}

function buildDistrict() {
  const block = new Block();
  const { masonry: m, signs } = block;
  m.box([0, 0.052, 0], [7.57, 0.104, 4.946], "#73554a");
  signs.quad([0, 0, 1024, 512], [-3.776, 0.108, 2.46], [3.776, 0.108, 2.46],
    [3.776, 0.108, -2.46], [-3.776, 0.108, -2.46]);
  mill(block, -2.601, -1.353, 1.984, 1.79, 3, 3, 0);
  mill(block, 0.371, -1.423, 2.086, 1.591, 2, 3, 1);
  mill(block, 2.61, -1.424, 1.988, 1.639, 3, 3, 3);
  mill(block, -2.812, 0.919, 1.506, 2.282, 2, 3, 2);
  chimney(block);
  signs.upright([624, 512, 400, 292], [3.681, 1.706, -1.424], 1.355, 0.987, Math.PI / 2);
  courtyard(block);
  return block.build();
}

const model = buildDistrict();

export default function DistilleryDistrict() {
  return <BlockModel model={model} texturePath="/distillery.svg" />;
}
