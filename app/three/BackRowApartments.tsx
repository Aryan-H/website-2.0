"use client";

import { Block, type Point } from "./BlockGeometry";
import { amber, cream, iron, wood } from "./MarketStreet";

const styles = {
  loft: { wall: "#a7533e", trim: "#dfbd89", glass: "#324151" },
  terrace: { wall: "#b4b9b7", trim: "#e2dcca", glass: "#245675" },
  copper: { wall: "#3d555d", trim: "#55a699", glass: "#28505e" },
  sandstone: { wall: "#ce9866", trim: "#ffe1ab", glass: "#384358" },
  slate: { wall: "#264258", trim: "#91afc4", glass: "#234964" },
};

type Home = [x: number, z: number, width: number, depth: number, floors: number, style: keyof typeof styles];
type Lot = { x: number; width: number; homes: Home[] };

// Fixed variations keep the skyline identical across renders and camera moves.
const lots: Lot[] = [
  { x: -30.5, width: 5.36, homes: [[-1.28, -0.44, 2.09, 2.72, 5, "loft"], [1.26, 0.03, 1.83, 2.09, 7, "terrace"]] },
  { x: -23, width: 6.33, homes: [[-1.48, -0.39, 2.61, 2.62, 7, "copper"], [1.57, -0.16, 2.35, 2.74, 4, "sandstone"]] },
  { x: -7, width: 6.33, homes: [[-1.74, -0.13, 2.08, 2.91, 5, "terrace"], [1.22, -0.53, 2.87, 2.44, 7, "loft"]] },
  { x: 28, width: 6.33, homes: [[-1.61, -0.68, 2.18, 2.17, 10, "slate"], [1.36, -0.11, 2.63, 2.64, 6, "copper"]] },
];
const rowZ = -21.57;

export function overlapsBackRow(x: number, z: number, width: number, depth: number) {
  return Math.abs(z - rowZ) < 2.3 + depth / 2 &&
    lots.some(lot => Math.abs(x - lot.x) < (lot.width + width) / 2);
}

function apartment({ masonry: m, lit }: Block, [x, z, w, d, floors, style]: Home, seed: number) {
  const { wall, glass, trim } = styles[style];
  const pitch = 0.487;
  const front = z + d / 2;
  const top = 0.9 + floors * pitch;
  const setback = style === "terrace" || style === "slate";
  const step = setback ? top - pitch * 2 : top;
  m.box([x, (step + 0.1) / 2, z], [w, step - 0.1, d], wall);
  if (setback) m.box([x, step + pitch, z - 0.23], [w, pitch * 2, d - 0.46], wall);
  m.box([x, 0.501, z], [w + 0.032, 0.814, d + 0.033], iron);
  m.box([x, 0.914, z], [w + 0.12, 0.097, d + 0.12], trim);

  // Flush windows are single quads. Only projecting bays and balconies need depth.
  for (let face = 0; face < 4; face++) {
    const angle = face * Math.PI / 2;
    const span = face % 2 ? d : w;
    const columns = Math.round(span / 0.456);
    const bay = span / columns;
    const point = (u: number, y: number, out: number): Point => [
      x + u * Math.cos(angle) + out * Math.sin(angle), y,
      z - u * Math.sin(angle) + out * Math.cos(angle),
    ];
    const plane = (u: number, y: number, out: number, width: number, height: number, color: string) => {
      lit.quad(color, point(u - width / 2, y - height / 2, out), point(u + width / 2, y - height / 2, out),
        point(u + width / 2, y + height / 2, out), point(u - width / 2, y + height / 2, out));
    };
    for (let floor = -1; floor < floors; floor++) {
      const y = floor < 0 ? 0.507 : 0.9 + (floor + 0.5) * pitch;
      const inset = y > step ? 0.46 : 0;
      const out = (face % 2 ? w : d) / 2 + (floor < 0 ? 0.023 : 0.006) - (face === 0 ? inset : 0);
      for (let i = 0; i < columns; i++) {
        const u = (i + 0.5) * bay - span / 2;
        if (face % 2 && u * Math.sin(angle) - bay / 2 < inset - span / 2 - 0.001) continue;
        const n = (seed * 13 + i * 19 + (floor + 1) * (11 + i * 3) + face * 5) % 43;
        const color = n < 9 ? (n % 2 ? "#c28552" : "#e2ad74") : n % 4 ? glass : "#162c3b";
        plane(u, y, out, bay * (style === "loft" ? 0.6 : 0.86), floor < 0 ? 0.59 : 0.318, color);
      }
    }
  }

  for (let i = 0; i < floors; i++) {
    const y = 0.9 + i * pitch;
    const edge = front - (y >= step - 0.001 ? 0.46 : 0);
    if (style === "loft" || style === "sandstone") {
      m.box([x, y + 0.044, front], [w + 0.062, 0.05, 0.093], trim);
    } else {
      const length = style === "terrace" ? w : w * 0.5;
      const center = x + (i % 2 ? 1 : -1) * (w - length) / 2;
      m.box([center, y, edge + 0.133], [length, 0.059, 0.329], trim);
      m.box([center, y + 0.109, edge + 0.279], [length, 0.167, 0.032], "#427488");
      m.box([center, y + 0.198, edge + 0.277], [length, 0.021, 0.047], iron);
      if (i % 3 === 1) m.bud([center - 0.31, y + 0.202, edge + 0.161], [0.119, 0.17, 0.105], "#62984b");
    }
  }
  if (!setback) {
    const count = Math.round(w / 0.456);
    for (let i = 0; i <= count; i += style === "loft" ? 1 : count) {
      m.box([x + w * (i / count - 0.5), (top + 0.9) / 2, front], [0.066, top - 0.9, 0.088], wall);
    }
  }
  if (style === "slate") {
    // A ribbed mechanical penthouse breaks up the tallest roof.
    m.box([x, top + 0.377, z - 0.26], [w * 0.78, 0.66, 1.146], iron);
    for (let i = -4; i <= 4; i++) {
      m.box([x + i * 0.193, top + 0.382, z + 0.322], [0.059, 0.651, 0.096], trim);
    }
    lit.box([x, top + 0.724, z - 0.26], [w * 0.82, 0.041, 1.214], "#6095aa");
  } else if (style === "sandstone") {
    m.box([x, top + 0.196, z], [w + 0.2, 0.106, d + 0.2], "#42766d");
    for (const side of [-1, 1]) {
      m.box([x + side * 0.76, top + 0.463, z + 0.36], [0.25, 0.548, 0.25], wall);
      m.box([x + side * 0.76, top + 0.736, z + 0.36], [0.33, 0.062, 0.33], trim);
    }
  }
  const shift = setback ? 0.23 : 0;
  m.box([x, top, z - shift], [w + 0.128, 0.105, d - shift * 2 + 0.128], trim);
  m.box([x, top + 0.061, z - shift], [w - 0.094, 0.034, d - shift * 2 - 0.092], "#465460");
  if (style !== "slate") m.box([x - w * 0.19, top + 0.226, z - 0.46], [w * 0.426, 0.317, 0.649], wall);
  if (!["slate", "sandstone"].includes(style)) for (let i = 0; i < 2; i++) {
    m.box([x + w * 0.26, top + 0.149, z - i * 0.44], [0.358, 0.157, 0.32], "#819399");
    m.box([x + w * 0.26, top + 0.23, z - i * 0.44], [0.222, 0.013, 0.206], iron);
  }
  if (style === "loft") {
    for (const side of [-1, 1]) m.box([x + side * 0.83, top + 0.272, z + 0.73], [0.2, 0.446, 0.225], wall);
  }
  m.box([x, 0.513, front + 0.054], [0.65, 0.791, 0.076], wall);
  for (const side of [-1, 1]) lit.box([x + side * 0.134, 0.456, front + 0.1], [0.24, 0.635, 0.019], "#a96a42");
  m.box([x, 0.838, front + 0.274], [1.022, 0.068, 0.562], trim);
  lit.box([x, 0.79, front + 0.47], [0.827, 0.025, 0.048], amber);
  m.box([x, 0.114, (front + 2.27) / 2], [0.88, 0.025, 2.27 - front], "#b2aea0");
}

function courtyard({ x, width, homes }: Lot, index: number) {
  const block = new Block();
  const { masonry: m, lit } = block;
  m.box([0, 0.05, 0], [width, 0.1, 4.54], "#68737a");
  homes.forEach((home, i) => apartment(block, home, index * 2 + i));
  for (const side of [-1, 1]) {
    const tx = side * (width / 2 - 0.52);
    m.box([tx, 0.178, 1.748], [0.72, 0.16, 0.62], "#a28f7b");
    m.box([tx, 0.26, 1.748], [0.66, 0.023, 0.56], "#497143");
    m.rod([tx, 0.25, 1.75], [tx, 0.92, 1.75], 0.047, wood);
    m.bud([tx, 1.08, 1.75], [0.396, 0.491, 0.386], side * x < 0 ? "#cf733a" : "#528a57");
    m.bud([tx + 0.124, 1.36, 1.74], [0.265, 0.306, 0.263], side * x < 0 ? "#dfa04a" : "#79ad60");
    if (index % 2 === 1) {
      m.box([side * 0.43, 0.211, 1.844], [0.754, 0.216, 0.381], wood);
      for (const dx of [-0.209, 0, 0.209]) {
        m.bud([side * 0.43 + dx, 0.384, 1.844], [0.169, 0.163, 0.164], "#60864e");
        m.bud([side * 0.43 + dx, 0.53, 1.844], [0.074, 0.068, 0.08], dx ? "#e59362" : cream);
      }
      continue;
    }
    m.box([side * 0.43, 0.235, 1.844], [0.56, 0.078, 0.177], wood);
    m.box([side * 0.43, 0.157, 1.844], [0.407, 0.115, 0.107], iron);
  }
  m.rod([0, 0.1, 1.54], [0, 1.11, 1.54], 0.027, iron);
  lit.box([0, 1.132, 1.54], [0.14, 0.152, 0.14], amber);
  m.box([0, 1.23, 1.54], [0.201, 0.046, 0.201], iron);
  return { x, masonry: m.build(), windows: lit.build() };
}

const models = lots.map(courtyard);

export default function BackRowApartments() {
  return (
    <group position={[0, 0, rowZ]}>
      {models.map(({ x, masonry, windows }) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh geometry={masonry} raycast={() => undefined}>
            <meshStandardMaterial vertexColors roughness={0.79} />
          </mesh>
          <mesh geometry={windows} raycast={() => undefined}>
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
