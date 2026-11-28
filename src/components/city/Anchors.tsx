/** Hook drones (the valid anchor points) and the highlight on the one you would grab. */
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { anchors } from '../../systems/cityLayout';
import { game } from '../../systems/game';

export function Anchors() {
  const rings = useRef<THREE.InstancedMesh>(null!);
  const hubs = useRef<THREE.InstancedMesh>(null!);
  const mark = useRef<THREE.Mesh>(null!);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    anchors.forEach((a, i) => {
      o.position.set(a.x, a.y, a.z);
      o.rotation.set(Math.PI / 2, 0, 0);
      o.updateMatrix();
      rings.current.setMatrixAt(i, o.matrix);
      o.position.y += 0.65;
      o.rotation.set(0, i, 0);
      o.updateMatrix();
      hubs.current.setMatrixAt(i, o.matrix);
    });
    for (const m of [rings.current, hubs.current]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
  }, []);
  useFrame(({ clock, camera }) => {
    const a = game.body.rope ? game.body.rope.anchor : game.hint;
    mark.current.visible = !!a;
    if (!a) return;
    mark.current.position.set(a.x, a.y, a.z);
    mark.current.quaternion.copy(camera.quaternion);
    mark.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 7) * 0.14);
  });
  return (
    <>
      <instancedMesh ref={rings} args={[undefined, undefined, anchors.length]}>
        <torusGeometry args={[0.8, 0.2, 6, 16]} />
        <meshBasicMaterial color="#FFD45C" />
      </instancedMesh>
      <instancedMesh ref={hubs} args={[undefined, undefined, anchors.length]}>
        <boxGeometry args={[2.2, 0.35, 0.6]} />
        <meshBasicMaterial color="#171820" />
      </instancedMesh>
      <mesh ref={mark} renderOrder={5}>
        <ringGeometry args={[1.5, 1.85, 4]} />
        <meshBasicMaterial color="#FFFFFF" depthTest={false} transparent />
      </mesh>
    </>
  );
}
