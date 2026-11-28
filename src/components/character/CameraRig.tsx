/** Damped third-person camera with building avoidance, plus the cinematic intro move. */
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { clearFraction, inPit } from '../../systems/CollisionSystem';
import { game } from '../../systems/game';

const target = new THREE.Vector3(), want = new THREE.Vector3(), look = new THREE.Vector3(0, 24, 0);
// The approach stays over the low-rise corridor so no tower gets in the way.
const introFrom = new THREE.Vector3(12, 66, 150), introTo = new THREE.Vector3(10, 27, 17);

export function CameraRig() {
  const pull = useRef(1);
  useFrame(({ camera, clock }, raw) => {
    const dt = Math.min(raw, 0.05), s = useStore.getState(), b = game.body, cam = game.cam;
    if (s.phase === 'intro') {
      game.introTime += Math.min(raw, 0.5);
      const t = THREE.MathUtils.smootherstep(game.introTime / 9, 0, 1);
      camera.position.lerpVectors(introFrom, introTo, s.reduced ? 1 : t);
      camera.position.x += Math.sin(clock.elapsedTime * 0.25) * 1.5 * t;
      // Frame the hero beside the title card (above it on tall screens).
      const tall = innerWidth < innerHeight;
      look.set(b.p.x - (tall ? 0 : 6 * t), b.p.y + (tall ? 3 - 9 * t : 2) + (1 - t) * 6, b.p.z - (1 - t) * 40);
      camera.lookAt(look);
      return;
    }
    const speed = Math.hypot(b.v.x, b.v.z);
    // Swing the view behind the direction of travel unless the visitor is steering it.
    if (performance.now() / 1000 - cam.dragAt > 2.2 && speed > 5 && !s.panel) {
      const heading = Math.atan2(-b.v.x, -b.v.z);
      const diff = Math.atan2(Math.sin(heading - cam.yaw), Math.cos(heading - cam.yaw));
      const manualBack = !s.goal && Math.abs(diff) > 2.4;
      if (!manualBack) cam.yaw += diff * Math.min(1, dt * (s.goal ? 1.8 : 0.9));
    }
    const underground = b.p.y < 2 && inPit(b.p.x, b.p.z);
    const pitch = underground ? Math.max(cam.pitch, 0.75) : cam.pitch + (b.rope ? 0.06 : 0);
    const dist = cam.dist + Math.min(5, speed * 0.12);
    target.set(game.view.x, game.view.y + 2.1, game.view.z);
    if (s.panel && innerWidth > 800) {
      // Shift the framing so the hero stays visible beside the open panel.
      target.x += Math.cos(cam.yaw) * 5;
      target.z -= Math.sin(cam.yaw) * 5;
    }
    want.set(Math.sin(cam.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(cam.yaw) * Math.cos(pitch)).multiplyScalar(dist).add(target);
    const clear = underground ? 1 : Math.max(0.28, clearFraction(target, want));
    pull.current += (clear - pull.current) * Math.min(1, dt * (clear < pull.current ? 14 : 2.5));
    want.lerpVectors(target, want, pull.current);
    if (pull.current < 0.6) want.y += (0.6 - pull.current) * 9;
    camera.position.lerp(want, 1 - Math.exp(-dt * 7));
    look.lerp(target, 1 - Math.exp(-dt * 12));
    camera.lookAt(look);
    const p = camera as THREE.PerspectiveCamera;
    const fov = (innerWidth < innerHeight ? 72 : 55) + (s.reduced ? 0 : Math.min(9, speed * 0.22));
    if (Math.abs(p.fov - fov) > 0.05) { p.fov += (fov - p.fov) * Math.min(1, dt * 3); p.updateProjectionMatrix(); }
  });
  return null;
}
