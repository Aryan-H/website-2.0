"use client";

import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";
import { amber, canopy, cream, festoon, iron, wood } from "./MarketStreet";

export const MARKET_COURT_POSITION: Point = [28, 0, -8.75];
const brick = "#ae5137";
const stone = "#d8ab76";
const copper = "#367669";

function hall(block: Block) {
  const { masonry: m, signs, lit } = block;
  const x = -1.4;
  m.box([x, 0.89, -0.9], [2.96, 1.58, 2.17], brick);
  for (const y of [0.23, 1.58]) m.box([x, y, -0.9], [3.045, 0.12, 2.246], stone);
  for (const s of [-1, 1]) {
    m.box([x + s * 0.78, 1.914, -0.9], [1.73, 0.087, 2.416], copper, [0, 0, -s * 0.376]);
    for (let i = -4; i <= 4; i++) {
      m.box([x + s * 0.78, 1.963, -0.9 + i * 0.277], [1.73, 0.029, 0.031], "#68a091", [0, 0, -s * 0.376]);
    }
    for (const z of [0.19, -1.99]) {
      m.quad(brick, [x - s * 1.47, 1.59, z], [x + s * 1.47, 1.59, z], [x + s * 0.07, 2.22, z], [x - s * 0.07, 2.22, z]);
    }
    for (let i = 0; i < 5; i++) {
      const z = -1.764 + i * 0.43;
      lit.box([x + s * 1.487, 0.93, z], [0.026, 0.91, 0.302], i % 2 ? "#bc7850" : amber);
      m.box([x + s * 1.506, 1.097, z], [0.031, 0.033, 0.337], iron);
      m.box([x + s * 1.501, 0.909, z - 0.205], [0.095, 1.252, 0.059], stone);
      if (s > 0) lit.box([x + (i - 2) * 0.549, 0.92, -1.995], [0.398, 0.989, 0.026], "#ab754f");
    }
  }
  m.box([x, 2.231, -0.9], [0.398, 0.258, 1.935], iron);
  for (let j = -3; j <= 3; j++) lit.box([x, 2.263, -0.9 + j * 0.26], [0.412, 0.142, 0.219], "#dda061");
  m.box([x, 2.39, -0.9], [0.554, 0.081, 2.063], copper);
  signs.upright([0, 352, 512, 512], [x, 1.91, 0.206], 0.443, 0.443);
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 0.562;
    const base = i ? 0.367 : 0.116;
    m.box([u, (base + 0.983) / 2, 0.218], [0.445, 0.983 - base, 0.086], iron);
    for (const s of [-1, 1]) lit.box([u + s * 0.1, (base + 0.974) / 2, 0.265], [0.168, 0.913 - base, 0.016], i ? "#e3a465" : "#845239");
    m.box([u, 0.82, 0.282], [0.442, 0.034, 0.036], iron);
    for (let j = -3; j <= 3; j++) {
      const a = j * Math.PI / 7;
      m.box([u + 0.221 * Math.sin(a), 0.98 + 0.221 * Math.cos(a), 0.265], [0.104, 0.079, 0.073], stone, [0, 0, -a]);
    }
  }
  m.box([x, 1.408, 0.243], [2.837, 0.375, 0.148], iron);
  signs.upright([0, 0, 1024, 160], [x, 1.408, 0.324], 2.769, 0.366);
}

function flatiron({ masonry: m, lit, signs }: Block) {
  // The rounded prow points into the square, with a narrow rear service lane.
  const corners = [[1.51, 0.968], [1.957, 0.968], [2.968, -1.895], [0.55, -1.895]];
  const roof = corners.map(([x, z]): Point => [x, 3.235, z]);
  m.quad(slate, roof[0], roof[1], roof[2], roof[3]);
  corners.forEach(([x, z], index) => {
    const [ex, ez] = corners[(index + 1) % corners.length];
    const length = Math.hypot(ex - x, ez - z);
    const yaw = Math.atan2(z - ez, ex - x);
    const at = (u: number, y: number, d = 0): Point =>
      [x + u * Math.cos(yaw) + d * Math.sin(yaw), y, z - u * Math.sin(yaw) + d * Math.cos(yaw)];
    const box = (u: number, y: number, d: number, w: number, h: number, depth: number, color: string) =>
      m.box(at(u, y, d), [w, h, depth], color, [0, yaw, 0]);
    box(length / 2, 1.665, -0.054, length, 3.13, 0.108, "#99402f");
    for (const y of [0.195, 0.962, 2.584, 3.173]) box(length / 2, y, 0, length + 0.062, 0.077, 0.128, stone);

    if (!index) return;
    const count = index === 2 ? 5 : 6;
    const pitch = length / count;
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * pitch;
      box(u - pitch / 2, 1.8, 0.018, 0.057, 2.532, 0.086, brick);
      for (let j = 0; j < 5; j++) {
        const door = index === 3 && i === 4 && !j;
        const y = j ? 0.714 + j * 0.541 : 0.556;
        const h = door ? 0.383 : j ? 0.171 : 0.256;
        const color = door ? "#774026" : ["#f9c579", "#34546a", "#243950", "#c78d64", "#325568"][(i * 3 + j * 7 + index) % 5];
        lit.quad(color, at(u - 0.144, y - h, 0.008), at(u + 0.144, y - h, 0.008),
          at(u + 0.144, y + h, 0.008), at(u - 0.144, y + h, 0.008));
        box(u, y + 0.044, 0.02, 0.29, 0.024, 0.019, iron);
        if (j) box(u, y - 0.191, 0.037, 0.348, 0.037, 0.098, stone);
      }
    }
    if (index === 3) {
      box(length - 0.76, 0.96, 0.189, 1.316, 0.229, 0.452, copper);
      signs.upright([0, 160, 1024, 192], at(length - 0.76, 0.96, 0.422), 1.204, 0.208, yaw);
    }
  });
  const drum = (y: number, top: number, base: number, h: number, color: string) =>
    m.add(new THREE.CylinderGeometry(top, base, h, 16), color, new THREE.Matrix4().makeTranslation(1.735, y, 0.906));
  drum(1.678, 0.344, 0.344, 3.14, brick);
  for (let i = 0; i < 5; i++) {
    const y = 0.612 + i * 0.557;
    drum(y - 0.24, 0.381, 0.381, 0.064, stone);
    for (let j = -2; j <= 2; j++) {
      const angle = j * Math.PI / 4;
      lit.box([1.735 + Math.sin(angle) * 0.346, y, 0.906 + Math.cos(angle) * 0.346], [0.169, 0.329, 0.018], (i + j) % 3 ? "#396077" : amber, [0, angle, 0]);
    }
  }
  drum(3.205, 0.439, 0.387, 0.14, stone);
  drum(3.61, 0.078, 0.467, 0.721, copper);
  drum(4.061, 0.011, 0.059, 0.252, stone);
  for (const x of [1.214, 2.269]) {
    m.box([x, 3.437, -1.427], [0.274, 0.472, 0.313], brick);
    m.box([x, 3.692, -1.427], [0.338, 0.063, 0.38], stone);
  }
}

const slate = "#394351";

function courtyard(block: Block) {
  const { masonry: m } = block;
  m.box([0, 0.052, 0], [6.312, 0.104, 4.641], "#9e7860");
  for (let i = 0; i < 13; i++) m.box([0, 0.106, 0.296 + i * 0.159], [6.28, 0.004, 0.011], "#705249");
  for (const s of [-1, 1]) {
    const x = -1.4 + s * 0.929;
    canopy(block, x, 0.287, 0.811, s < 0 ? "#a72d30" : copper, 0.973);
    m.box([x, 0.308, 0.58], [0.772, 0.408, 0.346], wood);
    for (let j = -2; j <= 2; j++) {
      for (const dz of [-0.075, 0.075]) m.bud([x + j * 0.143, 0.533, 0.58 + dz], [0.074, 0.074, 0.074], j % 2 ? "#ffac46" : s < 0 ? "#bd4030" : "#83aa43");
    }
    const tx = s * 2.733;
    m.box([tx, 0.192, 1.734], [0.604, 0.177, 0.613], stone);
    m.rod([tx, 0.235, 1.734], [tx, 1.192, 1.734], 0.049, wood);
    m.bud([tx, 1.228, 1.734], [0.395, 0.495, 0.395], s < 0 ? "#718b4c" : "#c56136");
    m.bud([tx + 0.111, 1.526, 1.672], [0.288, 0.331, 0.294], s < 0 ? "#9da94e" : "#e69040");
    m.box([s * 1.874, 0.295, 1.862], [0.749, 0.06, 0.167], wood);
    for (const dx of [-0.252, 0.252]) m.box([s * 1.874 + dx, 0.19, 1.862], [0.055, 0.179, 0.138], iron);
  }
  const tier = (y: number, r: number, h: number, color: string) =>
    m.add(new THREE.CylinderGeometry(r, r, h, 16), color, new THREE.Matrix4().makeTranslation(0.163, y, 1.463));
  tier(0.197, 0.533, 0.183, cream);
  tier(0.294, 0.456, 0.028, "#4396a8");
  tier(0.493, 0.076, 0.386, stone);
  tier(0.682, 0.237, 0.063, cream);
  tier(0.72, 0.204, 0.018, "#4ba8be");
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 3;
    m.rod([0.163 + Math.sin(a) * 0.212, 0.708, 1.463 + Math.cos(a) * 0.212],
      [0.163 + Math.sin(a) * 0.299, 0.307, 1.463 + Math.cos(a) * 0.299], 0.012, "#84cadd");
  }
  m.rod([-2.465, 0.11, 1.318], [-2.465, 1.396, 1.318], 0.021, iron);
  festoon(block, [-2.465, 1.384, 1.318], [1.462, 1.425, 0.721], 16);
  festoon(block, [0.116, 1.607, -0.801], [1.45, 1.571, 0.721], 8);
  for (const [i, [x, z]] of [[-2.18, 1.018], [-1.32, 1.352], [0.793, 0.278], [0.895, 1.58]].entries()) {
    for (const dx of [-0.039, 0.039]) m.box([x + dx, 0.209, z], [0.052, 0.212, 0.064], iron);
    m.box([x, 0.407, z], [0.162, 0.219, 0.114], [copper, "#b54337", "#43659a", "#d89b4a"][i]);
    m.bud([x, 0.589, z], [0.084, 0.096, 0.081], i % 2 ? "#9e613e" : "#e4ae81");
  }
}

function buildCourt() {
  const block = new Block();
  hall(block);
  flatiron(block);
  courtyard(block);
  return block.build();
}

const model = buildCourt();
export default function MarketCourt() {
  return <BlockModel model={model} texturePath="/market-court.svg" />;
}
