"use client";

import { Block, BlockModel, type Point } from "./BlockGeometry";
import ChinatownBuilding from "./ChinatownBuilding";
import { canopy, cream, festoon, iron, shop, wood } from "./MarketStreet";

const vermilion = "#bc372b";
const gilt = "#ecab4d";
const jade = "#216960";

// Profile of a tiled roof with lifted corners, repeated along the shopfronts
// and in two tiers over the gate.
function eaves({ masonry: m }: Block, x: number, y: number, z: number, width: number, depth: number) {
  const count = Math.ceil(width / 0.094);
  const point = (i: number, side: number): Point => {
    const u = 2 * i / count - 1;
    return [x + width * u / 2, y + 0.145 * u ** 4 - Math.abs(side) * depth * 0.29, z + side * depth / 2];
  };
  for (let i = 0; i < count; i++) {
    for (const side of [-1, 1]) {
      const a = side > 0 ? i : i + 1;
      const b = side > 0 ? i + 1 : i;
      m.quad(i % 2 ? "#237872" : jade, point(a, side), point(b, side), point(b, 0), point(a, 0));
      m.rod(point(i, side), point(i, 0), 0.014, "#53928b");
      m.rod(point(i, side), point(i + 1, side), 0.024, gilt);
    }
  }
  m.box([x, y - 0.22 * depth, z], [width * 0.8, 0.17, depth * 0.7], vermilion);
  m.box([x, y + 0.034, z], [width * 0.74, 0.055, 0.055], gilt);
}

function gateway(block: Block) {
  const { masonry: m, lit, signs } = block;
  const center = -0.488;
  const z = 1.969;
  for (const side of [-1, 1]) {
    const x = center + side * 0.779;
    m.box([x, 0.239, z], [0.267, 0.28, 0.284], "#8b8781");
    m.rod([x, 0.31, z], [x, 1.648, z], 0.084, vermilion);
    for (const y of [0.394, 0.469, 1.213, 1.343]) {
      m.box([x, y, z], [0.179, 0.043, 0.185], gilt);
    }
    m.rod([x, 1.086, z], [x - side * 0.38, 1.45, z], 0.045, jade);
    m.box([x, 1.492, z], [0.482, 0.124, 0.305], jade);
    lit.bud([x + side * 0.215, 1.233, z], [0.106, 0.151, 0.106], "#ff6035");
    m.rod([x + side * 0.215, 1.032, z], [x + side * 0.215, 1.5, z], 0.02, gilt);
  }
  m.box([center, 1.52, z], [2.16, 0.257, 0.228], vermilion);
  eaves(block, center, 1.77, z, 2.371, 0.601);
  eaves(block, center, 2.019, z, 1.68, 0.478);
  signs.upright([512, 384, 512, 144], [center, 1.532, z + 0.172], 1.107, 0.325);
}

function produce(block: Block) {
  const { masonry: m, lit } = block;
  for (const [n, z] of [0.578, 1.743].entries()) {
    const x = n ? 2.147 : 2.33;
    m.box([x, 0.222, z], [1.473, 0.254, 0.542], "#904d36");
    for (const side of [-1, 1]) {
      m.box([x + side * 0.681, 0.654, z - 0.119], [0.042, 1.11, 0.047], iron);
    }
    canopy(block, x, z - 0.29, 1.563, n ? "#e79b34" : vermilion, 1.185);
    for (let i = 0; i < 4; i++) {
      const u = x - 0.537 + i * 0.358;
      m.box([u, 0.385, z], [0.329, 0.142, 0.474], wood);
      m.box([u, 0.371, z + 0.242], [0.142, 0.067, 0.014], cream);
      const fruit = ["#ed7332", "#94bc55", "#efb340", "#c74438"][(i + n * 2) % 4];
      for (let j = 0; j < 6; j++) {
        lit.bud([u + (j % 2 ? 0.076 : -0.076), 0.493, z + (Math.floor(j / 2) - 1) * 0.135],
          [0.076, 0.082, 0.075], fruit);
      }
    }
  }
}

function buildChinatown() {
  const block = new Block();
  const { masonry: m, signs, lit } = block;
  m.box([0, 0.049, 0], [6.49, 0.098, 4.94], "#717574");
  for (let j = 0; j < 11; j++) m.box([0, 0.101, -2.17 + j * 0.424], [6.45, 0.004, 0.014], "#454953");
  for (let j = 0; j < 15; j++) m.box([-3 + j * 0.428, 0.103, 0], [0.013, 0.004, 4.93], "#4d565b");

  for (const i of [0, 1]) {
    const x = 1.025 + i * 1.357;
    const y = i ? 1.95 : 2.427;
    const z = i ? -0.42 : -0.55;
    const { sign, box } = shop(block, x, z, 1.303, 1.69, y, i ? "#df9a57" : "#a44738", i ? jade : vermilion);
    sign([512, i * 128, 512, 128], 0, 1.028, 0.098, 1.286, 0.305);
    sign([512 + i * 384, 528, 128, 240], -0.549, 1.676, 0.247, 0.29, 0.651);
    box(-0.549, 1.676, 0.18, 0.317, 0.697, 0.123, gilt);
    if (i) canopy(block, x, z, 1.317, "#d69523");
    else eaves(block, x, 0.909, z + 0.203, 1.421, 0.443);
    eaves(block, x, y + 0.124, z - 0.121, 1.38, 0.566);
    for (const side of [-1, 1]) {
      lit.bud([x + side * 0.378, 0.631, z + 0.337], [0.089, 0.116, 0.085], "#f44927");
    }
  }
  const tea = shop(block, -1.94, 1.354, 1.678, 1.206, 1.844, "#a74530", jade, true);
  tea.sign([512, 256, 512, 128], 0, 1.03, 0.105, 1.532, 0.324);
  signs.upright([512, 256, 512, 128], [-2.539, 1.316, 2.225], 1.153, 0.302);
  signs.upright([640, 528, 128, 240], [-2.72, 0.755, 2.243], 0.374, 0.706);
  eaves(block, -2.55, 1.968, 2.022, 1.314, 0.512);
  signs.upright([896, 528, 128, 240], [3.071, 1.356, -1.716], 0.437, 0.917, Math.PI / 2);
  for (let j = 0; j < 3; j++) {
    const z = -1.624 + j * 0.422;
    m.box([3.058, 0.568, z], [0.068, 0.607, 0.361], iron);
    lit.box([3.099, 0.559, z], [0.021, 0.511, 0.283], j % 2 ? "#97533e" : "#c38954");
  }
  gateway(block);
  produce(block);
  for (const z of [-0.01, 1.321]) {
    m.rod([-1.933, 0.101, z], [-1.933, 1.709, z], 0.027, iron);
    m.rod([3.064, 0.101, z], [3.064, 1.823, z], 0.034, iron);
    festoon(block, [-1.933, 1.709, z], [3.064, 1.809, z], 10, true);
  }
  return block.build();
}

const model = buildChinatown();

export default function Chinatown() {
  return (
    <group>
      <BlockModel model={model} />
      <group position={[-1.477, 0.086, -0.957]} scale={[0.561, 0.822, 0.599]}>
        <ChinatownBuilding />
      </group>
    </group>
  );
}
