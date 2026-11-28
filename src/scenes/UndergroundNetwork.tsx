/** A sunken facility: dark walls, red warning lamps, a live network map and terminals. */
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Block, Sign } from '../components/city/kit';
import { PIT, seeded } from '../systems/cityLayout';

export function UndergroundNetwork() {
  const lamps = useRef<THREE.Group>(null!), packets = useRef<THREE.Group>(null!);
  const { nodes, edges, lines } = useMemo(() => {
    const r = seeded(5);
    const nodes = Array.from({ length: 12 }, () => new THREE.Vector3((r() - 0.5) * 24, -9.5 + r() * 7.5, -PIT.half + 0.4));
    const edges = nodes.flatMap((_, i) => [[i, (i + 1) % 12], [i, (i + 5) % 12]]);
    const lines = new THREE.BufferGeometry().setFromPoints(edges.flatMap(([a, b]) => [nodes[a], nodes[b]]));
    return { nodes, edges, lines };
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    lamps.current.children.forEach((c, i) => { c.scale.setScalar(0.7 + 0.5 * Math.max(0, Math.sin(t * 3 + i * 1.6))); });
    packets.current.children.forEach((c, i) => {
      const [a, b] = edges[(i * 3) % edges.length];
      c.position.lerpVectors(nodes[a], nodes[b], (t * 0.45 + i * 0.17) % 1);
    });
  });
  const h = PIT.half;
  return (
    <group position={[PIT.x, 0, PIT.z]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, PIT.floor + 0.02, 0]}><planeGeometry args={[h * 2, h * 2]} /><meshBasicMaterial color="#0E1530" /></mesh>
      <gridHelper args={[h * 2, 15, '#315BCE', '#25376F']} position={[0, PIT.floor + 0.06, 0]} />
      {[[0, -h - 0.5, h * 2 + 2, 1], [0, h + 0.5, h * 2 + 2, 1], [-h - 0.5, 0, 1, h * 2], [h + 0.5, 0, 1, h * 2]].map(([x, z, w, d], i) => (
        <group key={i}>
          <Block at={[x, PIT.floor / 2 - 0.05, z]} size={[w, -PIT.floor, d]} color="#18233F" ink={false} />
          <Block at={[x, 0.25, z]} size={[w, 0.5, d]} color="#F04444" glow={0.4} />
        </group>
      ))}
      <lineSegments geometry={lines}><lineBasicMaterial color="#A88AE8" /></lineSegments>
      {nodes.map((n, i) => <mesh key={i} position={n}><sphereGeometry args={[0.35, 8, 6]} /><meshBasicMaterial color="#FFF2DE" /></mesh>)}
      <group ref={packets}>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i}><sphereGeometry args={[0.22, 6, 5]} /><meshBasicMaterial color="#FFD45C" /></mesh>)}
      </group>
      <group ref={lamps}>
        {[-1, 1].flatMap((a) => [-1, 1].map((b) => (
          <mesh key={`${a}${b}`} position={[a * (h - 0.8), 1.2, b * (h - 0.8)]}><sphereGeometry args={[0.6, 10, 8]} /><meshBasicMaterial color="#F04444" /></mesh>
        )))}
      </group>
      {[-8, 8].map((x) => (
        <group key={x} position={[x, PIT.floor, -9]}>
          <Block at={[0, 1, 0]} size={[3.6, 0.3, 1.6]} color="#25376F" />
          <Block at={[0, 2.2, -0.3]} size={[2.8, 1.8, 0.2]} color="#171820" />
          <Sign text="> whoami|aasritha" at={[0, 2.2, -0.18]} width={2.6} height={1.6} bg="#0E1530" fg="#7CFFB2" />
        </group>
      ))}
      <Sign text="UNDERGROUND NETWORK" at={[0, 4, -h - 2]} width={18} height={3.4} bg="#315BCE" fg="#FFF2DE" />
    </group>
  );
}
