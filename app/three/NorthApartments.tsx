"use client";

import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";
import { amber, canopy, flowerBox, iron, wood } from "./MarketStreet";

export const TIDELINE_POSITION: Point = [1.5, 0, -21.57];
export const YORK_POSITION: Point = [10.5, 0, -21.57];

const limestone = "#dec8a5";
const copper = "#358579";
const brass = "#d7a554";
const pearl = "#c6dbe1";
const brick = "#a2573b";
const steel = "#627686";
const glass = "#193445";
const deck = 1.284;
const pitch = 0.465;

function windowTint(i: number, j: number, cool: boolean) {
  const n = (i * 31 + j * 11 + i * j * 7 + j * j * 3 + 13) % 61;
  if (n % 7 < 2) return n % 2 ? "#e9aa68" : "#af754f";
  return cool ? ["#194359", "#265878", "#236373"][n % 3] : n % 2 ? "#24374c" : "#37536a";
}

function shops(block: Block, modern: boolean) {
  const { masonry: m, lit, signs } = block;
  const trim = modern ? pearl : limestone;
  // Sign rows in north-shops.svg, ordered left to right along each block.
  const stores = modern ? [1, 0, 2] : [4, 3, 5];
  m.box([0, 0.053, 0], [7.47, 0.106, 4.554], modern ? "#707f87" : "#877b72");
  for (let i = -8; i <= 8; i++) m.box([i * 0.438, 0.108, 1.542], [0.013, 0.004, 1.413], iron);
  m.box([0, 0.68, -0.545], [6.966, 1.144, 2.888], modern ? glass : "#733d32");
  m.box([0, deck - 0.069, -0.545], [7.128, 0.138, 3.055], trim);
  m.box([0, deck + 0.008, -0.545], [6.99, 0.023, 2.956], iron);
  for (const side of [-1, 1]) {
    for (let j = -4; j <= 4; j++) {
      const z = -0.545 + j * 0.307;
      lit.box([side * 3.492, 0.627, z], [0.018, 0.771, 0.264], windowTint(2, j + 4, modern));
    }
    m.box([side * 3.519, 1.07, -0.545], [0.093, 0.257, 1.898], iron);
    signs.upright([0, stores[side < 0 ? 0 : 2] * 128, 1024, 128], [side * 3.571, 1.07, -0.545], 1.84, 0.219, side * Math.PI / 2);
  }
  for (let j = -9; j <= 9; j++) {
    lit.box([j * 0.358, 0.657, -1.998], [0.293, 0.678, 0.022], windowTint(5, j + 9, modern));
  }
  for (let bay = -1; bay <= 1; bay++) {
    const x = bay * 2.309;
    const tile = stores[bay + 1];
    m.box([x, 0.623, 0.921], [2.225, 0.975, 0.082], iron);
    for (let j = 0; j < 6; j++) {
      const u = x + (j - 2.5) * 0.353;
      const door = j === 2 || j === 3;
      lit.box([u, 0.506, 0.97], [0.322, 0.682, 0.021], door ? "#35566b" : bay ? "#dba066" : "#997458");
      if (door) m.box([u + (j === 2 ? 0.118 : -0.118), 0.449, 0.996], [0.019, 0.17, 0.03], brass);
      else m.box([u, 0.3, 0.992], [0.334, 0.048, 0.024], iron);
    }
    for (const s of [-1, 1]) {
      m.box([x + s * 1.126, 0.659, 0.963], [0.092, 1.105, 0.181], trim);
      signs.upright([256 + (tile % 3) * 256, 768 + Math.floor(tile / 3) * 128, 256, 128],
        [x + s * 0.706, 0.529, 1.002], 0.669, 0.374);
    }
    m.box([x, 1.028, 1.01], [2.145, 0.308, 0.127], iron);
    signs.upright([0, tile * 128, 1024, 128], [x, 1.032, 1.082], 2.104, 0.269);
    if (tile === 1 || tile === 5) canopy(block, x, 0.979, 2.107, modern ? "#ba2331" : "#38664c");
    else {
      m.box([x, 0.875, 1.11], [2.145, 0.054, 0.336], tile === 3 ? wood : iron);
      lit.box([x, 0.853, 1.282], [2.096, 0.018, 0.019], tile === 0 || tile === 4 ? "#d3eaff" : amber);
    }
  }
  for (const s of [-1, 1]) {
    flowerBox(block, s * 1.148, 0.195, 1.979, 0.976);
    const x = s * 3.433;
    m.box([x, 0.183, 1.919], [0.425, 0.152, 0.427], trim);
    m.rod([x, 0.219, 1.919], [x, 0.608, 1.919], 0.038, wood);
    m.bud([x, 0.654, 1.919], [0.244, 0.257, 0.249], modern ? "#407d57" : "#a55030");
    for (const dx of [0.469, 1.854, 2.817]) {
      m.box([s * dx, 0.271, 2.124], [0.067, 0.341, 0.07], iron);
      lit.box([s * dx, 0.454, 2.124], [0.072, 0.055, 0.072], amber);
    }
  }
}

// Each floor shares the same glazed cylinder. A rotating wave in the
// balcony depth gives the two buildings opposite spirals.
function spiral({ masonry: m, lit }: Block, x: number, floors: number, radius: number) {
  const n = 24;
  const z = -0.551;
  const point = (i: number, r: number, y: number): Point => {
    const angle = i * 2 * Math.PI / n;
    return [x + r * Math.sin(angle), y, z + r * Math.cos(angle)];
  };
  const top = deck + floors * pitch;
  m.add(new THREE.CylinderGeometry(radius, radius, top - deck, n), glass,
    new THREE.Matrix4().makeTranslation(x, (top + deck) / 2, z));
  for (let f = 0; f <= floors; f++) {
    const y = deck + f * pitch + 0.021;
    const rim = (i: number, h: number, inset = 0): Point => {
      const wave = Math.cos(i * 4 * Math.PI / n + f * 0.6 * Math.sign(x));
      return point(i, radius + 0.221 + 0.119 * wave - inset, y + h);
    };
    for (let i = 0; i < n; i++) {
      const j = i + 1;
      m.quad(pearl, rim(i, 0), rim(j, 0), rim(j, 0.062), rim(i, 0.062));
      m.quad("#84a8b6", rim(i, 0.062), rim(j, 0.062), point(j, radius - 0.01, y + 0.062), point(i, radius - 0.01, y + 0.062));
      m.quad("#335e75", rim(i, 0.063, 0.035), rim(j, 0.063, 0.035), rim(j, 0.192, 0.035), rim(i, 0.192, 0.035));
      if (f < floors) {
        const pane = (a: number, h: number) => point(a, radius + 0.009, y + h);
        lit.quad(windowTint(f, i, true), pane(i + 0.04, 0.077), pane(j - 0.04, 0.077),
          pane(j - 0.04, 0.426), pane(i + 0.04, 0.426));
      } else {
        m.quad("#335e75", rim(j, 0.063, 0.035), rim(i, 0.063, 0.035), rim(i, 0.192, 0.035), rim(j, 0.192, 0.035));
        lit.quad("#88deed", rim(j, 0.19, 0.035), rim(i, 0.19, 0.035), rim(i, 0.222, 0.035), rim(j, 0.222, 0.035));
        lit.quad("#88deed", rim(i, 0.19, 0.035), rim(j, 0.19, 0.035), rim(j, 0.222, 0.035), rim(i, 0.222, 0.035));
      }
    }
  }
  const cap = new THREE.Matrix4().makeTranslation(x, top + 0.248, z);
  m.add(new THREE.CylinderGeometry(radius * 0.561, radius * 0.561, 0.492, 16), "#346074", cap);
  m.add(new THREE.CylinderGeometry(radius * 0.636, radius * 0.636, 0.051, 16), pearl, cap.setPosition(x, top + 0.502, z));
  for (let i = 0; i < n; i += 2) m.rod(point(i, radius * 0.56, top), point(i, radius * 0.56, top + 0.5), 0.024, pearl);
}

function tideline() {
  const block = new Block();
  shops(block, true);
  spiral(block, -2.011, 13, 1.071);
  spiral(block, 2.087, 8, 0.975);
  const { masonry: m, lit } = block;
  m.box([0, 1.337, -0.549], [1.253, 0.08, 2.369], pearl);
  lit.box([0, 1.377, -0.549], [1.109, 0.018, 2.224], "#28a2b8");
  for (let i = 0; i < 8; i++) {
    lit.box([Math.sin(i * 3) * 0.255, 1.389, -1.329 + i * 0.211], [0.267, 0.005, 0.019], "#79d8d7");
  }
  for (const s of [-1, 1]) {
    flowerBox(block, 0, 1.354, -0.556 + s * 1.403, 1.449);
    m.box([s * 0.277, 1.465, 0.642], [0.037, 0.291, 0.035], pearl);
  }
  m.box([0, 1.606, 0.642], [0.58, 0.034, 0.033], pearl);
  return block.build();
}

// Limestone piers run up the full height of each setback. The west
// building uses punched brick openings and a steel fire escape instead.
function tier({ masonry: m, lit }: Block, x: number, base: number, width: number, depth: number,
  floors: number, bays: number, loft = false) {
  const top = base + floors * pitch;
  const z = -0.552;
  m.box([x, (base + top) / 2, z], [width, top - base, depth], loft ? brick : "#997052");
  for (let wall = 0; wall < 4; wall++) {
    const yaw = wall * Math.PI / 2;
    const span = wall % 2 ? depth : width;
    const face = (wall % 2 ? width : depth) / 2;
    const count = wall % 2 ? Math.round(depth / 0.473) : bays;
    const step = span / count;
    const at = (u: number, y: number, d: number): Point => [
      x + u * Math.cos(yaw) + (face + d) * Math.sin(yaw), y,
      z - u * Math.sin(yaw) + (face + d) * Math.cos(yaw),
    ];
    for (let i = 0; i <= count; i++) {
      const u = i * step - span / 2;
      if (!loft || i % 2 === 0 || i === count) {
        m.box(at(u, (base + top) / 2, 0.024), [0.094, top - base, 0.087],
          loft ? "#ba6f50" : limestone, [0, yaw, 0]);
      }
      if (i === count) continue;
      for (let f = 0; f < floors; f++) {
        const y = base + f * pitch + 0.082;
        const a = u + 0.081, b = u + step - 0.081;
        const h = loft ? 0.297 : 0.363;
        lit.quad(windowTint(f + wall, i + wall, false), at(a, y, 0.01), at(b, y, 0.01),
          at(b, y + h, 0.01), at(a, y + h, 0.01));
        if (loft) {
          m.quad(iron, at(a, y + 0.199, 0.014), at(b, y + 0.199, 0.014),
            at(b, y + 0.219, 0.014), at(a, y + 0.219, 0.014));
        }
      }
    }
  }
  m.box([x, top - 0.016, z], [width + 0.185, 0.086, depth + 0.185], limestone);
  m.box([x, top + 0.043, z], [width + 0.143, 0.047, depth + 0.143], loft ? iron : copper);
  return top;
}

function york() {
  const block = new Block();
  shops(block, false);
  const { masonry: m, lit, signs } = block;
  const west = -1.818, east = 1.569;
  const roof = tier(block, west, deck, 2.931, 2.37, 6, 6, true);
  for (let i = 1; i < 6; i++) {
    const y = deck + i * pitch;
    m.box([west, y, 0.812], [1.318, 0.035, 0.353], iron);
    m.box([west, y + 0.191, 0.981], [1.318, 0.023, 0.023], iron);
    for (let j = -4; j <= 4; j++) m.box([west + j * 0.159, y + 0.092, 0.981], [0.018, 0.192, 0.018], iron);
    const sign = i % 2 ? -1 : 1;
    for (const z of [0.77, 0.904]) {
      m.rod([west - sign * 0.43, y, z], [west + sign * 0.43, y - pitch, z], 0.022, iron);
    }
    for (let j = 0; j < 6; j++) {
      m.box([west + sign * (j - 2.5) * 0.144, y - (j + 0.5) * pitch / 6, 0.836],
        [0.147, 0.027, 0.157], steel);
    }
  }
  // A row of roof lights behind the water tank.
  for (let j = -2; j <= 2; j++) {
    m.box([west + j * 0.491, roof + 0.141, -1.438], [0.438, 0.145, 0.434], iron);
    lit.box([west + j * 0.491, roof + 0.219, -1.438], [0.378, 0.018, 0.376], j % 2 ? "#825941" : "#37526a");
  }
  for (const dx of [-0.899, 0, 0.899]) flowerBox(block, west + dx, roof + 0.116, 0.451, 0.833);
  // Rooftop cistern on crossed iron supports.
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) m.rod([west + s * 0.34, roof, -0.728 + t * 0.34],
      [west + s * 0.214, roof + 0.449, -0.728 + t * 0.214], 0.034, iron);
    m.rod([west + s * 0.34, roof, -0.388], [west - s * 0.214, roof + 0.449, -0.514], 0.021, iron);
  }
  const tank = (r: number, bottom: number, h: number, y: number, color: string) =>
    m.add(new THREE.CylinderGeometry(r, bottom, h, 16), color,
      new THREE.Matrix4().makeTranslation(west, roof + y, -0.728));
  tank(0.425, 0.408, 0.715, 0.797, wood);
  for (const y of [0.494, 0.734, 1.092]) tank(0.436, 0.436, 0.039, y, iron);
  tank(0.021, 0.496, 0.219, 1.264, copper);

  const first = tier(block, east, deck, 3.16, 2.548, 5, 7);
  const second = tier(block, east, first, 2.433, 2.025, 4, 5);
  const crown = tier(block, east, second, 1.704, 1.498, 2, 4);
  for (const s of [-1, 1]) {
    flowerBox(block, east + s * 0.691, first + 0.119, 0.627, 1.18);
    lit.box([east + s * 0.957, 2.462, 0.797], [0.029, 2.266, 0.024], amber);
  }
  m.box([east, crown + 0.406, -0.552], [1.129, 0.816, 1.129], limestone);
  for (let wall = 0; wall < 4; wall++) {
    const yaw = wall * Math.PI / 2;
    signs.upright([0, 768, 256, 256], [east + 0.575 * Math.sin(yaw), crown + 0.419,
      -0.552 + 0.575 * Math.cos(yaw)], 0.638, 0.638, yaw);
  }
  m.box([east, crown + 0.844, -0.552], [1.273, 0.084, 1.273], brass);
  m.add(new THREE.CylinderGeometry(0.147, 0.911, 0.704, 4), copper,
    new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(east, crown + 1.237, -0.552));
  m.rod([east, crown + 1.577, -0.552], [east, crown + 2.013, -0.552], 0.026, brass);
  lit.bud([east, crown + 2.023, -0.552], [0.059, 0.059, 0.059], amber);
  return block.build();
}

const models = [tideline(), york()];

export default function NorthApartments() {
  return (
    <>
      <group position={TIDELINE_POSITION}>
        <BlockModel model={models[0]} texturePath="/north-shops.svg" />
      </group>
      <group position={YORK_POSITION}>
        <BlockModel model={models[1]} texturePath="/north-shops.svg" />
      </group>
    </>
  );
}
