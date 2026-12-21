"use client";

import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";
import { amber, canopy, cream, festoon, flowerBox, iron, shop, wood } from "./MarketStreet";

const steel = "#849394";

function storefronts(block: Block) {
  const { masonry: m, signs } = block;
  const colours = ["#a55549", "#376e72", "#ce8c4a", "#96435e", "#4e6b91", "#bc6634"];
  const accents = ["#79334c", "#154849", "#8e4534", "#503547", "#19374a", "#915035"];
  const depths = [-0.56, -0.423, -0.61, -0.49];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 1.543;
    const z = depths[i];
    const h = [1.95, 2.49, 1.97, 1.92][i];
    const { box, sign } = shop(block, x, z, 1.505, 1.64, h, colours[i], accents[i]);
    sign([0, i * 96, 512, 96], 0, 1.033, 0.083, 1.434, 0.262);
    if (i !== 1) canopy(block, x, z, 1.472, accents[i]);
    flowerBox(block, x - 0.34, 1.292, z + 0.16, 0.474);

    if (i === 0 || i === 2) {
      // Painted gables and turned attic windows on the two older houses.
      const profile = new THREE.Shape();
      profile.moveTo(-0.753, 0);
      profile.lineTo(0.753, 0);
      profile.lineTo(0, 0.612);
      profile.closePath();
      m.add(new THREE.ExtrudeGeometry(profile, { depth: 1.64, bevelEnabled: false }),
        colours[i], new THREE.Matrix4().makeTranslation(x, h, z - 1.64));
      for (const s of [-1, 1]) {
        m.box([x + s * 0.384, h + 0.325, z - 0.795], [1.02, 0.082, 1.91], iron, [0, 0, -s * 0.68]);
        m.box([x + s * 0.384, h + 0.325, z + 0.166], [1.025, 0.058, 0.025], cream, [0, 0, -s * 0.68]);
      }
      box(0, h + 0.246, 0.04, 0.28, 0.265, 0.1, cream);
      box(0, h + 0.246, 0.102, 0.19, 0.19, 0.03, "#325065");
      box(-0.463, h + 0.46, -1.24, 0.19, 0.623, 0.23, "#85493e");
    } else {
      for (let j = -4; j <= 4; j++) box(j * 0.163, h - 0.12, 0.085, 0.079, 0.12, 0.121, cream);
      box(0, h + 0.075, 0, 1.56, 0.108, 0.2, accents[i]);
    }
  }
  // Cross street, mural and a roof deck above the coffee shop.
  for (let i = 0; i < 2; i++) {
    const { sign } = shop(block, -1.957, 0.525 + i * 1.197, 1.151, 1.15,
      i ? 1.816 : 1.26, colours[i + 4], accents[i + 4], true);
    sign([0, (i + 4) * 96, 512, 96], 0, 1.035, 0.085, 1.105, 0.211);
  }
  signs.upright([0, 672, 256, 352], [3.079, 0.988, -1.3], 1.581, 1.123, Math.PI / 2);
  signs.upright([256, 672, 256, 352], [-2.534, 0.93, 2.307], 1.11, 0.766);
  for (const x of [1.635, 2.968]) {
    for (const z of [-1.987, -0.63]) m.box([x, 2.167, z], [0.046, 0.462, 0.046], cream);
    m.box([x, 2.385, -1.31], [0.036, 0.04, 1.4], cream);
  }
  for (const z of [-1.987, -0.63]) m.box([2.3, 2.385, z], [1.36, 0.045, 0.045], cream);
  m.box([2.22, 2.038, -1.54], [0.82, 0.2, 0.38], "#cb8853");
  m.box([2.22, 2.189, -1.708], [0.83, 0.196, 0.086], "#e1b682");
  flowerBox(block, 2.3, 2.023, -0.836, 1.047);

  // Fire escape on the record store.
  for (const y of [1.239, 1.894]) {
    m.box([-0.776, y, -0.166], [1.205, 0.047, 0.413], iron);
    m.box([-0.776, y + 0.206, 0.023], [1.205, 0.022, 0.025], iron);
    for (let j = 0; j <= 8; j++) m.box([-1.354 + 0.145 * j, y + 0.108, 0.023], [0.016, 0.216, 0.02], iron);
  }
  for (let i = 0; i < 7; i++) m.box([-1.19 + i * 0.11, 1.303 + i * 0.093, 0.13], [0.123, 0.03, 0.2], iron);
}

function patio({ masonry: m }: Block, x: number, z: number, colour: string) {
  m.rod([x, 0.1, z], [x, 1.028, z], 0.02, iron);
  m.add(new THREE.CylinderGeometry(0.24, 0.24, 0.052, 12), wood, new THREE.Matrix4().makeTranslation(x, 0.42, z));
  for (let i = 0; i < 8; i++) {
    const rim = (a: number): Point => [x + Math.sin(a) * 0.473, 0.86, z + Math.cos(a) * 0.473];
    const tip: Point = [x, 1.045, z];
    m.quad(i % 2 ? cream : colour, rim(i * Math.PI / 4), rim((i + 1) * Math.PI / 4), tip, tip);
  }
  for (const side of [-1, 1]) {
    m.box([x + side * 0.375, 0.285, z], [0.22, 0.06, 0.25], colour);
    m.box([x + side * 0.475, 0.41, z], [0.049, 0.246, 0.25], colour);
    for (const dz of [-0.09, 0.09]) m.box([x + side * 0.375, 0.185, z + dz], [0.128, 0.19, 0.033], iron);
  }
}

function buildMarket() {
  const block = new Block();
  const { masonry: m, lit, signs } = block;
  m.box([0, 0.05, 0], [6.47, 0.1, 4.944], "#787373");
  m.box([0.563, 0.11, 1.226], [4.86, 0.028, 2.01], "#8a6860");
  for (let i = 0; i < 15; i++) m.box([0.563, 0.126, 0.289 + i * 0.134], [4.86, 0.006, 0.013], "#674f4d");
  storefronts(block);
  patio(block, 1.037, 0.83, "#418a8b");
  patio(block, 2.316, 1.408, "#d5623b");

  // Outdoor vintage rack and hanging jackets.
  for (const z of [0.509, 1.441]) m.rod([-1.141, 0.12, z], [-1.141, 0.81, z], 0.018, steel);
  m.rod([-1.141, 0.795, 0.509], [-1.141, 0.795, 1.441], 0.023, steel);
  ["#d77757", "#416685", "#d2ab60", "#458572", "#cb6479", "#dcd0a8"].forEach((color, i) => {
    const z = 0.614 + i * 0.145;
    m.box([-1.141, 0.548, z], [0.254, 0.36, 0.077], color);
    for (const side of [-1, 1]) m.box([-1.141 + side * 0.151, 0.63, z], [0.097, 0.17, 0.073], color, [0, 0, side * 0.36]);
  });

  for (const [x, z] of [[-1.76, 1.91], [2.957, 1.912], [2.878, 0.03]]) {
    m.rod([x, 0.107, z], [x, 1.702, z], 0.025, iron);
    lit.bud([x, 1.714, z], [0.059, 0.056, 0.059], amber);
  }
  festoon(block, [-1.76, 1.68, 1.91], [2.957, 1.68, 1.912], 15);
  festoon(block, [-1.76, 1.68, 1.91], [2.878, 1.68, 0.03], 13);
  festoon(block, [-1.89, 1.68, 0.014], [2.878, 1.68, 0.03], 14);
  flowerBox(block, 1.371, 0.192, 2.115, 1.17);
  for (const x of [-1.65, -0.151]) m.box([x, 0.46, 2.143], [0.055, 0.711, 0.06], iron);
  signs.upright([0, 576, 512, 96], [-0.9, 0.785, 2.184], 1.9, 0.36);
  const frame = "#df9852";
  for (const x of [0.183, 0.86]) {
    m.add(new THREE.TorusGeometry(0.188, 0.021, 5, 16), iron, new THREE.Matrix4().makeTranslation(x, 0.294, 2.23));
    m.rod([x, 0.294, 2.23], [x - 0.127, 0.609, 2.23], 0.019, frame);
    m.box([x - 0.124, 0.618, 2.23], [0.155, 0.039, 0.061], iron);
  }
  m.rod([0.183, 0.296, 2.23], [0.604, 0.296, 2.23], 0.019, frame);
  m.rod([0.604, 0.296, 2.23], [0.12, 0.525, 2.23], 0.019, frame);
  m.rod([0.12, 0.525, 2.23], [0.771, 0.525, 2.23], 0.019, frame);
  m.rod([0.604, 0.296, 2.23], [0.771, 0.525, 2.23], 0.019, frame);
  return block.build();
}

const model = buildMarket();

export default function KensingtonMarket() {
  return <BlockModel model={model} />;
}
