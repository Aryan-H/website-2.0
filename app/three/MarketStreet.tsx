import { Block, type Point } from "./BlockGeometry";

export const iron = "#293943";
export const cream = "#ead8af";
export const wood = "#a96643";
export const amber = "#ffcf80";

// Each storefront faces either the front pavement or the cross lane.
export function shop(block: Block, x: number, z: number, width: number, depth: number,
  height: number, paint: string, accent: string, side = false) {
  const { masonry: m, lit, signs } = block;
  const yaw = side ? Math.PI / 2 : 0;
  const at = (dx: number, y: number, dz: number): Point =>
    side ? [x + dz, y, z - dx] : [x + dx, y, z + dz];
  const box = (dx: number, y: number, dz: number, w: number, h: number, d: number, color: string, light = false) =>
    (light ? lit : m).box(at(dx, y, dz), [w, h, d], color, [0, yaw, 0]);
  const sign = (tile: [number, number, number, number], dx: number, y: number, dz: number, w: number, h: number) =>
    signs.upright(tile, at(dx, y, dz), w, h, yaw);
  box(0, (height + 0.08) / 2, -depth / 2, width, height - 0.08, depth, paint);
  box(0, 0.145, -depth / 2, width + 0.018, 0.114, depth + 0.03, iron);
  box(0, height, -depth / 2, width + 0.054, 0.067, depth + 0.055, iron);
  box(0, height - 0.07, 0.024, width + 0.026, 0.047, 0.131, cream);
  box(0, 0.516, 0.01, width * 0.935, 0.812, 0.063, accent);
  for (let i = 0; i < 4; i++) {
    const u = width * (i - 1.5) * 0.22;
    const door = i === 2;
    const light = ["#d58a52", "#95644f", "#427187", "#ebb370"][i];
    box(u, door ? 0.458 : 0.51, 0.052, width * 0.194, door ? 0.628 : 0.486, 0.019, light, true);
    box(u, 0.794, 0.058, width * 0.196, 0.055, 0.018, "#ffcf8c", true);
    if (door) box(u + 0.069, 0.418, 0.08, 0.017, 0.124, 0.038, cream);
    else {
      box(u, 0.399, 0.069, width * 0.199, 0.026, 0.022, iron);
      box(u, 0.34, 0.073, width * 0.135, 0.085, 0.04, accent);
    }
  }
  for (let y = 1.475; y + 0.22 < height; y += 0.64) {
    for (const s of [-1, 1]) {
      const u = width * s * 0.226;
      box(u, y, 0.022, width * 0.265, 0.415, 0.07, cream);
      box(u, y, 0.066, width * 0.215, 0.355, 0.03, s > 0 && height > 2 ? "#c08860" : "#28495d", true);
      box(u, y, 0.092, 0.02, 0.374, 0.02, iron);
      box(u, y + 0.048, 0.092, width * 0.222, 0.02, 0.02, iron);
      box(u, y - 0.221, 0.044, width * 0.32, 0.05, 0.163, cream);
      box(u, y - 0.022, -depth - 0.018, width * 0.24, 0.37, 0.05, "#253f50");
    }
  }
  return { at, box, sign };
}

export function canopy(block: Block, x: number, z: number, width: number, color: string, height = 0.845) {
  for (let i = 0; i < 9; i++) {
    const u = x + (i - 4) * width / 9;
    const fabric = i % 2 ? cream : color;
    block.masonry.box([u, height, z + 0.195], [width / 9, 0.035, 0.35], fabric, [0.28, 0, 0]);
    block.masonry.box([u, height - 0.091, z + 0.36], [width / 9, 0.098, 0.034], fabric);
  }
}

export function flowerBox({ masonry: m }: Block, x: number, y: number, z: number, width: number) {
  m.box([x, y, z], [width, 0.119, 0.154], wood);
  for (let j = -2; j <= 2; j++) {
    const dx = j * width / 5;
    m.bud([x + dx, y + 0.089, z], [width / 7, 0.096, 0.078], "#46774c");
    m.bud([x + dx, y + 0.165, z], [0.047, 0.053, 0.047], j % 2 ? "#ff8c74" : "#f6c449");
  }
}

export function festoon({ masonry: m, lit }: Block, a: Point, b: Point, count: number, lanterns = false) {
  let prev = a;
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    const x = a[0] + (b[0] - a[0]) * t;
    const z = a[2] + (b[2] - a[2]) * t;
    const y = a[1] + (b[1] - a[1]) * t - 1.12 * t * (1 - t);
    const p: Point = [x, y, z];
    m.rod(prev, p, 0.009, iron);
    prev = p;
    if (i === count) continue;
    m.box([x, y - 0.039, z], [0.026, 0.075, 0.026], iron);
    if (lanterns) {
      lit.bud([x, y - 0.178, z], [0.112, 0.136, 0.112], i % 3 ? "#ed4b32" : "#ff9451");
      m.box([x, y - 0.32, z], [0.034, 0.09, 0.034], "#f3ab49");
    } else {
      lit.bud([x, y - 0.096, z], [0.039, 0.052, 0.039], i % 4 ? amber : "#fff2bb");
    }
  }
}
