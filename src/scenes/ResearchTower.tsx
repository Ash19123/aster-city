import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { Block, Sign, toon } from '../components/city/kit';
import { locations } from '../data/locations';

export function ResearchTower() {
  const docs = useRef<Group>(null!), holo = useRef<Group>(null!);
  const [x, y, z] = locations[1].pad;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    docs.current.rotation.y = t * 0.25;
    docs.current.children.forEach((c, i) => { c.position.y = 5 + Math.sin(t * 1.4 + i) * 1.2; });
    holo.current.rotation.y = -t * 0.6;
  });
  return (
    <group position={[x, y, z]}>
      <Sign text="RESEARCH TOWER" at={[0, -4, 10.3]} width={17} height={4} bg="#A88AE8" />
      {/* Observatory dome at the back corner. */}
      <mesh position={[5.5, 0, -5.5]} material={toon('#FFF2DE')}><sphereGeometry args={[4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <group position={[5.5, 3.4, -5.5]} rotation={[0.7, 0.5, 0]}><Block at={[0, 1.6, 0]} size={[0.9, 4, 0.9]} color="#315BCE" /></group>
      {/* Laboratory bench with flasks. */}
      <Block at={[-6.5, 0.8, 1]} size={[2, 0.3, 7]} color="#18233F" />
      {[-1.5, 0.8, 3].map((o, i) => (
        <mesh key={o} position={[-6.5, 1.6, o]} material={toon(['#F04444', '#FFD45C', '#A88AE8'][i], 0.5)}><coneGeometry args={[0.55, 1.3, 10]} /></mesh>
      ))}
      <group ref={holo} position={[-5, 5, -5]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[i * 1.05, i * 0.6, 0]}><torusGeometry args={[2.2, 0.07, 6, 36]} /><meshBasicMaterial color="#A88AE8" /></mesh>
        ))}
        <mesh><icosahedronGeometry args={[1, 1]} /><meshBasicMaterial color="#FFF2DE" wireframe /></mesh>
      </group>
      <group ref={docs}>
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          return <Block key={i} at={[Math.cos(a) * 12.5, 5, Math.sin(a) * 12.5]} size={[1.5, 2, 0.08]} color="#FFF2DE" glow={0.35} rot={-a} />;
        })}
      </group>
    </group>
  );
}
