"use client";

import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";
import { amber, canopy, flowerBox, iron, wood } from "./MarketStreet";

export const EAST_APARTMENTS_POSITION: Point = [28, 0, -15.25];
const stone = "#c7c5b8";
const teal = "#27536a";
const brick = "#954f39";
const steel = "#758996";
const blue = "#14579b";

// Local coordinates let the ground-floor shops continue around the corners.
function facade(block: Block, x: number, z: number, wall: number) {
  const yaw = wall * Math.PI / 2;
  const at = (u: number, y: number, d: number): Point =>
    [x + u * Math.cos(yaw) + d * Math.sin(yaw), y, z - u * Math.sin(yaw) + d * Math.cos(yaw)];
  const box = (u: number, y: number, d: number, w: number, h: number, depth: number, color: string) =>
    block.masonry.box(at(u, y, d), [w, h, depth], color, [0, yaw, 0]);
  const pane = (u: number, y: number, d: number, w: number, h: number, color: string) =>
    block.lit.quad(color, at(u - w / 2, y - h / 2, d), at(u + w / 2, y - h / 2, d),
      at(u + w / 2, y + h / 2, d), at(u - w / 2, y + h / 2, d));
  return { at, box, pane, yaw };
}

function podium(block: Block, x: number, front: number, modern: boolean) {
  const { masonry: m, signs } = block;
  const depth = front + 2.165;
  const z = front - depth / 2;
  const width = 2.704;
  m.box([x, 0.664, z], [width, 1.123, depth], iron);
  m.box([x, 1.234, z], [width + 0.139, 0.119, depth + 0.147], stone);
  m.box([x, 0.163, z], [width + 0.074, 0.093, depth + 0.072], steel);

  for (let wall = 0; wall < 4; wall++) {
    const { at, box, pane, yaw } = facade(block, x, z, wall);
    const d = (wall % 2 ? width : depth) / 2;
    const span = wall % 2 ? depth : width;
    const pitch = span / 8;
    for (let i = 0; i < 8; i++) {
      const u = (i - 3.5) * pitch;
      const door = i === 2 || i === 5;
      const ikea = modern && (wall === 1 || (wall === 0 && i > 3));
      pane(u, 0.526, d + 0.009, pitch - 0.042, 0.654, door ? "#274254" : ikea ? "#d1ae77" : "#bf7848");
      if (door) {
        box(u + 0.087, 0.484, d + 0.027, 0.018, 0.142, 0.031, stone);
      } else {
        box(u, 0.347, d + 0.022, pitch, 0.029, 0.023, iron);
      }
    }
    for (const s of [-1, 1]) {
      box(s * (span / 2 - 0.036), 0.648, d + 0.023, 0.087, 1.063, 0.094, modern ? steel : brick);
      if (modern && wall !== 2) {
        const tile = wall === 1 || (wall === 0 && s === 1) ? 0 : 512;
        signs.upright([tile, 816, 512, 208], at(s * pitch * 3, 0.57, d + 0.037), 1.81 * pitch, 0.346, yaw);
      }
    }
    if (wall === 0) {
      for (let i = 0; i < 2; i++) {
        const u = (i - 0.5) * width / 2;
        const store = (modern ? 0 : 2) + i;
        box(u, 1.018, d + 0.048, 1.333, 0.317, 0.132, store === 1 ? blue : iron);
        signs.upright([0, 204 * store, 1024, 204], at(u, 1.022, d + 0.119), 1.307, 0.269, yaw);
        if (store === 2) canopy(block, x + u, front, 1.281, "#9e392b");
        else box(u, 0.866, d + 0.161, 1.311, 0.043, 0.321, store === 1 ? blue : iron);
      }
    } else {
      const store = modern ? (wall === 3 ? 0 : 1) : 3;
      box(0, 1.012, d + 0.019, span, 0.317, 0.076, store === 1 ? blue : iron);
      signs.upright([0, store * 204, 1024, 204], at(0, 1.012, d + 0.062), 1.493, 0.296, yaw);
    }
  }
}

function tower(block: Block, x: number, z: number, floors: number, modern: boolean) {
  const { masonry: m } = block;
  const base = 1.295;
  const step = 0.469;
  const top = base + floors * step;
  const width = modern ? 2.07 : 2.176;
  m.box([x, (top + base) / 2, z], [width, top - base, width], modern ? iron : brick);
  for (let wall = 0; wall < 4; wall++) {
    const { pane, box, at } = facade(block, x, z, wall);
    const face = width / 2;
    const bays = modern ? 6 : 4;
    const pitch = width / bays;
    for (let j = 0; j <= bays; j++) {
      box(j * pitch - face, (base + top) / 2, face + 0.013, modern ? 0.026 : 0.085,
        top - base, 0.054, modern ? steel : "#c07651");
    }
    for (let i = 0; i < floors; i++) {
      const y = base + i * step;
      for (let j = 0; j < bays; j++) {
        const u = (j + 0.5) * pitch - face;
        const seed = (i * 17 + j * 37 + wall * 23 + i * j * 7) % 53;
        const tint = seed % 7 < 2 ? (seed % 2 ? "#d29a63" : "#fcc983")
          : modern ? ["#1b394e", "#214967", "#2b5773"][seed % 3] : "#243945";
        pane(u, y + 0.233, face + 0.011, pitch - (modern ? 0.024 : 0.173), modern ? 0.381 : 0.309, tint);
        if (!modern) {
          pane(u, y + 0.233, face + 0.016, 0.023, 0.318, iron);
          box(u, y + 0.068, face + 0.026, 0.404, 0.034, 0.079, stone);
        }
      }
      if (modern) {
        const shift = i % 4 < 2 ? 0.354 : -0.354;
        if ((i + 2 * wall) % 3 === 1) {
          const u = shift + (i % 2 ? 0.471 : -0.471);
          box(u, y + 0.132, face + 0.133, 0.201, 0.159, 0.138, "#ad6745");
          m.bud(at(u, y + 0.258, face + 0.136), [0.104, 0.135, 0.104], "#4f905c");
        }
        box(shift, y + 0.024, face + 0.124, 1.407, 0.051, 0.293, stone);
        box(shift, y + 0.131, face + 0.247, 1.391, 0.172, 0.027, teal);
        box(shift, y + 0.222, face + 0.247, 1.407, 0.025, 0.039, steel);
        for (const s of [-1, 1]) box(shift + s * 0.688, y + 0.131, face + 0.134, 0.027, 0.18, 0.246, teal);
      } else if (i % 3 === 0) {
        box(0, y, face + 0.031, width + 0.093, 0.062, 0.089, stone);
      }
    }
  }
  m.box([x, top, z], [width + 0.201, 0.116, width + 0.201], stone);
  m.box([x, top + 0.066, z], [width + 0.107, 0.04, width + 0.107], iron);
  if (modern) {
    m.box([x, top + 0.352, z], [1.276, 0.547, 1.136], teal);
    for (let i = -3; i <= 3; i++) m.box([x + i * 0.2, top + 0.35, z + 0.57], [0.05, 0.528, 0.047], steel);
    block.lit.box([x, top + 0.615, z], [1.326, 0.038, 1.198], "#74c1d9");
    m.box([x, top + 0.681, z], [1.427, 0.091, 1.29], iron);
    for (const s of [-1, 1]) m.box([x + s * 0.896, top + 0.18, z], [0.27, 0.223, 0.786], steel);
  } else {
    const deck = top + 0.091;
    m.box([x, deck + 0.187, z - 0.264], [0.347, 0.039, 0.452], wood);
    m.box([x, deck + 0.093, z - 0.264], [0.107, 0.183, 0.142], iron);
    for (const dz of [-0.694, 0.192]) {
      m.box([x, deck + 0.61, z + dz], [1.581, 0.062, 0.056], wood);
      for (let i = -2; i <= 2; i++) {
        block.lit.bud([x + i * 0.295, deck + 0.545, z + dz], [0.039, 0.051, 0.039], amber);
      }
    }
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) m.box([x + s * 0.742, deck + 0.32, z - 0.253 + t * 0.458],
        [0.052, 0.675, 0.052], wood);
      flowerBox(block, x + s * 0.46, deck + 0.067, z + 0.795, 0.89);
      m.box([x + s * 0.483, deck + 0.146, z - 0.261], [0.302, 0.268, 0.652], "#b0aa97");
      m.box([x + s * 1.059, deck + 0.164, z], [0.04, 0.299, 2.18], teal);
      m.box([x, deck + 0.164, z + s * 1.059], [2.18, 0.299, 0.04], teal);
    }
    for (let i = -5; i <= 5; i++) m.box([x + i * 0.154, deck + 0.665, z - 0.253], [0.079, 0.071, 1.125], wood);
  }
}

function plaza(block: Block) {
  const { masonry: m, lit } = block;
  m.box([0, 0.052, 0], [6.45, 0.104, 4.93], "#888a87");
  for (let i = -7; i <= 7; i++) m.box([i * 0.442, 0.106, 0], [0.011, 0.004, 4.92], "#59656a");
  for (let i = -5; i <= 5; i++) m.box([0, 0.107, i * 0.441], [6.421, 0.004, 0.011], "#59656a");

  // Planters on the two ends of the pedestrian passage.
  for (const z of [-1.651, 0.78]) {
    m.box([0, 0.204, z], [0.464, 0.212, 0.61], steel);
    m.rod([0, 0.304, z], [0, 1.067, z], 0.051, wood);
    m.bud([0, 1.227, z], [0.338, 0.517, 0.358], "#396c52");
    m.bud([0.086, 1.514, z], [0.217, 0.34, 0.248], "#59835e");
    lit.box([0, 0.281, z + 0.31], [0.354, 0.022, 0.014], amber);
  }
  for (const x of [-3.03, -0.414, 0.463, 3.027]) {
    m.rod([x, 0.104, 2.215], [x, 0.57, 2.215], 0.042, iron);
    lit.box([x, 0.564, 2.215], [0.086, 0.071, 0.086], amber);
  }
  // Small pavement café with a pair of parasols.
  for (const x of [0.997, 2.13]) {
    const z = 1.837;
    m.rod([x, 0.104, z], [x, 1.044, z], 0.016, iron);
    m.add(new THREE.CylinderGeometry(0.196, 0.196, 0.044, 12), wood,
      new THREE.Matrix4().makeTranslation(x, 0.423, z));
    m.add(new THREE.ConeGeometry(0.391, 0.189, 8), x < 2 ? "#da8056" : "#e3bd86",
      new THREE.Matrix4().makeTranslation(x, 0.954, z));
    for (const s of [-1, 1]) {
      m.box([x + s * 0.321, 0.204, z], [0.158, 0.206, 0.176], iron);
      m.box([x + s * 0.391, 0.371, z], [0.036, 0.194, 0.176], wood);
    }
  }
  flowerBox(block, 1.563, 0.187, 2.277, 1.923);
  flowerBox(block, -2.431, 0.18, 2.155, 0.806);

  // Bicycle and two inverted U racks in front of the shops.
  const wheel = new THREE.TorusGeometry(0.164, 0.017, 4, 16);
  for (const x of [-1.487, -0.932]) {
    m.add(wheel, iron, new THREE.Matrix4().makeTranslation(x, 0.281, 2.194));
    m.rod([x, 0.281, 2.194], [x - 0.072, 0.579, 2.194], 0.019, "#e68836");
    m.box([x - 0.072, 0.58, 2.194], [0.133, 0.038, 0.046], iron);
    m.add(new THREE.TorusGeometry(0.118, 0.017, 4, 10, Math.PI), steel,
      new THREE.Matrix4().makeTranslation(x, 0.413, 2.034));
    for (const s of [-1, 1]) m.rod([x + 0.118 * s, 0.109, 2.034], [x + 0.118 * s, 0.413, 2.034], 0.017, steel);
  }
  const frame: Point[] = [[-1.487, 0.281, 2.194], [-1.224, 0.281, 2.194], [-1.54, 0.501, 2.194],
    [-0.985, 0.501, 2.194], [-1.224, 0.281, 2.194]];
  for (let i = 1; i < frame.length; i++) m.rod(frame[i - 1], frame[i], 0.016, "#e68836");
}

function buildApartments() {
  const block = new Block();
  plaza(block);
  podium(block, -1.776, 0.89, true);
  tower(block, -1.776, -0.626, 11, true);
  podium(block, 1.776, 0.39, false);
  tower(block, 1.776, -0.87, 7, false);
  return block.build();
}

const model = buildApartments();

export default function EastApartments() {
  return <BlockModel model={model} texturePath="/east-shops.svg" />;
}
