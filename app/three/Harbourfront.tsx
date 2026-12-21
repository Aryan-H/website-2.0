"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Block, BlockModel, type Point } from "./BlockGeometry";

const iron = "#253e4c";
const steel = "#a6bbc1";
const warm = "#ffce8a";
const white = "#e5edea";
const wood = "#a97449";
const piers = [-1.7, 0, 1.7];

function pavilion({ masonry: m, lit, signs }: Block) {
  m.box([0, 0.62, -1.8], [2.58, 0.64, 0.66], iron);
  for (const side of [-1, 1]) {
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.28;
      lit.box([x, 0.626, -1.8 + side * 0.34], [0.253, 0.49, 0.02],
        Math.abs(i) < 2 ? "#36627a" : i % 3 ? "#ba865b" : "#e9ba7f");
    }
    m.box([0, 0.735, -1.8 + side * 0.36], [2.58, 0.026, 0.027], iron);
    m.box([side * 1.302, 0.612, -1.8], [0.038, 0.59, 0.702], wood);
    signs.upright([0, 512, 1024, 512], [side * 1.328, 0.63, -1.8], 0.61, 0.312, side * Math.PI / 2);
    for (const z of [-2.194, -1.403]) m.rod([side * 1.392, 0.3, z], [side * 1.392, 1.171, z], 0.028, steel);
    m.box([side * 0.137, 0.529, -1.438], [0.022, 0.14, 0.034], steel);
  }
  // Curved timber ribs sweep up at both ends of the shelter.
  for (let i = -12; i <= 12; i++) {
    const x = i * 0.128;
    const y = 1.008 + 0.087 * x * x;
    const angle = Math.atan(0.174 * x);
    m.box([x, y, -1.8], [0.138, 0.078, 1.071], i % 3 ? "#a0bec7" : "#8aaaba", [0, 0, angle]);
    m.box([x, y - 0.055, -1.8], [0.075, 0.052, 1.09], wood, [0, 0, angle]);
    lit.box([x, y, -1.257], [0.136, 0.019, 0.017], "#7ed4e7", [0, 0, angle]);
  }
  m.box([0, 0.874, -1.318], [1.82, 0.221, 0.09], iron);
  signs.upright([0, 0, 1024, 128], [0, 0.874, -1.268], 1.802, 0.219);
  signs.upright([0, 128, 1024, 128], [0, 0.859, -2.168], 1.55, 0.186, Math.PI);
}

function marina() {
  const block = new Block();
  const { masonry: m, lit, signs } = block;
  m.box([0, 0.133, -1.8], [5.8, 0.266, 1.1], iron);
  for (let i = -16; i <= 16; i++) {
    m.box([i * 0.176, 0.281, -1.8], [0.17, 0.04, 1.1], i % 3 ? wood : "#90613f");
  }
  pavilion(block);
  for (const side of [-1, 1]) {
    const x = side * 2.216;
    for (const dx of [-0.323, 0.323]) m.box([x + dx, 0.419, -1.921], [0.05, 0.225, 0.211], iron);
    for (const z of [-1.823, -1.928, -2.033]) m.box([x, 0.525, z], [0.842, 0.05, 0.097], wood);
    m.box([x, 0.64, -2.041], [0.84, 0.193, 0.047], wood);
    for (const dx of [-0.6, 0.6]) {
      const u = x + dx;
      m.rod([u, 0.285, -1.383], [u, 0.974, -1.383], 0.027, iron);
      lit.box([u, 0.953, -1.383], [0.089, 0.134, 0.089], warm);
      m.box([u, 1.032, -1.383], [0.141, 0.031, 0.141], iron);
    }
    m.add(new THREE.TorusGeometry(0.116, 0.031, 6, 16), "#ee522d",
      new THREE.Matrix4().makeTranslation(x, 0.187, -1.214));
    for (const dx of [-0.116, 0.116]) m.box([x + dx, 0.187, -1.215], [0.064, 0.053, 0.065], white);
  }

  for (const [i, x] of piers.entries()) {
    m.box([x, 0.088, 0.4], [0.346, 0.142, 3.35], iron);
    for (let j = 0; j < 21; j++) m.box([x, 0.17, -1.179 + j * 0.159], [0.31, 0.034, 0.152], j % 3 ? wood : "#94613b");
    for (const z of [-1.12, 0.515, 1.988]) {
      m.rod([x, -0.038, z], [x, 0.395, z], 0.059, iron);
      lit.box([x, 0.39, z], [0.092, 0.048, 0.092], z === 1.988 ? "#89daf0" : warm);
    }
    for (const z of [-0.58, 0.128, 1.214, 1.801]) {
      for (const dx of [-0.116, 0.116]) {
        m.box([x + dx, 0.207, z], [0.042, 0.057, 0.044], steel);
        m.box([x + dx, 0.24, z], [0.04, 0.023, 0.109], steel);
      }
    }
    signs.upright([i * 256, 256, 256, 256], [x, 0.23, 2.076], 0.231, 0.231);
  }
  return block;
}

// Build in boat-local coordinates, then combine all five boats into one moving group.
function boat(shore: Block, fleet: Block, x: number, z: number, yaw: number, scale: number, stripe: string, sail: boolean, passengers = false) {
  // Broken reflections stay on the water while the hulls bob.
  for (const direction of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const u = x + direction * scale * (0.32 + 0.08 * Math.sin(i * 3.7));
      const v = z + scale * (0.64 - 0.3 * i);
      shore.lit.box([u, 0.019, v], [scale * (i % 2 ? 0.218 : 0.127), 0.004, 0.014],
        i % 2 ? "#163446" : "#204358");
    }
  }
  const hull = new Block();
  const { masonry: m, lit } = hull;
  m.box([0, 0.108, 0], [0.428, 0.182, 1.12], white);
  m.box([0, 0.205, 0], [0.442, 0.036, 1.139], wood);
  m.box([0, 0.117, 0], [0.438, 0.059, 1.13], stripe);
  const bow = new THREE.Shape();
  bow.moveTo(-0.214, 0);
  bow.lineTo(0, 0.392);
  bow.lineTo(0.214, 0);
  bow.closePath();
  const nose = new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, 0.017, -0.56);
  m.add(new THREE.ExtrudeGeometry(bow, { depth: 0.198, bevelEnabled: false }), white, nose);
  m.box([0, 0.308, 0.074], [0.331, 0.182, 0.413], "#1c435c");
  m.box([0, 0.416, 0.074], [0.36, 0.045, 0.441], white);
  m.box([0, 0.27, 0.478], [0.338, 0.098, 0.093], stripe);
  for (const s of [-1, 1]) {
    m.box([s * 0.168, 0.314, 0.093], [0.022, 0.172, 0.03], steel);
    m.rod([s * 0.2, 0.294, -0.52], [s * 0.2, 0.294, 0.469], 0.009, steel);
    for (const v of [-0.52, 0, 0.469]) m.rod([s * 0.2, 0.218, v], [s * 0.2, 0.294, v], 0.011, steel);
    lit.bud([s * 0.196, 0.299, 0.482], [0.031, 0.029, 0.031], s > 0 ? "#67dcb2" : "#ff7462");
    if (passengers) {
      m.rod([s * 0.104, 0.219, 0.36], [s * 0.104, 0.435, 0.36], 0.056, s > 0 ? white : "#459dd4");
      m.bud([s * 0.104, 0.481, 0.36], [0.054, 0.061, 0.054], "#c78f68");
    }
  }
  if (sail) {
    m.rod([0, 0.219, -0.194], [0, 1.597, -0.194], 0.015, steel);
    m.rod([0, 1.484, -0.194], [0, 0.21, -0.898], 0.008, steel);
    m.rod([0, 0.57, -0.194], [-0.201, 0.57, 0.539], 0.016, steel);
    const edge = (h: number): Point => [-0.19 * (1 - h), 0.587 + h * 0.917, -0.19 + 0.699 * (1 - h)];
    const mast = (h: number): Point => [0, 0.587 + h * 0.917, -0.19];
    for (const [a, b] of [[0, 0.13], [0.13, 0.212], [0.212, 1]]) {
      const color = a === 0.13 ? stripe : "#f0e7cf";
      m.quad(color, mast(a), edge(a), edge(b), mast(b));
      m.quad(color, edge(a), mast(a), mast(b), edge(b));
    }
  }
  const transform = new THREE.Matrix4().makeRotationY(yaw)
    .scale(new THREE.Vector3(scale, scale, scale)).setPosition(x, 0.03, z);
  // Preserve each surface's vertex colours when combining the fleet.
  fleet.masonry.add(m.build(), white, transform, true);
  fleet.lit.add(lit.build(), white, transform, true);
}

function boats(shore: Block) {
  const fleet = new Block();
  boat(shore, fleet, -2.3, 0.18, 0.08, 0.72, "#c64732", true);
  boat(shore, fleet, -1.1, 1.3, -0.06, 0.58, "#186d87", false);
  boat(shore, fleet, 0.58, 0.42, 0.12, 0.76, "#2265a2", true, true);
  boat(shore, fleet, 1.2, 1.48, -0.09, 0.6, "#be522e", false);
  boat(shore, fleet, 2.35, 0.22, 0.05, 0.66, "#168780", true);
  fleet.masonry.rod([2.72, 0, 2.1], [2.72, 0.58, 2.1], 0.024, steel);
  fleet.lit.bud([2.72, 0.123, 2.1], [0.119, 0.157, 0.119], "#ed573b");
  for (const angle of [0, Math.PI]) {
    fleet.signs.upright([768, 256, 256, 256], [2.841, 0.494, 2.1], 0.243, 0.178, angle);
  }
  return fleet.build();
}

const shore = marina();
const fleet = boats(shore);
const docks = shore.build();

export default function Harbourfront({ reducedMotion }: { reducedMotion: boolean }) {
  const moving = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (moving.current) moving.current.position.y = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.75) * 0.025;
  });
  return (
    <group>
      <BlockModel model={docks} texturePath="/harbourfront.svg" />
      <group ref={moving}>
        <BlockModel model={fleet} texturePath="/harbourfront.svg" />
      </group>
    </group>
  );
}
