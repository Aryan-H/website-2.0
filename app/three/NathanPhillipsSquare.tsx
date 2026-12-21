"use client";

import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";

const concrete = "#c6c7bc";
const slate = "#4f6069";
const steel = "#526677";
const brass = "#bb9458";
const warm = "#ffcc88";

function cityHall({ masonry: m, lit, signs }: Block) {
  m.box([0, 0.217, -1.24], [4.56, 0.246, 2.07], "#969997");
  m.box([0, 0.356, -1.24], [4.69, 0.07, 2.13], concrete);
  for (let i = 0; i < 4; i++) {
    m.box([0, 0.13 + i * 0.067, 0.2 - i * 0.11], [2.02, 0.076, 0.125], "#b2b2aa");
  }

  // Ribbed concrete backs and concave glazed offices face the council chamber.
  for (const side of [-1, 1]) {
    const floors = side < 0 ? 10 : 14;
    const roof = 0.39 + floors * 0.215;
    const point = (t: number, r: number, y: number): Point => {
      const a = -1.06 + t * 1.98;
      return [side * (0.23 + r * Math.cos(a)), y, -1.29 + r * 0.64 * Math.sin(a)];
    };
    const segments = 22;
    for (let j = 0; j < segments; j++) {
      const a = j / segments;
      const b = (j + 1) / segments;
      const wall = (radius: number, bottom: number, top: number, color: string, inside = false) => {
        const [u, v] = (side === 1) === inside ? [a, b] : [b, a];
        m.quad(color, point(u, radius, bottom), point(v, radius, bottom),
          point(v, radius, top), point(u, radius, top));
      };
      wall(1.85, 0.39, roof, j % 2 ? "#b5b9b5" : "#a4aaab");
      wall(1.34, 0.39, roof, "#1c3140", true);
      m.rod(point(a, 1.857, 0.39), point(a, 1.857, roof), 0.023, concrete);
      const [u, v] = side > 0 ? [a, b] : [b, a];
      m.quad(concrete, point(u, 1.34, roof), point(v, 1.34, roof),
        point(v, 1.85, roof), point(u, 1.85, roof));
      wall(1.87, roof - 0.08, roof, concrete);
      for (let i = 0; i < floors; i++) {
        const y = 0.417 + i * 0.215;
        const n = (i * 31 + j * 17 + i * j * 3 + side) % 53;
        const tint = n % 7 < 2 ? (n % 2 ? "#e6b876" : "#ae805a") : (n % 3 ? "#235175" : "#396b8a");
        const right = u * 0.108 + v * 0.892;
        lit.quad(tint, point(u, 1.326, y), point(right, 1.326, y),
          point(right, 1.326, y + 0.14), point(u, 1.326, y + 0.14));
      }
    }
    for (const t of [0, 1]) {
      const [a, b] = (t === 1) === (side === 1) ? [1.34, 1.85] : [1.85, 1.34];
      m.quad(concrete, point(t, a, 0.39), point(t, b, 0.39), point(t, b, roof), point(t, a, roof));
      lit.rod(point(t, 1.35, 0.41), point(t, 1.35, roof), 0.017, "#abd5eb");
    }
  }
  const pivot = new THREE.Matrix4().makeTranslation(0, 0, -1.06);
  const dish = new THREE.LatheGeometry([
    [0.36, 0.38], [0.29, 0.71], [0.83, 0.925], [0.87, 1.014], [0.66, 1.146],
    [0.41, 1.225], [0.19, 1.255], [0, 1.26],
  ].map(([r, y]) => new THREE.Vector2(r, y)), 36);
  m.add(dish, "#d7d9d4", pivot);
  lit.add(new THREE.CylinderGeometry(0.875, 0.865, 0.033, 36, 1, true),
    "#ffd999", new THREE.Matrix4().makeTranslation(0, 0.985, -1.06));
  m.box([0, 0.524, -0.492], [1.56, 0.27, 0.54], slate);
  for (let j = -4; j <= 4; j++) lit.box([j * 0.158, 0.507, -0.218], [0.139, 0.189, 0.018], "#ae865b");
  signs.upright([512, 896, 512, 128], [0, 0.669, -0.198], 1.19, 0.193);
}

function letter(char: string) {
  const shape = new THREE.Shape();
  const polygon = (points: number[][]) => {
    points.forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
    shape.closePath();
  };
  if (char === "O") {
    shape.absellipse(0, 0.5, 0.465, 0.5, 0, 2 * Math.PI, false, 0);
    const hole = new THREE.Path();
    hole.absellipse(0, 0.5, 0.235, 0.294, 0, 2 * Math.PI, true, 0);
    shape.holes.push(hole);
  } else if (char === "R") {
    polygon([[-0.38, 0], [-0.38, 1], [0.13, 1], [0.33, 0.91], [0.402, 0.71], [0.36, 0.5],
      [0.206, 0.37], [0.45, 0], [0.163, 0], [-0.052, 0.344], [-0.134, 0.344], [-0.134, 0]]);
    shape.holes.push(new THREE.Path([[-0.134, 0.55], [0.102, 0.55], [0.166, 0.658],
      [0.102, 0.79], [-0.134, 0.79]].map(([x, y]) => new THREE.Vector2(x, y))));
  } else if (char === "N") {
    polygon([[-0.41, 0], [-0.41, 1], [-0.19, 1], [0.17, 0.44], [0.17, 1], [0.41, 1],
      [0.41, 0], [0.19, 0], [-0.17, 0.56], [-0.17, 0]]);
  } else if (char === "T") {
    polygon([[-0.41, 1], [0.41, 1], [0.41, 0.78], [0.123, 0.78], [0.123, 0],
      [-0.123, 0], [-0.123, 0.78], [-0.41, 0.78]]);
  } else {
    polygon([[0, 1], [0.094, 0.82], [0.19, 0.87], [0.135, 0.56], [0.287, 0.702], [0.31, 0.615],
      [0.469, 0.65], [0.413, 0.491], [0.485, 0.448], [0.19, 0.22], [0.22, 0.144], [0.029, 0.18],
      [0.035, 0], [-0.035, 0], [-0.029, 0.18], [-0.22, 0.144], [-0.19, 0.22], [-0.485, 0.448],
      [-0.413, 0.491], [-0.469, 0.65], [-0.31, 0.615], [-0.287, 0.702], [-0.135, 0.56], [-0.19, 0.87], [-0.094, 0.82]]);
  }
  return shape;
}

function reflectingPool({ masonry: m, lit }: Block) {
  m.box([0, 0.128, 1.47], [4.42, 0.08, 1.77], concrete);
  m.box([0, 0.167, 1.47], [4.24, 0.03, 1.63], "#13394e");
  m.box([0, 0.219, 0.912], [3.66, 0.111, 0.265], slate);
  const palette = ["#ff5667", "#ff9d49", "#ffdd66", "#52d8a1", "#5ac9ff", "#7c96ff", "#dd82ff", "#ff4254"];
  [..."TORONTO*"].forEach((char, i) => {
    const x = (i - 3.5) * 0.44;
    const shape = letter(char);
    const matrix = new THREE.Matrix4().makeScale(0.442, 0.48, 1).setPosition(x, 0.272, 0.842);
    m.add(new THREE.ExtrudeGeometry(shape, { depth: 0.136, bevelEnabled: false, curveSegments: 8 }), "#8f9aa5", matrix);
    lit.add(new THREE.ShapeGeometry(shape, 8), palette[i], matrix.setPosition(x, 0.272, 0.983));
    // Fragment the coloured reflections into ripples. No second camera pass.
    for (let j = 0; j < 16; j++) {
      const fade = (1 - j / 16) ** 2 * 0.46;
      const tint = new THREE.Color("#0b2a40").lerp(new THREE.Color(palette[i]), fade);
      const dx = 0.052 * Math.sin(i + j * 7);
      const w = 0.106 + 0.071 * Math.cos(i + j * 4);
      const z = 1.06 + j * 0.072;
      lit.quad("#" + tint.getHexString(), [x + dx - w, 0.187, z], [x + dx - w, 0.187, z + 0.049],
        [x + dx + w, 0.187, z + 0.049], [x + dx + w, 0.187, z]);
    }
  });
  for (const z of [0.135, 0.442, 0.749]) {
    const p = (i: number, rise: number, dz: number): Point => {
      const x = i / 12 - 1;
      return [x * 2.13, 0.106 + (1.13 + rise) * (1 - x * x) + rise * 0.4, z + dz];
    };
    for (let j = 0; j < 24; j++) {
      for (const side of [-1, 1]) {
        const a = side > 0 ? j : j + 1;
        const b = side > 0 ? j + 1 : j;
        m.quad(concrete, p(a, 0, side * 0.04), p(b, 0, side * 0.04), p(b, 0.086, side * 0.04), p(a, 0.086, side * 0.04));
      }
      m.quad("#eff1eb", p(j, 0.086, 0.04), p(j + 1, 0.086, 0.04), p(j + 1, 0.086, -0.04), p(j, 0.086, -0.04));
      m.quad("#8097a5", p(j, 0, -0.04), p(j + 1, 0, -0.04), p(j + 1, 0, 0.04), p(j, 0, 0.04));
    }
  }
}

function buildSquare() {
  const square = new Block();
  const { masonry: m, lit, signs } = square;
  m.box([0, 0.05, 0], [6.44, 0.1, 4.98], "#929a9a");
  for (let i = -7; i <= 7; i++) {
    m.box([i * 0.42, 0.102, 0], [0.011, 0.005, 4.91], slate);
    if (Math.abs(i) < 6) m.box([0, 0.104, i * 0.43], [6.4, 0.005, 0.012], slate);
  }
  cityHall(square);
  reflectingPool(square);
  for (const side of [-1, 1]) {
    const x = side * 2.846;
    m.box([x, 0.66, 0], [0.524, 0.096, 4.52], "#999a92");
    for (let j = -2; j <= 2; j++) {
      m.box([x, 0.38, j], [0.15, 0.57, 0.234], concrete);
      for (const dx of [-0.22, 0.22]) m.box([x + dx, 0.792, j], [0.021, 0.197, 0.025], steel);
      lit.box([x, 0.61, j], [0.25, 0.019, 0.102], warm);
    }
    // Leave the inner rail open where the steps meet the City Hall podium.
    m.box([x + side * 0.22, 0.9, 0], [0.029, 0.031, 4.49], steel);
    m.box([x - side * 0.22, 0.9, 0.26], [0.029, 0.031, 3.97], steel);
    for (let i = 0; i < 3; i++) {
      m.box([side * (2.545 - i * 0.08), 0.36 - i * 0.04, -1.99], [0.081, 0.54 - i * 0.08, 0.511], concrete);
    }
    for (const z of [-1.85, -0.84, 0.18]) {
      m.rod([x, 0.71, z], [x, 1.722, z], 0.018, concrete);
      for (const yaw of [0, Math.PI]) {
        signs.upright([z === -0.84 ? 768 : 512, 768, 256, 128], [x + 0.184, 1.575, z], 0.36, 0.18, yaw);
      }
    }
    for (const z of [-0.06, 0.47]) {
      m.box([side * 1.684, 0.2, z], [0.79, 0.175, 0.24], "#73513f");
      for (const dz of [-0.085, 0, 0.085]) m.box([side * 1.684, 0.309, z + dz], [0.82, 0.043, 0.068], brass);
    }
    for (const z of [-0.23, 0.43, 1.09, 1.75]) {
      m.box([side * 2.411, 0.24, z], [0.29, 0.27, 0.32], slate);
      m.bud([side * 2.411, 0.489, z], [0.202, 0.256, 0.21], "#3e7959");
      lit.box([side * 2.411, 0.29, z + 0.166], [0.225, 0.033, 0.015], warm);
    }
  }
  return square.build();
}

const model = buildSquare();

export default function NathanPhillipsSquare() {
  return <BlockModel model={model} />;
}
