import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group, Mesh } from 'three';
import { Block, Sign, toon } from '../components/city/kit';
import { locations } from '../data/locations';

export function InventorWorkshop() {
  const gears = useRef<Group>(null!), arm = useRef<Group>(null!), code = useRef<Group>(null!);
  const [x, y, z] = locations[2].pad;
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    gears.current.children.forEach((c, i) => { (c as Mesh).rotation.z += dt * (i % 2 ? -0.9 : 0.9); });
    arm.current.rotation.z = Math.sin(t) * 0.55;
    arm.current.rotation.y = Math.sin(t * 0.4);
    code.current.children.forEach((c, i) => { c.position.y = 3 + ((t * 0.8 + i * 1.7) % 7); });
  });
  return (
    <group position={[x, y, z]}>
      <Sign text="INVENTOR'S|WORKSHOP" at={[0, 6, -9.5]} width={12} height={5} bg="#FFD45C" />
      <group ref={gears} position={[-8.5, 3.5, -8]}>
        {[[0, 0, 2.4], [3.4, 1.8, 1.5]].map(([gx, gy, r], i) => (
          <mesh key={i} position={[gx, gy, 0]} material={toon(i ? '#F04444' : '#315BCE')}><torusGeometry args={[r, 0.55, 5, 9]} /></mesh>
        ))}
      </group>
      {/* Workbenches and glowing terminals. */}
      {[-5, 4].map((o) => (
        <group key={o} position={[8, 0, o]}>
          <Block at={[0, 1, 0]} size={[2.4, 0.3, 5]} color="#E8775A" />
          <Block at={[0.4, 2, 0]} size={[0.2, 1.6, 2.6]} color="#171820" />
          <Block at={[0.27, 2, 0]} size={[0.05, 1.3, 2.3]} color="#315BCE" glow={0.8} ink={false} />
        </group>
      ))}
      <group position={[-7.5, 0, 5]}>
        <Block at={[0, 0.5, 0]} size={[2, 1, 2]} color="#18233F" />
        <group ref={arm} position={[0, 1, 0]}>
          <Block at={[0, 1.6, 0]} size={[0.5, 3.2, 0.5]} color="#FFD45C" />
          <Block at={[0.8, 3.2, 0]} size={[2, 0.4, 0.4]} color="#FFD45C" />
          <Block at={[1.8, 2.8, 0]} size={[0.3, 0.8, 0.3]} color="#F04444" />
        </group>
      </group>
      <group ref={code}>
        {['{ }', '</>', 'def', '0101', '=>'].map((s, i) => <Sign key={s} text={s} at={[-8 + i * 4, 4, -11]} width={1.8} height={1.1} bg="#18233F" fg="#FFD45C" />)}
      </group>
    </group>
  );
}
