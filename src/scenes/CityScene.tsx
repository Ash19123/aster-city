import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import { Vector3 } from 'three';
import { Hero } from '../components/character/Hero';
import { CameraRig } from '../components/character/CameraRig';
import { Anchors } from '../components/city/Anchors';
import { Buildings } from '../components/city/Buildings';
import { Beacons, Emblems, RooftopNames } from '../components/city/Discoveries';
import { Surroundings } from '../components/city/Environment';
import { Sky } from '../components/city/Sky';
import { locations } from '../data/locations';
import { isPaused, isTouch, useStore } from '../store/useStore';
import { anchors, type Vec } from '../systems/cityLayout';
import { game } from '../systems/game';
import { bestAnchor, byId, hook, openPanel, respawn } from '../systems/InteractionSystem';
import { autoStep } from '../systems/MovementController';
import { DT, canAttach, needsRespawn, step } from '../systems/SwingPhysics';
import { InventorWorkshop } from './InventorWorkshop';
import { AchievementHall, Portal, SkillVault } from './Landmarks';
import { ResearchTower } from './ResearchTower';
import { ContactRooftop, RooftopScene } from './RooftopScene';
import { UndergroundNetwork } from './UndergroundNetwork';

/** Runs the fixed-step simulation and publishes the few facts the interface needs. */
function Driver() {
  const acc = useRef(0), tick = useRef(0);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    let s = useStore.getState();
    if (s.phase !== 'city' || isPaused(s)) { Object.assign(game.view, game.body.p); return; }
    const k = game.keys;
    const turn = Number(k.has('KeyA') || k.has('ArrowLeft')) - Number(k.has('KeyD') || k.has('ArrowRight')) - game.stick.x;
    if (turn) { game.cam.yaw += turn * 1.7 * dt; game.cam.dragAt = performance.now() / 1000 - 1.6; }
    const fwd = Number(k.has('KeyW') || k.has('ArrowUp')) - Number(k.has('KeyS') || k.has('ArrowDown')) + game.stick.y;
    const side = -turn * 0.35;
    const sin = Math.sin(game.cam.yaw), cos = Math.cos(game.cam.yaw);
    let x = -sin * fwd + cos * side * Math.abs(fwd), z = -cos * fwd - sin * side * Math.abs(fwd);
    const len = Math.hypot(x, z);
    if (len > 1) { x /= len; z /= len; }

    acc.current += dt;
    while (acc.current >= DT) {
      acc.current -= DT;
      s = useStore.getState();
      if (s.goal) {
        const goal = byId(s.goal);
        if (autoStep(game.body, game.pilot, goal)) {
          s.set({ goal: null, current: goal.id, near: goal.id });
          if (s.openOnArrive) openPanel(goal.id);
        }
      } else step(game.body, { x, z });
      if (needsRespawn(game.body)) respawn();
    }

    // Blend toward the newest step so motion stays smooth on any refresh rate.
    const { p, prev } = game.body, blend = acc.current / DT;
    game.view.x = prev.x + (p.x - prev.x) * blend;
    game.view.y = prev.y + (p.y - prev.y) * blend;
    game.view.z = prev.z + (p.z - prev.z) * blend;

    s = useStore.getState();
    const near = locations.find((l) => Math.hypot(p.x - l.pad[0], p.z - l.pad[2]) < 9 && Math.abs(p.y - l.pad[1]) < 5)?.id ?? null;
    if (near !== s.near) s.set(near ? { near, current: near } : { near });
    if (++tick.current % 6 === 0) {
      game.hint = s.goal ? null : bestAnchor();
      const roped = !!game.body.rope, canHook = !!game.hint;
      if (roped !== s.roped || canHook !== s.canHook) s.set({ roped, canHook });
    }
  });
  return null;
}

const projected = new Vector3();

/** Left click on open sky or buildings: grab the hook point nearest the cursor. */
function ClickToHook({ handler }: { handler: React.RefObject<((e: MouseEvent) => void) | null> }) {
  const { camera, size, gl } = useThree();
  handler.current = (e) => {
    const s = useStore.getState();
    if (e.button !== 0 || s.phase !== 'city' || isPaused(s) || isTouch()) return;
    const rect = gl.domElement.getBoundingClientRect();
    let best: Vec | null = null, d = 140;
    for (const a of anchors) {
      if (!canAttach(game.body, a)) continue;
      projected.set(a.x, a.y, a.z).project(camera);
      if (projected.z > 1) continue;
      const dd = Math.hypot(((projected.x + 1) / 2) * size.width - (e.clientX - rect.left), ((1 - projected.y) / 2) * size.height - (e.clientY - rect.top));
      if (dd < d) { d = dd; best = a; }
    }
    if (best) hook(best); else hook();
  };
  return null;
}

export default function CityScene() {
  const low = isTouch() || (navigator.hardwareConcurrency ?? 8) <= 4;
  const missed = useRef<((e: MouseEvent) => void) | null>(null);
  const hidden = useStore((s) => s.view !== 'city');
  return (
    <Canvas
      className="!fixed !inset-0 touch-none"
      aria-label="Interactive 3D view of Aster City. All content is also available from the menu and the classic view."
      dpr={low ? [1, 1.25] : [1, 1.75]}
      gl={{ antialias: !low, powerPreference: 'high-performance' }}
      camera={{ fov: 55, near: 0.5, far: 900, position: [75, 72, 135] }}
      frameloop={hidden ? 'never' : 'always'}
      onPointerMissed={(e) => missed.current?.(e)}
    >
      <fog attach="fog" args={['#BFD0F5', 90, 300]} />
      <hemisphereLight args={['#FFF2DE', '#315BCE', 1.5]} />
      <directionalLight position={[30, 60, 40]} intensity={1.7} color="#FFE7C2" />
      <Driver />
      <Sky clouds={low ? 14 : 34} />
      <Buildings outlines={!low} />
      <Surroundings low={low} />
      <Anchors />
      <Beacons />
      <Emblems />
      <RooftopNames />
      <RooftopScene />
      <ResearchTower />
      <InventorWorkshop />
      <UndergroundNetwork />
      <SkillVault />
      <AchievementHall />
      <Portal />
      <ContactRooftop />
      <Hero />
      <CameraRig />
      <ClickToHook handler={missed} />
    </Canvas>
  );
}
