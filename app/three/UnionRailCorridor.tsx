"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TransitPanels, UnionArtwork } from "./UnionArtwork";

type Vec3 = [number, number, number];

type BoxInstance = {
  position: Vec3;
  scale: Vec3;
  rotationY?: number;
};

const TRACK_Z = [-0.58, 0.58] as const;
const CENTERLINE_CONTROLS: Vec3[] = [
  [3.55, 0, 0],
  [4.85, 0, 0.08],
  [9, 0, -0.05],
  [13.5, 0, -0.7],
  [22.5, 0, -1.8],
  [33, 0, -2.45],
  [40.5, 0, -2.85],
];

const COLORS = {
  ballast: "#354149",
  ballastEdge: "#222d35",
  bridge: "#273640",
  bridgeDark: "#121d25",
  bridgeSteel: "#50616b",
  rightOfWay: "#111a20",
  fence: "#607783",
  rail: "#a5b2b8",
  sleeper: "#55524b",
  sleeperEdge: "#292d30",
  blue: "#40c8ff",
  blueDeep: "#0877b9",
  signalRed: "#ff665d",
  signalGreen: "#62f1b0",
  trainDark: "#101d27",
};

const PORTAL_COLUMNS: BoxInstance[] = [-1.12, 0, 1.12].map((z) => ({
  position: [0.27, 0.96, z],
  scale: [0.78, 1.32, 0.16],
}));

const SIGNAL_STEEL: BoxInstance[] = [
  { position: [0, 1.22, -1.12], scale: [0.1, 1.45, 0.1] },
  { position: [0, 1.22, 1.12], scale: [0.1, 1.45, 0.1] },
  { position: [0, 1.9, 0], scale: [0.1, 0.1, 2.34] },
];

const SIGNAL_HOUSINGS: BoxInstance[] = TRACK_Z.map((trackZ) => ({
  position: [0.06, 1.7, trackZ],
  scale: [0.1, 0.34, 0.28],
}));

function makeCenterline() {
  return new THREE.CatmullRomCurve3(
    CENTERLINE_CONTROLS.map((point) => new THREE.Vector3(...point)),
    false,
    "centripetal",
  );
}

function sampleOffset(
  centerline: THREE.CatmullRomCurve3,
  progress: number,
  offset: number,
  target = new THREE.Vector3(),
  tangentTarget = new THREE.Vector3(),
) {
  centerline.getPointAt(progress, target);
  centerline.getTangentAt(progress, tangentTarget).normalize();
  target.x -= tangentTarget.z * offset;
  target.z += tangentTarget.x * offset;
  return target;
}

function makeOffsetCurve(
  centerline: THREE.CatmullRomCurve3,
  offset: number,
  y: number,
  samples = 48,
) {
  const points = Array.from({ length: samples + 1 }, (_, index) => {
    const point = sampleOffset(centerline, index / samples, offset);
    point.y = y;
    return point;
  });
  return new THREE.CatmullRomCurve3(points, false, "centripetal");
}

function makeCurveBoxes({
  centerline,
  offset,
  y,
  height,
  width,
  segments = 42,
}: {
  centerline: THREE.CatmullRomCurve3;
  offset: number;
  y: number;
  height: number;
  width: number;
  segments?: number;
}) {
  const boxes: BoxInstance[] = [];
  for (let index = 0; index < segments; index += 1) {
    const start = sampleOffset(centerline, index / segments, offset);
    const end = sampleOffset(centerline, (index + 1) / segments, offset);
    const deltaX = end.x - start.x;
    const deltaZ = end.z - start.z;
    boxes.push({
      position: [(start.x + end.x) * 0.5, y, (start.z + end.z) * 0.5],
      scale: [Math.hypot(deltaX, deltaZ) + 0.035, height, width],
      rotationY: -Math.atan2(deltaZ, deltaX),
    });
  }
  return boxes;
}

function BoxInstances({
  items,
  color,
  emissive,
  emissiveIntensity = 0,
  metalness = 0.15,
  roughness = 0.68,
}: {
  items: BoxInstance[];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const helper = new THREE.Object3D();

    items.forEach((item, index) => {
      helper.position.set(...item.position);
      helper.rotation.set(0, item.rotationY ?? 0, 0);
      helper.scale.set(...item.scale);
      helper.updateMatrix();
      mesh.current?.setMatrixAt(index, helper.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [items]);

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, items.length]}
      raycast={() => undefined}
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={metalness}
        roughness={roughness}
      />
    </instancedMesh>
  );
}

function BridgeDeck({ centerline }: { centerline: THREE.CatmullRomCurve3 }) {
  const assets = useMemo(() => {
    const rightOfWay = makeCurveBoxes({
      centerline,
      offset: 0,
      y: 0.095,
      height: 0.19,
      width: 2.8,
    });
    const deck = makeCurveBoxes({
      centerline,
      offset: 0,
      y: 0.315,
      height: 0.22,
      width: 2.34,
    });
    const ballast = TRACK_Z.flatMap((trackZ) =>
      makeCurveBoxes({
        centerline,
        offset: trackZ,
        y: 0.432,
        height: 0.075,
        width: 0.94,
      }),
    );
    const edgeWebs = [-1.18, 1.18].flatMap((offset) =>
      makeCurveBoxes({
        centerline,
        offset,
        y: 0.28,
        height: 0.34,
        width: 0.1,
      }),
    );
    const edgeFlanges = [-1.18, 1.18].flatMap((offset) =>
      makeCurveBoxes({
        centerline,
        offset,
        y: 0.465,
        height: 0.055,
        width: 0.16,
      }),
    );

    const sleeperCount = 56;
    const sleepers: BoxInstance[] = TRACK_Z.flatMap((trackZ) =>
      Array.from({ length: sleeperCount + 1 }, (_, index) => {
        const progress = index / sleeperCount;
        const point = sampleOffset(centerline, progress, trackZ);
        const tangent = centerline.getTangentAt(progress);
        return {
          position: [point.x, 0.456, point.z] as Vec3,
          scale: [0.105, 0.055, 0.88] as Vec3,
          rotationY: -Math.atan2(tangent.z, tangent.x),
        };
      }),
    );

    // Pair piers on either side of the x=15, x=24, and x=32 streets so the
    // elevated trains span the live traffic lanes instead of landing in them.
    const pierProgress = [0.107, 0.189, 0.352, 0.433, 0.595, 0.649, 0.838, 0.919];
    const pierColumns: BoxInstance[] = [];
    const pierCaps: BoxInstance[] = [];
    pierProgress.forEach((progress) => {
      const point = centerline.getPointAt(progress);
      const tangent = centerline.getTangentAt(progress);
      const rotationY = -Math.atan2(tangent.z, tangent.x);
      [-0.96, 0.96].forEach((offset) => {
        const columnPoint = sampleOffset(centerline, progress, offset);
        pierColumns.push({
          position: [columnPoint.x, 0.125, columnPoint.z],
          scale: [0.24, 0.25, 0.24],
          rotationY,
        });
      });
      pierCaps.push({
        position: [point.x, 0.255, point.z],
        scale: [0.34, 0.12, 2.16],
        rotationY,
      });
    });

    const guardPosts: BoxInstance[] = [];
    for (let index = 1; index <= 15; index += 1) {
      const progress = index / 16;
      [-1.17, 1.17].forEach((offset) => {
        const point = sampleOffset(centerline, progress, offset);
        guardPosts.push({
          position: [point.x, 0.67, point.z],
          scale: [0.055, 0.48, 0.055],
        });
      });
    }

    const perimeterFencePosts: BoxInstance[] = [];
    for (let index = 0; index <= 28; index += 1) {
      const progress = index / 28;
      const tangent = centerline.getTangentAt(progress);
      [-1.38, 1.38].forEach((offset) => {
        const point = sampleOffset(centerline, progress, offset);
        perimeterFencePosts.push({
          position: [point.x, 0.56, point.z],
          rotationY: -Math.atan2(tangent.z, tangent.x),
          scale: [0.055, 0.92, 0.055],
        });
      });
    }

    const perimeterFenceRails = [-1.38, 1.38].flatMap((offset) =>
      [0.3, 0.61, 0.93].flatMap((y) =>
        makeCurveBoxes({
          centerline,
          offset,
          y,
          height: 0.028,
          width: 0.028,
        }),
      ),
    );

    const boundaryCurbs = [-1.38, 1.38].flatMap((offset) =>
      makeCurveBoxes({
        centerline,
        offset,
        y: 0.16,
        height: 0.22,
        width: 0.12,
      }),
    );

    const railCurves = TRACK_Z.flatMap((trackZ) =>
      [-0.19, 0.19].map((railOffset) => ({
        support: makeOffsetCurve(centerline, trackZ + railOffset, 0.47),
        rail: makeOffsetCurve(centerline, trackZ + railOffset, 0.508),
      })),
    );
    const guardCurves = [-1.17, 1.17].flatMap((offset) =>
      [0.62, 0.81].map((y) => makeOffsetCurve(centerline, offset, y)),
    );
    const edgeGlowCurves = [-1.176, 1.176].map((offset) =>
      makeOffsetCurve(centerline, offset, 0.505),
    );

    return {
      ballast,
      boundaryCurbs,
      deck,
      edgeFlanges,
      edgeGlowCurves,
      edgeWebs,
      guardCurves,
      guardPosts,
      perimeterFencePosts,
      perimeterFenceRails,
      pierCaps,
      pierColumns,
      railCurves,
      rightOfWay,
      sleepers,
    };
  }, [centerline]);

  return (
    <group>
      <BoxInstances
        items={assets.rightOfWay}
        color={COLORS.rightOfWay}
        roughness={0.98}
      />
      <BoxInstances
        items={assets.boundaryCurbs}
        color={COLORS.bridgeDark}
        metalness={0.2}
        roughness={0.76}
      />
      <BoxInstances
        items={assets.perimeterFencePosts}
        color={COLORS.fence}
        metalness={0.72}
        roughness={0.38}
      />
      <BoxInstances
        items={assets.perimeterFenceRails}
        color={COLORS.fence}
        metalness={0.72}
        roughness={0.38}
      />
      <BoxInstances
        items={assets.deck}
        color={COLORS.bridge}
        metalness={0.28}
        roughness={0.68}
      />
      <BoxInstances
        items={assets.ballast}
        color={COLORS.ballast}
        roughness={0.94}
      />
      <BoxInstances
        items={assets.edgeWebs}
        color={COLORS.bridgeDark}
        metalness={0.45}
        roughness={0.52}
      />
      <BoxInstances
        items={assets.edgeFlanges}
        color={COLORS.bridgeSteel}
        metalness={0.72}
        roughness={0.34}
      />
      <BoxInstances
        items={assets.sleepers}
        color={COLORS.sleeper}
        metalness={0.16}
        roughness={0.88}
      />
      <BoxInstances
        items={assets.pierColumns}
        color={COLORS.bridgeDark}
        metalness={0.45}
        roughness={0.58}
      />
      <BoxInstances
        items={assets.pierCaps}
        color={COLORS.bridgeSteel}
        metalness={0.56}
        roughness={0.46}
      />
      <BoxInstances
        items={assets.guardPosts}
        color={COLORS.bridgeSteel}
        metalness={0.68}
        roughness={0.4}
      />

      {assets.railCurves.map(({ rail, support }, index) => (
        <group key={index}>
          <mesh raycast={() => undefined}>
            <tubeGeometry args={[support, 52, 0.047, 4, false]} />
            <meshStandardMaterial
              color={COLORS.ballastEdge}
              metalness={0.35}
              roughness={0.62}
            />
          </mesh>
          <mesh castShadow raycast={() => undefined}>
            <tubeGeometry args={[rail, 56, 0.035, 5, false]} />
            <meshStandardMaterial
              color={COLORS.rail}
              metalness={0.93}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {assets.guardCurves.map((curve, index) => (
        <mesh key={index} raycast={() => undefined}>
          <tubeGeometry args={[curve, 44, 0.018, 4, false]} />
          <meshStandardMaterial
            color={COLORS.bridgeSteel}
            metalness={0.82}
            roughness={0.32}
          />
        </mesh>
      ))}
      {assets.edgeGlowCurves.map((curve, index) => (
        <mesh key={index} raycast={() => undefined}>
          <tubeGeometry args={[curve, 40, 0.012, 3, false]} />
          <meshBasicMaterial
            color={COLORS.blue}
            opacity={0.52}
            toneMapped={false}
            transparent
          />
        </mesh>
      ))}
    </group>
  );
}

function StationPortal({ centerline }: { centerline: THREE.CatmullRomCurve3 }) {
  const placement = useMemo(() => {
    const point = centerline.getPointAt(0);
    const tangent = centerline.getTangentAt(0);
    return {
      position: [point.x, 0, point.z] as Vec3,
      rotationY: -Math.atan2(tangent.z, tangent.x),
    };
  }, [centerline]);

  return (
    <group position={placement.position} rotation-y={placement.rotationY}>
      <mesh
        castShadow
        position={[0.27, 1.5, 0]}
        raycast={() => undefined}
      >
        <boxGeometry args={[0.78, 0.25, 2.34]} />
        <meshStandardMaterial
          color={COLORS.bridgeSteel}
          metalness={0.34}
          roughness={0.58}
        />
      </mesh>
      <BoxInstances
        items={PORTAL_COLUMNS}
        color={COLORS.bridgeSteel}
        metalness={0.32}
        roughness={0.62}
      />
      <mesh position={[0.67, 1.34, 0]} raycast={() => undefined}>
        <boxGeometry args={[0.045, 0.08, 2.03]} />
        <meshBasicMaterial color={COLORS.blue} toneMapped={false} />
      </mesh>
      {TRACK_Z.map((trackZ) => (
        <group key={trackZ}>
          <mesh position={[0.675, 1.05, trackZ]} raycast={() => undefined}>
            <boxGeometry args={[0.035, 0.56, 0.78]} />
            <meshBasicMaterial
              blending={THREE.AdditiveBlending}
              color={COLORS.blueDeep}
              depthWrite={false}
              opacity={0.12}
              toneMapped={false}
              transparent
            />
          </mesh>
        </group>
      ))}
      <pointLight
        color={COLORS.blue}
        distance={2.8}
        intensity={0.9}
        position={[0.8, 1.1, 0]}
      />
    </group>
  );
}

function SignalGantry({
  centerline,
  progress,
  greenTrack,
}: {
  centerline: THREE.CatmullRomCurve3;
  progress: number;
  greenTrack: 0 | 1;
}) {
  const placement = useMemo(() => {
    const point = centerline.getPointAt(progress);
    const tangent = centerline.getTangentAt(progress);
    return {
      position: [point.x, 0, point.z] as Vec3,
      rotationY: -Math.atan2(tangent.z, tangent.x),
    };
  }, [centerline, progress]);

  return (
    <group position={placement.position} rotation-y={placement.rotationY}>
      <BoxInstances
        items={SIGNAL_STEEL}
        color={COLORS.bridgeSteel}
        metalness={0.78}
        roughness={0.32}
      />
      <BoxInstances
        items={SIGNAL_HOUSINGS}
        color={COLORS.trainDark}
        metalness={0.45}
        roughness={0.48}
      />
      {TRACK_Z.map((trackZ, trackIndex) => {
        const signalColor = trackIndex === greenTrack ? COLORS.signalGreen : COLORS.signalRed;
        return (
          <group key={trackZ} position={[0.06, 1.7, trackZ]}>
            <mesh
              position={[0.058, trackIndex === greenTrack ? -0.075 : 0.075, 0]}
              raycast={() => undefined}
              rotation-y={Math.PI / 2}
            >
              <circleGeometry args={[0.062, 12]} />
              <meshBasicMaterial color={signalColor} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// Each coach is one opaque mesh, including its roof, destination board,
// two decks of windows, bogies and coupler. Only the transforms animate.
const CAR_SPACING = 2.08;
const HALF_LENGTH = 0.963;
const HALF_WIDTH = 0.349;

function coachGeometry(front: boolean, rear: boolean) {
  const panels = new TransitPanels();
  const l = HALF_LENGTH;
  const w = HALF_WIDTH;
  const bottom = 0.641;
  const shoulder = 1.184;
  const roof = 1.254;
  const crown = 0.278;
  for (const side of [-1, 1]) {
    panels.upright([0, 0, 1024, 300], [0, (bottom + shoulder) / 2, side * w],
      2 * l, shoulder - bottom, side === 1 ? 0 : Math.PI);
    panels.quad([0, 300, 1024, 24],
      [-side * l, shoulder, side * w], [side * l, shoulder, side * w],
      [side * l, roof, side * crown], [-side * l, roof, side * crown]);

    const cab = side === 1 ? front : rear;
    const yaw = side * Math.PI / 2;
    if (cab) {
      panels.upright([front ? 0 : 256, 448, 256, 256],
        [side * l, (bottom + shoulder) / 2, 0], w * 2, shoulder - bottom, yaw);
    } else {
      panels.upright([2, 325, 14, 82], [side * l, (bottom + shoulder) / 2, 0], w * 2, shoulder - bottom, yaw);
      panels.upright([640, 448, 128, 256], [side * (l + 0.003), 0.903, 0], 0.265, 0.49, yaw);
    }
    panels.quad([0, 300, 1024, 22],
      [side * l, shoulder, side * w], [side * l, shoulder, -side * w],
      [side * l, roof, -side * crown], [side * l, roof, side * crown]);

    for (const bogie of [-0.62, 0.62]) {
      panels.wheel(bogie - 0.126, 0.622, side);
      panels.wheel(bogie + 0.126, 0.622, side);
      panels.upright([10, 291, 80, 9], [bogie, 0.632, side * 0.217],
        0.432, 0.09, side === 1 ? 0 : Math.PI);
    }
  }
  panels.quad([0, 300, 1024, 148], [-l, roof, crown], [l, roof, crown],
    [l, roof, -crown], [-l, roof, -crown]);
  panels.quad([10, 291, 80, 9], [-l, bottom, -w], [l, bottom, -w],
    [l, bottom, w], [-l, bottom, w]);
  if (!rear) {
    panels.quad([2, 326, 14, 85], [-CAR_SPACING + l, 0.719, 0.112], [-l, 0.719, 0.112],
      [-l, 0.719, -0.112], [-CAR_SPACING + l, 0.719, -0.112]);
  }
  return panels.build();
}

const coaches = [coachGeometry(true, false), coachGeometry(false, false), coachGeometry(false, true)];

function RailTrain({
  centerline,
  active,
  reducedMotion,
}: {
  centerline: THREE.CatmullRomCurve3;
  active: boolean;
  reducedMotion: boolean;
}) {
  const train = useRef<THREE.Group>(null);
  const route = useMemo(() => {
    const length = centerline.getLength();
    const count = 160;
    const spacing = count * CAR_SPACING / length;
    const samples = Array.from({ length: count + 1 }, (_, i) => {
      const point = sampleOffset(centerline, i / count, TRACK_Z[0]);
      const tangent = centerline.getTangentAt(i / count);
      return { x: point.x, z: point.z, yaw: -Math.atan2(tangent.z, tangent.x) };
    });
    return { count, spacing, samples };
  }, [centerline]);

  useFrame(({ clock }) => {
    const group = train.current;
    if (!group || !active) return;
    const time = reducedMotion ? 0 : clock.elapsedTime % 31;
    group.visible = time <= 23;
    if (!group.visible) return;

    const { count, samples, spacing } = route;
    // Extrapolate half a car at both ends so the nose starts inside Union.
    const head = reducedMotion ? count * 0.22 : (time / 23) * (count + spacing * coaches.length) - spacing / 2;
    for (let i = 0; i < group.children.length; i++) {
      const car = group.children[i];
      const cursor = head - i * spacing;
      car.visible = cursor >= -spacing / 2 && cursor < count + spacing / 2;
      if (!car.visible) continue;
      const index = THREE.MathUtils.clamp(Math.floor(cursor), 0, count - 1);
      const t = cursor - index;
      const a = samples[index];
      const b = samples[index + 1];
      car.position.set(THREE.MathUtils.lerp(a.x, b.x, t), 0, THREE.MathUtils.lerp(a.z, b.z, t));
      car.rotation.y = THREE.MathUtils.lerp(a.yaw, b.yaw, t);
    }
  });

  return (
    <group ref={train} visible={active}>
      {coaches.map((coach) => <UnionArtwork key={coach.uuid} geometry={coach} />)}
    </group>
  );
}

export default function UnionRailCorridor({
  active = true,
  reducedMotion,
}: {
  active?: boolean;
  reducedMotion: boolean;
}) {
  const centerline = useMemo(() => makeCenterline(), []);

  return (
    <group>
      <BridgeDeck centerline={centerline} />
      <StationPortal centerline={centerline} />
      <SignalGantry centerline={centerline} greenTrack={0} progress={0.17} />
      <SignalGantry centerline={centerline} greenTrack={1} progress={0.5} />
      <SignalGantry centerline={centerline} greenTrack={0} progress={0.82} />

      <RailTrain centerline={centerline} active={active} reducedMotion={reducedMotion} />
    </group>
  );
}
