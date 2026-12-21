"use client";

import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";

export const GARDENS_POSITION: Point = [19.5, 0, -15.25];
const center = -0.752;
const ivory = "#e5dfbd";
const patina = "#387f73";
const iron = "#213c38";
const gold = "#d0a457";
const amber = "#ffcf80";
const glass = "#86e9dd";
class Conservatory extends Block {
  panes = new Block().masonry;
}

function palm({ masonry: m, lit }: Block, x: number, z: number, height: number) {
  const top = height + 0.17;
  m.rod([x, 0.17, z], [x, top, z], 0.035 * height, "#ad7741");
  for (let j = 0; j < 9; j++) {
    const a = j * 2.4 + x;
    const leaf = (r: number, y: number, w = 0): Point => [
      x + height * (r * Math.sin(a) + w * Math.cos(a)), top + height * y,
      z + height * (r * Math.cos(a) - w * Math.sin(a)),
    ];
    const color = ["#348852", "#68ac55", "#23876a"][j % 3];
    const high = j > 5;
    const tip = leaf(high ? 0.24 : 0.37, high ? 0.12 : -0.114);
    const left = leaf(0.168, high ? 0.175 : 0.057, -0.072);
    const right = leaf(0.168, high ? 0.175 : 0.057, 0.072);
    const base = leaf(0, 0);
    lit.quad(color, base, left, tip, right);
    lit.quad("#226746", base, right, tip, left);
  }
}

function dome(block: Conservatory) {
  const { masonry: m, lit, signs, panes } = block;
  const n = 24;
  const at = (i: number, r: number, y: number): Point => {
    const a = i * 2 * Math.PI / n;
    return [r * Math.sin(a), y, center + r * Math.cos(a)];
  };
  const profile = [
    [1.31, 0.362], [1.31, 1.019], [1.31, 1.584], [1.27, 1.869],
    [1.159, 2.134], [0.973, 2.37], [0.728, 2.565], [0.41, 2.701],
  ];
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < profile.length; j++) {
      const [r, y] = profile[j];
      const [prev, h] = profile[j - 1];
      const a = at(i, prev, h), b = at(i, r, y);
      panes.quad(glass, a, at(i + 1, prev, h), at(i + 1, r, y), b);
      m.rod(a, b, i % 3 ? 0.014 : 0.028, ivory);
      if (j === 2 || j === 7) {
        m.rod(b, at(i + 1, r, y), 0.051, patina);
      } else {
        m.quad(ivory, b, at(i + 1, r, y), at(i + 1, r + 0.012, y + 0.027), at(i, r + 0.012, y + 0.027));
      }
    }
    lit.rod(at(i, 1.307, 1.531), at(i + 1, 1.307, 1.531), 0.013, amber);
  }
  const drum = (r: number, base: number, h: number, y: number, color: string, glow = false) =>
    (glow ? lit : m).add(new THREE.CylinderGeometry(r, base, h, n), color, new THREE.Matrix4().makeTranslation(0, y, center));
  drum(1.328, 1.328, 0.242, 0.227, "#93624c");
  drum(1.358, 1.358, 0.068, 0.361, ivory);
  drum(1.218, 1.218, 0.02, 0.41, "#455b38");
  drum(0.337, 0.387, 0.28, 2.838, "#f7c976", true);
  for (let i = 0; i < n; i += 2) m.rod(at(i, 0.388, 2.7), at(i, 0.34, 2.991), 0.023, iron);
  drum(0.056, 0.444, 0.229, 3.083, patina);
  drum(0.014, 0.034, 0.25, 3.298, gold);
  m.bud([0, 3.427, center], [0.061, 0.061, 0.061], gold);
  palm(block, -0.342, -0.989, 1.926);
  palm(block, 0.562, -0.596, 1.417);
  palm(block, -0.68, -0.235, 1.006);

  for (let i = 0; i < 12; i++) {
    const a = 1.2 + i * 1.93;
    lit.bud([Math.sin(a) * 0.93, 0.489, center + Math.cos(a) * 0.93],
      [0.277, 0.193, 0.221], i % 2 ? "#287046" : "#428944");
  }

  // Portico, fanlight and paired glazed entrance doors.
  m.box([0, 0.61, 0.557], [0.855, 1.002, 0.281], iron);
  for (const s of [-1, 1]) {
    m.box([s * 0.43, 0.665, 0.695], [0.102, 1.122, 0.136], ivory);
    lit.box([s * 0.186, 0.631, 0.702], [0.309, 0.794, 0.022], "#c38b4e");
    m.box([s * 0.186, 0.657, 0.728], [0.327, 0.031, 0.024], iron);
    m.box([s * 0.08, 0.519, 0.741], [0.019, 0.141, 0.033], gold);
    m.box([s * 0.296, 1.506, 0.698], [0.677, 0.071, 0.423], patina, [0, 0, -s * 0.38]);
  }
  m.box([0, 1.23, 0.655], [1.204, 0.362, 0.265], ivory);
  signs.upright([0, 672, 1024, 352], [0, 1.229, 0.791], 1.163, 0.323);
  lit.bud([0, 1.48, 0.72], [0.108, 0.108, 0.065], amber);
}

function wing(block: Conservatory, side: number) {
  const { masonry: m, lit, panes } = block;
  const outline: Point[] = [[0, 0.345, 0.849]];
  for (let i = 0; i <= 10; i++) {
    const a = i * Math.PI / 10;
    outline.push([0, 1.054 + 0.616 * Math.sin(a), 0.849 * Math.cos(a)]);
  }
  outline.push([0, 0.345, -0.849]);
  const point = (x: number, i: number): Point => [x, outline[i][1], center + outline[i][2]];
  const start = side > 0 ? 1.006 : -3.187;
  const end = start + 2.181;
  m.box([(start + end) / 2, 0.222, center], [2.181, 0.232, 1.722], "#a87154");
  m.box([(start + end) / 2, 0.341, center], [2.213, 0.069, 1.764], ivory);
  for (let j = 1; j < outline.length; j++) {
    const a = point(start, j - 1), b = point(end, j - 1);
    panes.quad(glass, a, b, point(end, j), point(start, j));
    m.rod(a, b, j === 2 || j === 12 ? 0.032 : 0.011, patina);
    for (let i = 0; i <= 6; i++) {
      const x = start + i * 2.181 / 6;
      m.rod(point(x, j - 1), point(x, j), i % 3 ? 0.013 : 0.024, ivory);
    }
  }
  const outer = side * 3.187;
  for (let j = 1; j <= 10; j++) {
    const a = point(outer, side > 0 ? j : j + 1);
    const b = point(outer, side > 0 ? j + 1 : j);
    panes.quad(glass, [outer, 0.345, b[2]], b, a, [outer, 0.345, a[2]]);
    if (j % 2) m.rod([outer, 0.345, a[2]], a, 0.017, ivory);
  }
  for (const s of [-1, 1]) {
    m.box([(start + end) / 2, 0.706, center + s * 0.85], [2.18, 0.026, 0.023], ivory);
    lit.box([(start + end) / 2, 0.994, center + s * 0.844], [2.18, 0.026, 0.024], amber);
  }
  lit.box([outer, 0.993, center], [0.038, 0.031, 1.708], amber);
  // Underplanting along the glass, with a narrow path down the middle.
  m.box([(start + end) / 2, 0.379, center], [2.17, 0.015, 1.61], "#625643");
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const x = side * (1.223 + 0.249 * i);
      const z = center + s * 0.575;
      lit.bud([x, 0.466, z], [0.192, 0.136 + (i % 3) * 0.044, 0.19],
        i % 2 ? "#3d8d51" : "#256543");
      if (i % 3 === 2) lit.bud([x, 0.669, z], [0.04, 0.056, 0.043], "#ffad63");
    }
  }
  for (let i = 0; i < 4; i++) palm(block, side * (1.424 + i * 0.493), center + (i % 2 ? 0.167 : -0.174), i % 2 ? 0.8 : 1.094);
}

function garden({ masonry: m, lit, signs }: Block) {
  m.box([0, 0.051, 0], [7.52, 0.102, 4.936], "#224635");
  signs.quad([0, 0, 1024, 672], [-3.76, 0.104, 2.468], [3.76, 0.104, 2.468],
    [3.76, 0.104, -2.468], [-3.76, 0.104, -2.468]);
  for (const s of [-1, 1]) {
    for (const [x, z] of [[0.95, 0.69], [2.194, 1.769], [3.501, -1.86]]) {
      m.rod([s * x, 0.104, z], [s * x, 0.918, z], 0.025, iron);
      m.box([s * x, 0.213, z], [0.091, 0.228, 0.091], iron);
      lit.box([s * x, 0.95, z], [0.113, 0.18, 0.113], amber);
      m.box([s * x, 1.046, z], [0.173, 0.037, 0.173], iron);
      m.bud([s * x, 1.091, z], [0.064, 0.069, 0.064], gold);
    }
    // Low iron railings with an opening at the central garden walk.
    for (const z of [-2.382, 2.382]) {
      for (const y of [0.169, 0.374]) m.box([s * 2.055, y, z], [3.31, 0.026, 0.025], iron);
      for (let i = 0; i <= 20; i++) {
        const x = s * (0.401 + i * 0.165);
        m.box([x, 0.26, z], [0.024, 0.325, 0.024], iron);
        if (i % 5 === 0) {
          m.box([x, 0.27, z], [0.091, 0.35, 0.091], iron);
          m.bud([x, 0.467, z], [0.052, 0.054, 0.052], gold);
        }
      }
    }
    for (const y of [0.169, 0.374]) m.box([s * 3.7, y, -0.626], [0.026, 0.026, 3.498], iron);
    for (let i = 0; i <= 21; i++) m.box([s * 3.7, 0.256, -2.37 + i * 0.166], [0.026, 0.324, 0.026], iron);

    for (const [cx, cz, size] of [[1.67, 1.424, 0.566], [2.79, 0.444, 0.339], [2.37, -1.921, 0.41]]) {
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        const x = s * (cx + size * Math.cos(a)), z = cz + size * 0.429 * Math.sin(a);
        m.bud([x, 0.204, z], [0.213, 0.157, 0.154], i % 2 ? "#387742" : "#529748");
        lit.bud([x, 0.325, z], [0.051, 0.058, 0.049], i % 3 ? "#dc7584" : "#ffbe63");
      }
    }
  }
  const basin = (r: number, height: number, y: number, color: string, glow = false) =>
    (glow ? lit : m).add(new THREE.CylinderGeometry(r, r * 0.918, height, 24), color,
      new THREE.Matrix4().makeTranslation(0, y, 1.562));
  basin(0.416, 0.143, 0.177, ivory);
  basin(0.366, 0.017, 0.252, "#318f9e", true);
  basin(0.064, 0.255, 0.392, patina);
  basin(0.164, 0.053, 0.509, gold);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const jet = (t: number): Point => [Math.sin(a) * t * 0.297, 0.548 + t * (0.558 - 0.851 * t),
      1.562 + Math.cos(a) * t * 0.297];
    for (let j = 0; j < 5; j++) lit.rod(jet(j / 5), jet((j + 1) / 5), 0.009, "#8ddbe5");
  }
}

function buildGardens() {
  const block = new Conservatory();
  garden(block);
  dome(block);
  wing(block, -1);
  wing(block, 1);
  return { model: block.build(), glazing: block.panes.build() };
}

const { model, glazing } = buildGardens();

export default function AllanGardens() {
  return (
    <group position={GARDENS_POSITION}>
      <BlockModel model={model} texturePath="/allan-gardens.svg" />
      <mesh geometry={glazing} raycast={() => undefined}>
        <meshBasicMaterial vertexColors transparent opacity={0.235} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
