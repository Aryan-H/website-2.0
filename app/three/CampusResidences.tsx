"use client";

import { Block, BlockModel, type Point } from "./BlockGeometry";
import { amber, iron, wood } from "./MarketStreet";

export const RESIDENCES_POSITION: Point = [-15, 0, -21.57];
const stone = "#e1c199";
const brick = "#a44a34";
const slate = "#324355";
const copper = "#478d81";
const pearl = "#ccdde1";
const navy = "#172e43";

function windowColor(floor: number, bay: number) {
  const n = (floor * 17 + bay * 13 + floor * bay * 3) % 47;
  return n < 12 ? ["#eab675", "#bc7e50", "#ffda91"][n % 3] : ["#24425d", "#35627a", "#192f48", "#427689"][n % 4];
}

function hall({ masonry: m, lit, signs }: Block) {
  const x = -1.635;
  const z = -0.46;
  const front = 0.85;
  m.box([x, 1.598, z], [2.53, 2.992, 2.62], brick);
  m.box([x, 0.24, z], [2.625, 0.279, 2.713], stone);
  for (const y of [1.026, 2.99, 3.09]) m.box([x, y, z], [2.637, 0.078, 2.725], stone);

  // Recessed-looking paired sash windows, with a contrasting stone head and sill.
  for (let side = 0; side < 4; side++) {
    const yaw = side * Math.PI / 2;
    const at = (u: number, y: number, out: number): Point => [
      x + u * Math.cos(yaw) + out * Math.sin(yaw), y,
      z - u * Math.sin(yaw) + out * Math.cos(yaw),
    ];
    const depth = side % 2 ? 1.265 : 1.31;
    for (let i = -2; i <= 2; i++) {
      const u = i * 0.483;
      const bay = !side && Math.abs(i) === 2;
      const d = depth + (bay ? 0.139 : 0);
      if (bay) {
        m.box([x + u, 1.662, front + 0.056], [0.522, 2.69, 0.165], "#b96244");
        m.box([x + u, 3.042, front + 0.075], [0.583, 0.137, 0.291], stone);
      }
      for (let floor = 0; floor < 5; floor++) {
        if (!side && !i && !floor) continue;
        const y = floor ? 0.825 + floor * 0.47 : 0.69;
        const tint = windowColor(floor, side * 5 + i + 3);
        lit.quad(tint, at(u - 0.147, y - 0.155, d + 0.008), at(u + 0.147, y - 0.155, d + 0.008),
          at(u + 0.147, y + 0.155, d + 0.008), at(u - 0.147, y + 0.155, d + 0.008));
        if (side === 2) {
          m.box(at(u, y, d + 0.018), [0.024, 0.325, 0.021], stone);
          continue;
        }
        m.box(at(u, y - 0.17, d + 0.028), [0.365, 0.043, 0.088], stone, [0, yaw, 0]);
        m.box(at(u, y + 0.044, d + 0.02), [0.309, 0.024, 0.019], iron, [0, yaw, 0]);
        if (!side) {
          m.box(at(u, y, d + 0.022), [0.023, 0.319, 0.027], stone);
          m.box(at(u, y + 0.176, d + 0.017), [0.351, 0.045, 0.044], stone);
        }
      }
    }
  }
  // Flared slate mansard, copper ridges and individual dormers.
  const eaves = (sx: number, sz: number): Point => [x + sx * 1.363, 3.115, z + sz * 1.39];
  const ridge = (sx: number, sz: number): Point => [x + sx * 1.03, 3.65, z + sz * 1.055];
  for (const s of [-1, 1]) {
    m.quad(slate, eaves(-s, s), eaves(s, s), ridge(s, s), ridge(-s, s));
    m.quad(slate, eaves(s, s), eaves(s, -s), ridge(s, -s), ridge(s, s));
    for (const t of [-1, 1]) m.rod(eaves(s, t), ridge(s, t), 0.024, copper);
    for (let i = -2; i <= 2; i++) {
      m.rod(eaves(s, i * 0.25), ridge(s, i * 0.33), 0.012, iron);
    }
    m.box([x + s * 0.79, 3.69, z - 0.632], [0.225, 0.911, 0.318], brick);
    m.box([x + s * 0.79, 4.135, z - 0.632], [0.28, 0.081, 0.381], stone);
  }
  m.box([x, 3.656, z], [2.118, 0.084, 2.165], copper);
  for (let i = -1; i <= 1; i++) {
    const dx = x + i * 0.778;
    m.box([dx, 3.357, 0.692], [0.403, 0.415, 0.453], stone);
    lit.box([dx, 3.359, 0.924], [0.297, 0.322, 0.019], i ? "#28455e" : amber);
    m.box([dx, 3.367, 0.939], [0.024, 0.339, 0.02], iron);
    for (const s of [-1, 1]) m.box([dx + s * 0.122, 3.59, 0.727], [0.305, 0.062, 0.517], copper, [0, 0, -s * 0.49]);
  }

  m.box([x, 0.536, 0.877], [0.556, 0.786, 0.077], navy);
  for (const s of [-1, 1]) {
    m.box([x + s * 0.127, 0.484, 0.933], [0.224, 0.555, 0.044], wood);
    lit.box([x + s * 0.127, 0.599, 0.959], [0.172, 0.24, 0.017], amber);
    m.box([x + s * 0.338, 0.543, 1.025], [0.122, 0.741, 0.344], stone);
    lit.box([x + s * 0.339, 0.679, 1.213], [0.078, 0.157, 0.065], amber);
    m.box([x + s * 0.676, 2.268, 0.975], [0.029, 0.03, 0.299], iron);
    signs.upright([0, 320, 256, 704], [x + s * 0.676, 1.959, 1.111], 0.221, 0.618);
  }
  m.box([x, 0.966, 1.042], [0.914, 0.179, 0.43], stone);
  signs.upright([0, 0, 1024, 160], [x, 0.965, 1.263], 0.845, 0.137);
  for (let i = 0; i < 3; i++) m.box([x, 0.131 + i * 0.022, 1.243 - i * 0.07], [0.86, 0.05 + i * 0.044, 0.539 - i * 0.14], stone);
}

function tower({ masonry: m, lit, signs }: Block) {
  const x = 1.617;
  const z = -0.471;
  const pitch = 0.472;
  const top = 1.139 + pitch * 9;
  m.box([x, 0.599, z], [2.576, 0.99, 2.734], navy);
  for (let i = 0; i < 8; i++) {
    const u = x + (i - 3.5) * 0.313;
    lit.box([u, 0.551, 0.904], [0.281, 0.798, 0.019], i === 3 || i === 4 ? "#467388" : "#cb905e");
    m.box([u, 0.76, 0.925], [0.305, 0.026, 0.024], iron);
    for (const side of [-1, 1]) {
      lit.box([x + side * 1.295, 0.533, z + (i - 3.5) * 0.328], [0.024, 0.672, 0.292], windowColor(3, i));
    }
    lit.box([u, 0.565, z - 1.374], [0.261, 0.568, 0.017], windowColor(2, i));
    m.box([u, 0.66, z - 1.394], [0.277, 0.036, 0.048], iron);
  }
  for (const s of [-1, 1]) {
    m.box([x + s * 0.046, 0.465, 0.942], [0.023, 0.212, 0.051], stone);
    m.box([x + s * 0.825, 0.506, 1.277], [0.047, 0.792, 0.047], pearl);
  }
  m.box([x, 1.069, z], [2.739, 0.13, 2.884], pearl);
  m.box([x, 0.97, 1.106], [1.86, 0.204, 0.572], navy);
  lit.box([x, 0.854, 1.325], [1.776, 0.024, 0.047], amber);
  signs.upright([0, 160, 1024, 160], [x, 0.97, 1.401], 1.399, 0.203);

  // Wrap the glazing and projecting balcony rails around both street corners.
  // Segments run clockwise, with the exterior to the left of each edge.
  const outline = (r: number, y: number): Point[] => {
    const ring: Point[] = [];
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 5; i++) {
        const angle = (s < 0 ? i - 5 : i) * Math.PI / 10;
        ring.push([x + s * 0.599 + r * Math.sin(angle), y, z + 0.677 + r * Math.cos(angle)]);
      }
    }
    return ring;
  };
  const high = (p: Point, h: number): Point => [p[0], p[1] + h, p[2]];
  const band = (ring: Point[], height: number, color: string, glowing = false) => {
    for (let i = 1; i < ring.length; i++) {
      const a = ring[i - 1], b = ring[i];
      (glowing ? lit : m).quad(color, a, b, high(b, height), high(a, height));
    }
  };
  m.box([x, (1.139 + top) / 2, z - 0.268], [2.138, top - 1.139, 1.892], navy);
  for (let i = 0; i < 9; i++) {
    const y = 1.139 + i * pitch;
    const panes = outline(0.471, y);
    for (let j = 1; j < panes.length; j++) {
      const a = panes[j - 1], b = panes[j];
      lit.quad(windowColor(i, j), a, b, high(b, pitch), high(a, pitch));
      m.box(high(b, pitch / 2), [0.026, pitch, 0.026], iron);
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const sx = x + side * 1.075;
        const sz = z - 0.999 + j * 0.37;
        const p = (dz: number, h: number): Point => [sx, y + h, sz - side * dz];
        lit.quad(windowColor(i, j + 9), p(-0.162, 0.046), p(0.162, 0.046), p(0.162, 0.415), p(-0.162, 0.415));
      }
      m.box([x + side * 1.088, y + 0.028, z - 0.271], [0.075, 0.057, 1.909], pearl);
    }
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 0.412;
      lit.quad(windowColor(i, j + 18), [u + 0.18, y + 0.06, z - 1.221], [u - 0.18, y + 0.06, z - 1.221],
        [u - 0.18, y + 0.391, z - 1.221], [u + 0.18, y + 0.391, z - 1.221]);
    }
    const r = i % 3 === 2 ? 0.617 : 0.721;
    const slab = outline(r, y + 0.055);
    band(outline(r, y), 0.055, pearl);
    band(slab, 0.125, "#458699");
    band(outline(r, y + 0.18), 0.022, pearl);
    for (const s of [-1, 1]) {
      const extension = r - 0.471;
      m.box([x + s * (1.07 + extension / 2), y + 0.101, z + 0.677], [extension, 0.202, 0.022], "#458699");
    }
    if (i % 3 !== 2) {
      const dx = x + (i % 2 ? -0.466 : 0.466);
      m.box([dx, y + 0.123, z + 1.247], [0.244, 0.136, 0.159], wood);
      m.bud([dx, y + 0.226, z + 1.247], [0.128, 0.12, 0.083], "#6c994b");
    }
    for (let j = 1; j < slab.length; j++) m.quad(pearl, high(panes[j - 1], 0.055), slab[j - 1], slab[j], high(panes[j], 0.055));
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) m.box([x + s * 1.129, (top + 1.1) / 2, z - 1.074 + i * 0.133], [0.131, top - 1.1, 0.048], wood);
    m.box([x + s * 0.21, (top + 1.139) / 2, z + 1.156], [0.032, top - 1.139, 0.054], pearl);
  }
  const roof = outline(0.574, top);
  band(roof, 0.11, pearl);
  m.box([x, top + 0.051, z - 0.283], [2.347, 0.112, 1.934], pearl);
  for (let i = 1; i < roof.length; i++) {
    const a = high(roof[i - 1], 0.11), b = high(roof[i], 0.11);
    m.quad(pearl, [a[0], top + 0.11, z + 0.677], a, b, [b[0], top + 0.11, z + 0.677]);
  }
  m.box([x, top + 0.331, z - 0.51], [1.563, 0.449, 1.074], slate);
  for (let i = -4; i <= 4; i++) m.box([x + 0.173 * i, top + 0.343, z + 0.031], [0.038, 0.396, 0.071], copper);
  m.box([x, top + 0.579, z - 0.51], [1.678, 0.071, 1.155], pearl);
  for (let i = -2; i <= 2; i++) {
    m.box([x + i * 0.296, top + 0.691, z - 0.51], [0.273, 0.046, 0.83], "#254e69", [0.173, 0, 0]);
    m.box([x + i * 0.296, top + 0.342, z - 1.056], [0.225, 0.246, 0.036], iron);
  }
  for (const s of [-1, 1]) {
    m.box([x + s * 0.665, top + 0.18, z + 0.477], [0.456, 0.144, 0.391], wood);
    for (const dx of [-0.116, 0.116]) m.bud([x + s * 0.665 + dx, top + 0.32, z + 0.477], [0.156, 0.147, 0.153], "#659552");
  }
  lit.box([x, top + 0.529, z + 0.063], [1.58, 0.024, 0.028], "#75cfdd");
}

function courtyard({ masonry: m, lit }: Block) {
  m.box([0, 0.052, 0], [6.31, 0.104, 4.54], "#737d84");
  m.box([0, 0.107, 1.657], [6.29, 0.011, 1.202], "#ac9886");
  for (let i = -8; i <= 8; i++) m.box([i * 0.371, 0.114, 1.651], [0.01, 0.004, 1.198], "#695f5e");
  for (const side of [-1, 1]) {
    const x = side * 2.769;
    m.box([x, 0.194, 1.672], [0.701, 0.17, 0.822], stone);
    m.box([x, 0.282, 1.672], [0.629, 0.04, 0.756], "#447650");
    m.rod([x, 0.27, 1.689], [x, 1.072, 1.689], 0.062, wood);
    for (let i = -1; i <= 1; i++) {
      const color = side < 0 ? ["#be593b", "#db8040", "#a64026"] : ["#49855d", "#7faf53", "#42734e"];
      m.bud([x + 0.172 * i, 1.421 - 0.267 * Math.abs(i), 1.689 + 0.1 * i], [0.302, 0.434, 0.318], color[i + 1]);
    }
    const bx = side * 0.676;
    m.box([bx, 0.212, 1.526], [0.576, 0.19, 0.34], stone);
    for (let i = -1; i <= 1; i++) m.bud([bx + i * 0.162, 0.367, 1.526], [0.133, 0.16, 0.142], "#5d8845");
    for (let i = 0; i < 3; i++) m.box([bx, 0.265, 1.75 + 0.07 * i], [0.587, 0.044, 0.057], wood);
    for (const dx of [-0.212, 0.212]) m.box([bx + dx, 0.181, 1.813], [0.042, 0.152, 0.154], iron);
    m.rod([side * 0.35, 0.112, 1.234], [side * 0.35, 1.145, 1.234], 0.022, iron);
    lit.box([side * 0.35, 1.2, 1.234], [0.117, 0.194, 0.117], amber);
    m.box([side * 0.35, 1.312, 1.234], [0.166, 0.049, 0.166], iron);
  }
  for (let i = 0; i < 6; i++) {
    m.box([0, 0.118, 1.039 - i * 0.512], [0.579, 0.027, 0.484], "#c7b9a1");
  }
}

function buildResidences() {
  const block = new Block();
  hall(block);
  tower(block);
  courtyard(block);
  return block.build();
}

const model = buildResidences();

export default function CampusResidences() {
  return <BlockModel model={model} texturePath="/campus-residences.svg" />;
}
