"use client";

import { Block, type Point } from "./BlockGeometry";

const white = "#f4efe2";
const navy = "#152e45";
const teak = "#b97c4b";
const steel = "#a7bcc5";
const glass = "#224d66";
const boatZ = 2.49;

function deck({ masonry: m, lit }: Block) {
  m.box([0, 0.067, 0.46], [0.69, 0.13, 1.44], "#633f2f");
  m.box([0, 0.067, 1.56], [2.56, 0.13, 0.78], "#633f2f");
  for (let i = 0; i < 18; i++) {
    m.box([0, 0.151, -0.244 + i * 0.125], [i < 12 ? 0.69 : 2.56, 0.047, 0.121],
      ["#ae744b", "#bb875b", "#a66f4b", "#bc8250"][i % 4]);
  }
  for (const s of [-1, 1]) {
    for (const [x, z] of [[0.331, 0.075], [0.331, 1.187], [1.225, 1.224], [1.225, 1.89]]) {
      m.box([s * x, -0.044, z], [0.103, 0.85, 0.103], "#584639");
      m.box([s * x, 0.387, z], [0.12, 0.052, 0.12], navy);
      lit.box([s * x, 0.428, z], [0.078, 0.04, 0.078], "#ffd58d");
    }
    for (const y of [0.254, 0.356]) {
      m.rod([s * 0.331, y, 0.075], [s * 0.331, y, 1.187], 0.013, steel);
      m.rod([s * 0.331, y, 1.187], [s * 1.225, y, 1.224], 0.013, steel);
    }
    // Lines attached to the outside piles leave the boarding area clear.
    m.rod([s * 1.225, 0.293, 1.89], [s * 1.03, 0.239, 2.007], 0.012, "#e0ceab");
    m.rod([s * 1.03, 0.239, 2.007], [s * 0.845, 0.284, boatZ - 0.334], 0.012, "#e0ceab");
  }
}

function yacht({ masonry: m, lit }: Block) {
  // Transverse stations from the square swim platform to the tapered bow.
  const sections = [[-1.31, 0.322], [-1.125, 0.392], [-0.54, 0.421], [0.38, 0.415],
    [0.85, 0.349], [1.212, 0.205], [1.536, 0.025]];
  const at = (i: number, side: number, y: number, width = 1, length = 1): Point => [
    sections[i][0] * length, y, boatZ + side * sections[i][1] * width,
  ];
  const layers = [
    { y: -0.347, width: 0.61, length: 0.804, color: navy },
    { y: -0.112, width: 0.904, length: 0.923, color: navy },
    { y: -0.067, width: 0.934, length: 0.936, color: "#267487" },
    { y: 0.217, width: 1, length: 1, color: white },
    { y: 0.256, width: 1, length: 1, color: navy },
    { y: 0.285, width: 1, length: 1, color: white },
  ];
  const last = sections.length - 1;
  for (let j = 1; j < layers.length; j++) {
    const p = (i: number, s: number, k: number) => {
      const { y, width, length } = layers[k];
      return at(i, s, y, width, length);
    };
    for (const side of [-1, 1]) {
      const end = side > 0 ? last : 0;
      m.quad(layers[j].color, p(end, side, j - 1), p(end, -side, j - 1), p(end, -side, j), p(end, side, j));
      for (let i = 0; i < last; i++) {
        const a = side > 0 ? i : i + 1;
        const b = a + side;
        m.quad(layers[j].color, p(a, side, j - 1), p(b, side, j - 1), p(b, side, j), p(a, side, j));
      }
    }
  }
  for (let i = 0; i < last; i++) {
    m.quad(i < 2 ? teak : white, at(i, -1, 0.285), at(i, 1, 0.285), at(i + 1, 1, 0.285), at(i + 1, -1, 0.285));
  }

  m.box([-1.362, -0.036, boatZ], [0.312, 0.059, 0.643], teak);
  m.box([-1.267, 0.132, boatZ], [0.173, 0.239, 0.413], white);
  m.box([-1.143, 0.364, boatZ], [0.137, 0.156, 0.558], white);
  m.box([-1.056, 0.327, boatZ], [0.155, 0.068, 0.546], "#cfb293");
  // Lower saloon, slanted windshield and a compact covered upper helm.
  for (const upper of [false, true]) {
    const y = upper ? 0.682 : 0.286;
    const rear = upper ? -0.554 : -0.774;
    const front = upper ? 0.129 : 0.509;
    const w = upper ? 0.489 : 0.647;
    const h = upper ? 0.248 : 0.332;
    const mid = (rear + front) / 2;
    m.box([mid, y + h / 2, boatZ], [front - rear, h, w], navy);
    m.box([mid, y + 0.041, boatZ], [front - rear + 0.04, 0.084, w + 0.024], white);
    m.box([mid - 0.046, y + h + 0.032, boatZ], [front - rear + 0.254, 0.064, w + 0.109], white);
    const pane = (front - rear) / 3;
    for (const s of [-1, 1]) {
      const z = boatZ + s * w / 2;
      for (let j = -1; j <= 1; j++) {
        lit.box([mid + j * pane, y + h / 2 + 0.043, z], [pane - 0.039, h - 0.119, 0.015],
          !upper && j === -1 ? "#cd965e" : glass);
      }
      m.box([rear, y + h / 2, z], [0.046, h, 0.031], white);
      m.rod([front, y + h, z], [front + 0.175, y, z], 0.022, white);
      const low: Point = [front + 0.175, y, z];
      const high: Point = [front, y + h, z];
      const corner: Point = [front, y, z];
      // Close the side of the sloped windshield with a triangular pane.
      const points = s > 0 ? [corner, low, high] : [low, corner, high];
      m.quad(glass, points[0], points[1], points[2], points[2]);
    }
    m.quad(glass, [front + 0.175, y, boatZ + w / 2], [front + 0.175, y, boatZ - w / 2],
      [front, y + h, boatZ - w / 2], [front, y + h, boatZ + w / 2]);
  }
  m.box([0.926, 0.311, boatZ], [0.399, 0.06, 0.336], "#d9c6a5");
  m.box([-0.257, 1.031, boatZ], [0.147, 0.096, 0.112], steel);
  m.bud([-0.257, 1.111, boatZ], [0.133, 0.088, 0.122], white);
  m.rod([-0.431, 0.99, boatZ], [-0.502, 1.271, boatZ], 0.012, steel);
  lit.bud([-0.502, 1.274, boatZ], [0.026, 0.026, 0.026], "#ffdc9e");
  for (const side of [-1, 1]) {
    for (let i = 0; i <= last; i++) {
      m.rod(at(i, side, 0.278), at(i, side, 0.403), 0.009, steel);
      if (!i) continue;
      // Leave an opening opposite the deck on the shore side.
      if (side < 0 && i === 3) {
        m.rod([0, 0.285, boatZ - 0.418], [0, 0.403, boatZ - 0.418], 0.009, steel);
        m.rod([0, 0.403, boatZ - 0.418], at(i, side, 0.403), 0.011, steel);
      } else {
        m.rod(at(i - 1, side, 0.403), at(i, side, 0.403), 0.011, steel);
      }
    }
    for (const x of [-0.515, -0.222, 0.071, 0.364]) {
      m.box([x, 0.101, boatZ + side * 0.403], [0.181, 0.071, 0.028], navy);
    }
    lit.bud([0.473, 0.654, boatZ + side * 0.38], [0.034, 0.024, 0.021], side > 0 ? "#f15344" : "#4fc893");
    m.bud([side * 0.533, 0.113, boatZ - 0.451], [0.049, 0.147, 0.049], white);
  }
}

function buildDock() {
  const block = new Block();
  deck(block);
  yacht(block);
  return { solid: block.masonry.build(), lights: block.lit.build() };
}

const model = buildDock();

export default function StadiumDock() {
  return (
    <group>
      <mesh geometry={model.solid} raycast={() => undefined}>
        <meshStandardMaterial vertexColors roughness={0.57} metalness={0.13} />
      </mesh>
      <mesh geometry={model.lights} raycast={() => undefined}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
    </group>
  );
}
