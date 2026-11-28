/** Location beacons (clickable) and the five hidden gear-bug emblems. */
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { locations } from '../../data/locations';
import { useStore } from '../../store/useStore';
import { anchors } from '../../systems/cityLayout';
import { game } from '../../systems/game';
import { EMBLEMS, discover, openPanel, travelTo } from '../../systems/InteractionSystem';
import { Block, Sign } from './kit';

export function Beacons() {
  const ref = useRef<Group>(null!);
  useFrame(({ clock }) => {
    ref.current.children.forEach((c, i) => {
      const gem = c.children[0];
      gem.rotation.y = clock.elapsedTime * 1.6;
      gem.position.y = 8 + Math.sin(clock.elapsedTime * 2 + i) * 0.4;
    });
  });
  return (
    <group ref={ref}>
      {locations.map((l) => (
        <group key={l.id} position={l.pad}
          onClick={(e) => { e.stopPropagation(); if (useStore.getState().near === l.id) openPanel(l.id); else travelTo(l.id, true); }}
          onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = ''; }}>
          <mesh><octahedronGeometry args={[0.8]} /><meshBasicMaterial color={l.color} /></mesh>
          <mesh position={[0, 24, 0]}><cylinderGeometry args={[0.35, 1, 30, 10, 1, true]} /><meshBasicMaterial color={l.color} transparent opacity={0.22} depthWrite={false} /></mesh>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.1, 0]}><ringGeometry args={[2.6, 3.1, 32]} /><meshBasicMaterial color={l.color} /></mesh>
        </group>
      ))}
    </group>
  );
}

const spots: [number, number, number][] = [
  [-7, 23.5, 6],
  [anchors[2].x, anchors[2].y - 10, anchors[2].z],
  [-52, 3, -150],
  [28, -9.5, -290],
  [-14, 27.5, -606],
];

export function Emblems() {
  const found = useStore((s) => s.found);
  const ref = useRef<Group>(null!);
  useFrame(({ clock }) => {
    const p = game.body.p;
    ref.current.children.forEach((c) => {
      c.rotation.y = clock.elapsedTime * 2;
      const [x, y, z] = spots[c.userData.i];
      if (c.visible && Math.hypot(p.x - x, p.y + 1 - y, p.z - z) < 3.4) collect(c.userData.i);
    });
  });
  const collect = (i: number) => {
    const have = useStore.getState().found;
    if (have.includes(`emblem${i}`)) return;
    discover(`emblem${i}`, `Gear-bug emblem ${have.filter((f) => f.startsWith('emblem')).length + 1} of ${EMBLEMS}!`);
  };
  return (
    <group ref={ref}>
      {spots.map((s, i) => (
        <group key={i} position={s} userData={{ i }} visible={!found.includes(`emblem${i}`)} onClick={(e) => { e.stopPropagation(); collect(i); }}>
          <mesh><torusGeometry args={[0.65, 0.18, 5, 8]} /><meshBasicMaterial color="#FFD45C" /></mesh>
          <Block at={[0, 0, 0]} size={[0.55, 0.7, 0.3]} color="#F04444" glow={0.8} />
          {[-0.3, 0, 0.3].flatMap((y) => [-1, 1].map((s2) => <Block key={`${y}${s2}`} at={[s2 * 0.55, y, 0]} size={[0.55, 0.08, 0.08]} color="#171820" ink={false} />))}
        </group>
      ))}
    </group>
  );
}

export function RooftopNames() {
  return (
    <>
      {/* A pale deck on every landmark roof, so the hero and props stand out. */}
      {locations.filter((l) => l.pad[1] > 0).map((l) => (
        <group key={l.id} position={[l.pad[0], l.pad[1] + 0.02, l.pad[2]]}>
          <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[18, 18]} /><meshToonMaterial color="#D9C7B8" /></mesh>
          <gridHelper args={[18, 9, '#A99485', '#BCA797']} position={[0, 0.02, 0]} />
        </group>
      ))}
      {locations.filter((l) => l.id === 'contact' || l.id === 'about').map((l) => (
        <Sign key={l.id} text={l.name.toUpperCase()} at={[l.pad[0], l.pad[1] - 4, l.pad[2] + 10.3]} width={17} height={4} bg={l.color} fg="#FFF2DE" />
      ))}
    </>
  );
}
