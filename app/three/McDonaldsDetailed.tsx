"use client";

import { Block, BlockModel, type Point } from "./BlockGeometry";

const red = "#ad1821";
const charcoal = "#282d31";
const trim = "#657078";
const gold = "#ffbc22";
const arches: [number, number, number, number] = [0, 256, 512, 512];
const side = Math.PI / 2;

function restaurant({ masonry: m, lit, signs }: Block) {
  m.box([0, 0.8, -0.2], [4.5, 1.44, 3], "#794238");
  m.box([0, 1.48, -0.2], [4.67, 0.48, 3.17], charcoal);
  m.box([0, 1.735, -0.2], [4.74, 0.055, 3.24], trim);
  m.box([0, 1.77, -0.2], [4.57, 0.03, 3.07], "#353d41");

  // Wrap the glazing and timber slats around the dining room corner.
  for (const right of [false, true]) {
    const at = (u: number, y: number, d: number): Point =>
      right ? [2.25 + d, y, -0.2 - u] : [u, y, 1.3 + d];
    const box = (u: number, y: number, d: number, w: number, h: number, depth: number, color: string) =>
      m.box(at(u, y, d), right ? [depth, h, w] : [w, h, depth], color);
    const bays = right ? 4 : 6;
    const start = right ? -1.33 : -1.26;
    const width = bays * 0.55;
    const center = start + width / 2;
    box(center, 0.68, 0.045, width + 0.1, 1.14, 0.1, charcoal);
    for (let i = 0; i < bays; i++) {
      const u = start + (i + 0.5) * 0.55;
      const door = !right && (i === 2 || i === 3);
      const pane: Point = right ? [0.013, 0.94, 0.51] : [0.51, 0.94, 0.013];
      lit.box(at(u, 0.7, 0.1), pane, door ? "#25455a" : i % 3 ? "#b8804b" : "#456271");
      box(u, 0.98, 0.116, 0.53, 0.031, 0.033, charcoal);
      if (door) {
        box(u + (i === 2 ? 0.205 : -0.205), 0.58, 0.155, 0.026, 0.263, 0.054, "#d1d7d4");
        box(u, 0.219, 0.12, 0.51, 0.084, 0.026, trim);
      } else {
        box(u, 0.422, 0.121, 0.54, 0.044, 0.053, charcoal);
        box(u, 0.282, 0.127, 0.436, 0.231, 0.044, "#852728");
        if (i === 1 || i === bays - 1) {
          signs.upright([i === 1 ? 512 : 768, 512, 256, 384], at(u, 0.713, 0.13), 0.309, 0.46, right ? side : 0);
        }
      }
    }
    for (let i = 0; i <= bays; i++) box(start + i * 0.55, 0.686, 0.12, 0.034, 1.132, 0.056, charcoal);
    for (let i = 0; i < 6; i++) {
      box((right ? 0.944 : -1.566) + i * 0.052, 0.69, 0.084, 0.04, 1.12, 0.109, i % 2 ? "#bf8152" : "#aa673e");
    }
    box(center, 1.226, 0.229, width + 0.25, 0.089, 0.487, charcoal);
    lit.box(at(center, 1.198, 0.475), right ? [0.016, 0.024, width] : [width, 0.024, 0.016], "#ffcd85");
  }
  signs.upright([0, 0, 1024, 256], [0.344, 1.496, 1.395], 1.714, 0.423);
  signs.upright([512, 256, 512, 128], [2.342, 1.489, -0.04], 1.498, 0.381, side);

  // Tall red corner blade and the shallow golden sweep above the parapet.
  m.box([-1.928, 1.169, 0.53], [0.756, 2.17, 1.98], red);
  m.box([-1.928, 2.258, 0.53], [0.794, 0.057, 2.03], "#862027");
  signs.upright(arches, [-1.928, 1.786, 1.527], 0.747, 0.826);
  signs.upright(arches, [-2.315, 1.636, 0.53], 1.023, 1.06, -side);
  for (let i = 0; i < 8; i++) m.box([-2.24 + i * 0.089, 0.634, 1.531], [0.036, 1.023, 0.038], "#83212a");
  for (let i = 0; i < 20; i++) {
    const u = (i + 0.5) / 20;
    lit.box([-1.573 + 4.05 * u, 1.813 + 0.202 * Math.sin(Math.PI * u), 1.354],
      [0.208, 0.105, 0.227], gold, [0, 0, 0.156 * Math.cos(Math.PI * u)]);
  }
  for (const x of [-1.22, 0.43, 2.05]) {
    const height = 0.053 + 0.202 * Math.sin(Math.PI * (x + 1.573) / 4.05);
    m.box([x, 1.76 + height / 2, 1.325], [0.046, height, 0.043], trim);
  }
  for (const x of [-0.92, 0.193]) {
    m.box([x, 1.91, -0.998], [0.82, 0.255, 0.561], trim);
    for (let i = 0; i < 7; i++) m.box([x - 0.298 + i * 0.099, 2.043, -0.998], [0.063, 0.02, 0.422], charcoal);
  }
}

function buildMcDonalds() {
  const block = new Block();
  const { masonry: m, signs, lit } = block;
  m.box([0, 0.04, 0], [6.2, 0.08, 4.82], "#333b41");
  m.box([0, 0.105, 1.848], [4.695, 0.075, 1.096], "#8c8981");
  restaurant(block);
  for (const x of [-1.09, 1.683]) {
    m.box([x, 0.255, 2.157], [0.966, 0.238, 0.321], charcoal);
    for (let i = -2; i <= 2; i++) m.bud([x + i * 0.18, 0.435, 2.157], [0.167, 0.167, 0.161], i % 2 ? "#346544" : "#558058");
  }
  for (const x of [-0.338, 1.067]) {
    m.rod([x, 0.14, 2.217], [x, 0.493, 2.217], 0.037, charcoal);
    lit.box([x, 0.478, 2.217], [0.074, 0.048, 0.074], "#ffce86");
  }

  // Double-sided roadside sign angled towards the intersection.
  const yaw = 0.584;
  m.box([2.565, 0.184, 1.962], [0.354, 0.224, 0.366], trim);
  m.rod([2.565, 0.27, 1.962], [2.565, 1.284, 1.962], 0.072, charcoal);
  m.box([2.565, 1.664, 1.962], [0.808, 0.806, 0.143], red, [0, yaw, 0]);
  m.box([2.565, 1.129, 1.962], [0.826, 0.23, 0.143], charcoal, [0, yaw, 0]);
  for (const angle of [yaw, yaw + Math.PI]) {
    const x = 2.565 + Math.sin(angle) * 0.075;
    const z = 1.962 + Math.cos(angle) * 0.075;
    signs.upright(arches, [x, 1.664, z], 0.799, 0.801, angle);
    signs.upright([512, 384, 512, 128], [x, 1.129, z], 0.814, 0.21, angle);
  }

  // Drive-through menu, order speaker and rear collection hatch.
  for (const x of [-3.011, 3.011]) m.box([x, 0.086, -0.25], [0.039, 0.01, 3.498], "#deb248");
  m.box([-2.483, 0.636, -0.807], [0.172, 1.1, 0.946], charcoal);
  signs.upright([0, 768, 512, 256], [-2.577, 0.9, -0.807], 0.885, 0.439, -side);
  for (let i = 0; i < 4; i++) m.box([-2.576, 0.438 + i * 0.046, -0.807], [0.026, 0.019, 0.2], trim);
  m.box([0.918, 0.786, -1.723], [1.341, 0.808, 0.104], charcoal);
  for (const x of [0.615, 1.219]) lit.box([x, 0.797, -1.782], [0.565, 0.662, 0.016], "#99653e");
  m.box([0.918, 0.404, -1.812], [1.394, 0.079, 0.266], trim);
  signs.upright([512, 896, 512, 128], [0.918, 1.488, -1.795], 1.402, 0.348, Math.PI);
  return block.build();
}

const model = buildMcDonalds();

export default function McDonaldsDetailed() {
  return <BlockModel model={model} texturePath="/mcdonalds-sign.svg" />;
}
