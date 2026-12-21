"use client";

import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";
import { amber, canopy, cream, festoon, flowerBox, iron, shop, wood } from "./MarketStreet";

export const BERCZY_POSITION: Point = [28, 0, -2.25];
const cx = -0.89;
const stone = "#c6b7a5";
const brick = "#9c4932";
const bronze = "#815839";
const green = "#255a4d";

function round(block: Block, position: Point, top: number, base: number, height: number, color: string, sides = 24) {
  block.masonry.add(new THREE.CylinderGeometry(top, base, height, sides), color,
    new THREE.Matrix4().makeTranslation(...position));
}

// Local +Z points toward the muzzle. Return its tip for the fountain jets.
function dog({ masonry: m }: Block, [x, y, z]: Point, angle: number, scale: number, coat: string, sitting: boolean) {
  const at = (u: number, h: number, v: number): Point => [
    x + scale * (u * Math.cos(angle) + v * Math.sin(angle)), y + h * scale,
    z + scale * (v * Math.cos(angle) - u * Math.sin(angle)),
  ];
  const part = (p: Point, a: number, b: number, c: number, color = coat) =>
    m.bud(p, [scale * a, scale * b, scale * c], color);
  const back = sitting ? 0.102 : 0.187;
  m.rod(at(0, back, -0.085), at(0, 0.215, 0.077), scale * 0.092, coat);
  part(at(0, back, -0.08), 0.101, 0.094, 0.102);
  part(at(0, 0.228, 0.072), 0.09, 0.119, 0.092);
  part(at(0, 0.349, 0.106), 0.106, 0.099, 0.101);
  part(at(0, 0.343, 0.197), 0.069, 0.05, 0.074);
  part(at(0, 0.365, 0.252), 0.033, 0.026, 0.026, iron);
  for (const s of [-1, 1]) {
    const u = s * 0.059;
    m.rod(at(u, 0.202, 0.07), at(u, 0.014, 0.098), scale * 0.029, coat);
    m.rod(at(u, back, -0.091), at(u, 0.015, sitting ? -0.03 : -0.105), scale * 0.036, coat);
    part(at(s * 0.083, sitting ? 0.419 : 0.33, 0.072), 0.038, 0.072, 0.054, sitting ? coat : "#573a2d");
  }
  m.rod(at(0, back, -0.132), at(0.057, sitting ? 0.038 : 0.313, -0.234), 0.022 * scale, coat);
  return at(0, 0.336, 0.243);
}

function fountain(block: Block) {
  const { masonry: m, lit } = block;
  const tier = (y: number, top: number, base: number, h: number, color: string) =>
    round(block, [cx, y, 0], top, base, h, color, 32);
  tier(0.14, 1.395, 1.395, 0.032, "#d1bda1");
  tier(0.169, 0.936, 0.974, 0.059, "#988579");
  tier(0.251, 0.847, 0.906, 0.12, stone);
  tier(0.336, 0.899, 0.899, 0.06, cream);
  tier(0.373, 0.746, 0.746, 0.023, "#3996a7");
  tier(0.553, 0.12, 0.265, 0.349, stone);
  tier(0.774, 0.47, 0.131, 0.191, stone);
  tier(0.898, 0.489, 0.489, 0.058, cream);
  tier(0.932, 0.402, 0.402, 0.016, "#52acbb");
  tier(1.121, 0.087, 0.148, 0.371, stone);
  tier(1.331, 0.241, 0.091, 0.118, cream);
  tier(1.418, 0.249, 0.249, 0.06, bronze);
  m.rod([cx, 1.45, 0], [cx, 1.637, 0], 0.025, bronze);
  lit.box([cx, 1.65, 0], [0.307, 0.076, 0.08], "#f7ba53");
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    lit.bud([cx + s * 0.153, 1.65 + t * 0.038, 0], [0.055, 0.059, 0.055], "#f7ba53");
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const radial = (r: number, y: number): Point => [cx + r * Math.sin(a), y, r * Math.cos(a)];
    let prev = dog(block, radial(0.814, 0.37), a + Math.PI, i % 2 ? 0.83 : 0.97, bronze, i % 2 === 0);
    const start = prev;
    for (let j = 1; j <= 4; j++) {
      const t = j / 4;
      const next = radial(Math.hypot(start[0] - cx, start[2]) * (1 - t) + 0.314 * t,
        start[1] * (1 - t) + 0.384 * t + 0.353 * t * (1 - t));
      lit.rod(prev, next, 0.009, "#80c8db");
      prev = next;
    }
    if (i % 2) dog(block, radial(0.392, 0.942), a + Math.PI, 0.662, bronze, true);
    else lit.rod(radial(0.44, 0.914), radial(0.524, 0.388), 0.013, "#79bdd3");
  }
}

function cafe(block: Block) {
  const { masonry: m, lit } = block;
  const x = 2.027;
  m.box([x, 0.122, 0], [2.11, 0.054, 4.311], "#ba8f73");
  const front = shop(block, x, -0.354, 1.904, 1.686, 2.108, "#a55039", green);
  front.box(0, 1.034, 0.064, 1.823, 0.281, 0.095, green);
  front.sign([0, 0, 1024, 160], 0, 1.034, 0.118, 1.756, 0.271);
  canopy(block, x, -0.31, 1.91, green, 0.89);
  for (const s of [-1, 1]) {
    flowerBox(block, x + s * 0.438, 1.296, -0.184, 0.641);
    for (let i = -1; i <= 1; i++) {
      const z = -1.191 + i * 0.509;
      for (const y of [0.561, 1.523]) {
        lit.box([x + s * 0.964, y, z], [0.028, 0.439, 0.319], i ? "#c08857" : "#35586b");
        m.box([x + s * 0.981, y + 0.054, z], [0.032, 0.033, 0.349], iron);
        m.box([x + s * 0.978, y - 0.253, z], [0.093, 0.051, 0.396], cream);
      }
    }
    m.box([x, 2.248, -1.197 + s * 0.444], [2.013, 0.062, 0.99], "#344451", [0.361 * s, 0, 0]);
    const end = x + s * 0.945;
    m.quad(brick, [end, 2.105, -1.197 + s * 0.84], [end, 2.105, -1.197 - s * 0.84],
      [end, 2.417, -1.197 - s * 0.022], [end, 2.417, -1.197 + s * 0.022]);
    m.box([x + s * 0.938, 0.55, 1.896], [0.038, 0.82, 0.038], iron);
  }
  m.box([x, 2.427, -1.197], [2.029, 0.059, 0.084], iron);
  festoon(block, [x - 0.938, 0.96, 1.896], [x + 0.938, 0.96, 1.896], 7);
  m.box([x + 0.537, 2.394, -1.443], [0.239, 0.619, 0.234], brick);
  m.box([x + 0.537, 2.728, -1.443], [0.284, 0.064, 0.28], stone);
  for (const [i, [u, z]] of [[1.56, 0.572], [2.585, 0.881], [1.713, 1.602]].entries()) {
    round(block, [u, 0.428, z], 0.201, 0.201, 0.043, wood, 12);
    m.rod([u, 0.153, z], [u, i === 2 ? 0.419 : 1.042, z], 0.021, iron);
    if (i !== 2) round(block, [u, 1.051, z], 0.047, 0.435, 0.186, i ? "#ad4634" : cream, 8);
    for (const side of [-1, 1]) {
      const dx = u + side * 0.303;
      m.box([dx, 0.287, z], [0.153, 0.054, 0.17], green);
      m.box([dx, 0.211, z], [0.073, 0.136, 0.088], iron);
      m.box([dx + side * 0.074, 0.368, z], [0.031, 0.181, 0.17], green);
      m.box([u + side * 0.094, 0.483, z], [0.049, 0.065, 0.05], cream);
    }
  }
  flowerBox(block, 2.656, 0.232, 1.937, 0.744);
  festoon(block, [2.966, 1.335, -0.318], [2.965, 0.96, 1.896], 8);
}

function park() {
  const block = new Block();
  const { masonry: m, lit, signs } = block;
  m.box([0, 0.052, 0], [6.31, 0.104, 4.664], "#a89984");
  m.box([-1.03, 0.113, 0], [4.025, 0.026, 4.36], "#47764b");
  for (const side of [-1, 1]) {
    for (const axis of [-1, 1]) {
      const bend = (t: number, edge: number): Point => [
        cx + side * (t * (side < 0 ? 1.5 : 1.31) + 0.207 * Math.sin(t * Math.PI)) + edge, 0.133, axis * t * 2.277,
      ];
      for (let i = 3; i < 10; i++) {
        const a = i / 10, b = (i + 1) / 10;
        const left = axis * 0.266;
        m.quad("#d1bda1", bend(a, -left), bend(b, -left), bend(b, left), bend(a, left));
      }
    }
  }
  m.box([-1.041, 0.132, 0], [4.123, 0.015, 0.492], "#d1bda1");
  fountain(block);
  cafe(block);
  for (const [i, [x, z]] of [[-2.657, -1.29], [-2.748, 0.894], [-1.069, -1.819], [0.663, -1.657], [0.64, -0.665]].entries()) {
    m.rod([x, 0.126, z], [x, 1.022, z], 0.059, wood);
    for (const s of [-1, 1]) {
      m.rod([x, 0.615, z], [x + s * 0.189, 1.08, z], 0.033, wood);
      m.bud([x + s * 0.148, 1.115, z + s * 0.104], [0.342, 0.405, 0.328], i % 2 ? "#749747" : "#457950");
    }
    m.bud([x, 1.435, z], [0.366, 0.434, 0.351], i % 2 ? "#abaf59" : "#639656");
  }
  for (const x of [-2.661, 0.436]) {
    m.rod([x, 0.124, 1.856], [x, 1.273, 1.856], 0.026, iron);
    lit.box([x, 1.307, 1.856], [0.127, 0.212, 0.129], amber);
    round(block, [x, 1.449, 1.856], 0.038, 0.144, 0.096, iron, 6);
  }
  for (const s of [-1, 1]) {
    const x = cx + s * 0.839;
    m.box([x, 0.297, 1.61], [0.634, 0.058, 0.194], wood);
    m.box([x, 0.412, 1.699], [0.634, 0.163, 0.043], wood);
    for (const dx of [-0.233, 0.233]) m.box([x + dx, 0.204, 1.61], [0.054, 0.169, 0.124], iron);
    m.box([cx + s * 0.355, 0.353, 2.035], [0.04, 0.447, 0.042], iron);
  }
  m.box([cx, 0.494, 2.035], [1.007, 0.262, 0.067], iron);
  signs.upright([0, 160, 1024, 252], [cx, 0.494, 2.074], 0.985, 0.244);
  for (let i = 0; i < 10; i++) {
    const x = cx + (i - 4.5) * 0.139;
    m.bud([x, 0.187, 1.855], [0.108, 0.117, 0.109], "#336445");
    lit.bud([x, 0.276, 1.855], [0.041, 0.048, 0.043], i % 2 ? "#d47060" : "#eda746");
  }
  dog(block, [-1.405, 0.158, 1.053], -1.88, 0.66, "#e2a364", false);
  m.rod([-1.355, 0.355, 1.075], [-0.992, 0.46, 1.179], 0.009, iron);
  for (const [i, [x, z]] of [[-0.895, 1.171], [-2.198, -0.024], [0.226, -0.398]].entries()) {
    for (const s of [-1, 1]) m.box([x + s * 0.042, 0.261, z], [0.054, 0.215, 0.071], iron);
    m.box([x, 0.445, z], [0.161, 0.217, 0.114], ["#ae4738", "#537ba2", "#c69944"][i]);
    m.bud([x, 0.632, z], [0.084, 0.102, 0.08], i ? "#9b6445" : "#e5b180");
  }
  return block.build();
}

const model = park();
export default function BerczyPark() {
  return <BlockModel model={model} texturePath="/berczy.svg" />;
}
