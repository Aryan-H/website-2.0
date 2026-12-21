"use client";

import { Block, BlockModel, type Point } from "./BlockGeometry";
import { amber, cream, iron, wood } from "./MarketStreet";

export const LOOP_POSITION: Point = [19.5, 0, -21.57];
const crimson = "#cb2736";
const silver = "#b5c3c3";
const black = "#14222c";
const radius = 1.46;
const straight = 1.88;
const wireY = 1.32;

function track({ masonry: m }: Block) {
  // Both rails and the contact wire follow the same semicircular returns.
  for (const side of [-1, 1]) {
    for (const offset of [-0.145, 0, 0.145]) {
      const r = radius + offset;
      const y = offset ? 0.116 : wireY;
      const color = offset ? silver : iron;
      const at = (i: number): Point => [
        side * (straight + Math.sin(i * Math.PI / 16) * r), y, Math.cos(i * Math.PI / 16) * r,
      ];
      if (offset) m.box([0, y, side * r], [2 * straight, 0.024, 0.035], color);
      else m.rod([-straight, y, side * r], [straight, y, side * r], 0.009, color);
      for (let i = 0; i < 16; i++) {
        if (!offset) m.rod(at(i), at(i + 1), 0.009, color);
        else {
          const [x, , z] = at(i);
          const [endX, , endZ] = at(i + 1);
          m.box([(x + endX) / 2, y, (z + endZ) / 2], [r * Math.PI / 16, 0.024, 0.035],
            color, [0, side * (i + 0.5) * Math.PI / 16, 0]);
        }
      }
    }
    for (const z of [-1, 1]) {
      const x = side * 2.06;
      m.rod([x, 0.1, z], [x, 1.59, z], 0.028, iron);
      m.rod([x, wireY, z], [x, wireY, z * 1.59], 0.018, iron);
      m.rod([x, 1.55, z], [x, wireY, z * 1.46], 0.012, iron);
      m.box([x, 1.53, z], [0.09, 0.064, 0.09], crimson);
    }
    m.rod([side * 2.73, 0.1, 0], [side * 2.73, 1.55, 0], 0.028, iron);
    m.rod([side * 2.73, wireY, 0], [side * 3.39, wireY, 0], 0.019, iron);
  }
}

function streetcar({ masonry: m, lit, signs }: Block) {
  const z = radius;
  m.box([0, 0.21, z], [3.23, 0.154, 0.36], black);
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.707;
    const cab = Math.abs(i) === 2;
    m.box([x, 0.54, z], [0.668, 0.57, 0.494], crimson);
    m.box([x, 0.584, z], [0.67, 0.326, 0.51], black);
    m.box([x, 0.408, z], [0.67, 0.039, 0.516], "#f4eadc");
    m.box([x, 0.835, z], [0.67, 0.048, 0.506], silver);
    if (i < 2) m.box([x + 0.354, 0.542, z], [0.046, 0.56, 0.458], iron);
    if (i % 2 === 0) m.box([x, 0.89, z], [0.414, 0.065, 0.35], "#657580");
    for (const side of [-1, 1]) {
      const face = z + side * 0.26;
      if (cab || i === 0) {
        for (const dx of [-0.14, 0.14]) {
          lit.box([x + dx, 0.59, face], [0.249, 0.228, 0.009], cab ? "#38607a" : "#b0875c");
        }
        signs.upright([0, 300, 480, 180], [x, 0.335, face], 0.206, 0.078, side < 0 ? Math.PI : 0);
      } else {
        m.box([x, 0.494, face], [0.41, 0.468, 0.017], "#dedacf");
        for (const dx of [-0.095, 0.095]) {
          m.box([x + dx, 0.5, face + side * 0.012], [0.166, 0.42, 0.012], black);
          lit.box([x + dx, 0.58, face + side * 0.02], [0.137, 0.231, 0.006], "#d7a367");
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    const end = side * 1.76;
    m.box([end, 0.604, z], [0.09, 0.41, 0.47], black, [0, 0, side * 0.16]);
    lit.box([end + side * 0.05, 0.568, z], [0.012, 0.211, 0.421], "#29516a", [0, 0, side * 0.16]);
    m.box([end + side * 0.038, 0.331, z], [0.169, 0.161, 0.466], crimson);
    signs.upright([0, 160, 1024, 140], [end + side * 0.045, 0.748, z], 0.424, 0.066, side * Math.PI / 2);
    for (const dz of [-0.16, 0.16]) lit.box([end + side * 0.125, 0.36, z + dz], [0.017, 0.047, 0.089], side > 0 ? "#fff6d1" : "#ee4035");
    const d = z + side * 0.1;
    m.rod([-0.22, 0.92, d], [0.16, 1.12, d], 0.015, black);
    m.rod([0.16, 1.12, d], [-0.12, 1.29, d], 0.014, black);
  }
  m.box([-0.12, 1.3, z], [0.069, 0.025, 0.408], iron);
}

function station() {
  const block = new Block();
  const { masonry: m, lit, signs } = block;
  m.box([0, 0.05, 0], [7.38, 0.1, 4.53], "#58626a");
  track(block);
  streetcar(block);
  m.box([0, 0.145, 0], [4.78, 0.094, 1.99], "#b3a698");
  for (const side of [-1, 1]) {
    m.box([0, 0.196, side * 0.93], [4.72, 0.012, 0.077], "#f3bf50");
    for (let i = 0; i < 7; i++) m.box([side * 2.48, 0.134, 0.86 + i * 0.21], [0.445, 0.01, 0.095], cream);
    for (const x of [-1.95, 1.95]) {
      m.box([x, 0.35, side * 0.44], [0.5, 0.062, 0.165], wood);
      m.box([x, 0.273, side * 0.44], [0.366, 0.145, 0.097], iron);
    }
  }
  // Brick ticket hall, clerestory and a projecting platform canopy.
  m.box([0, 0.8, -0.21], [3.11, 1.235, 0.98], "#994832");
  for (const side of [-1, 1]) {
    const z = -0.21 + side * 0.498;
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.427;
      m.box([x, 0.68, z], [0.362, 0.93, 0.038], iron);
      lit.box([x, 0.739, z + side * 0.022], [0.32, 0.652, 0.016], i % 2 ? "#d89858" : "#43758a");
      m.box([x, 0.78, z + side * 0.034], [0.026, 0.76, 0.02], iron);
      m.box([x, 0.924, z + side * 0.035], [0.34, 0.034, 0.021], iron);
    }
    m.box([side * 1.566, 0.757, -0.2], [0.04, 0.65, 0.65], cream);
    signs.upright([0, 500, 512, 512], [side * 1.591, 0.757, -0.2], 0.62, 0.62, side * Math.PI / 2);
    m.box([side * 1.86, 0.74, 0], [0.053, 1.1, 0.053], iron);
    m.rod([side * 1.86, 0.92, 0], [side * 1.86, 1.27, 0.67], 0.027, iron);
    lit.box([0, 1.229, side * 0.794], [4.17, 0.027, 0.054], amber);
    signs.upright([0, 0, 1024, 160], [0, 1.467, side * 0.93], 2.01, 0.313, side < 0 ? Math.PI : 0);
    m.box([0, 1.467, side * 0.9], [2.04, 0.329, 0.045], iron);
    m.box([0, 1.816, -0.17 + side * 0.324], [3.43, 0.065, 0.796], "#3f817c", [side * 0.42, 0, 0]);
  }
  m.box([0, 1.295, 0], [4.46, 0.095, 1.838], iron);
  m.box([0, 1.35, 0], [4.48, 0.046, 1.852], crimson);
  lit.box([0, 1.535, -0.17], [3.15, 0.296, 1.02], "#cf9154");
  for (let i = -5; i <= 5; i++) m.box([i * 0.31, 1.529, -0.17], [0.042, 0.33, 1.06], iron);
  m.box([0, 1.97, -0.17], [3.47, 0.06, 0.074], silver);
  for (const x of [-1.51, 1.51]) {
    m.box([x, 1.468, 0.8], [0.62, 0.239, 0.045], iron);
    signs.upright([0, 300, 480, 180], [x, 1.477, 0.827], 0.584, 0.22);
  }
  for (const [i, x] of [-1.46, -1.15, 0.45, 1.37].entries()) {
    const z = i % 2 ? 0.67 : 0.536;
    m.box([x, 0.288, z], [0.078, 0.193, 0.082], iron);
    m.box([x, 0.474, z], [0.146, 0.226, 0.121], [crimson, "#518d81", "#da9a4a", "#5689af"][i]);
    m.bud([x, 0.652, z], [0.08, 0.1, 0.081], i % 2 ? "#915539" : "#dc9a6b");
  }
  return block.build();
}

const model = station();
export default function GardensLoop() {
  return <group position={LOOP_POSITION}><BlockModel model={model} texturePath="/gardens-loop.svg" /></group>;
}
