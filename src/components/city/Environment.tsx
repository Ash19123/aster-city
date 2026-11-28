/** Street level, traffic, the elevated railway, bridges, billboards and holograms. */
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { PIT, routeX, seeded } from '../../systems/cityLayout';
import { Block, Sign, boxGeo, toon } from './kit';

function Ground() {
  const x0 = PIT.x - PIT.half, x1 = PIT.x + PIT.half, z0 = PIT.z - PIT.half, z1 = PIT.z + PIT.half;
  // Four slabs around the pit opening.
  const slabs = [[-220, x0, -900, 200], [x1, 220, -900, 200], [x0, x1, -900, z0], [x0, x1, z1, 200]];
  return (
    <group>
      {slabs.map(([a, b, c, d], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[(a + b) / 2, 0, (c + d) / 2]} material={toon('#18233F')}>
          <planeGeometry args={[b - a, d - c]} />
        </mesh>
      ))}
      {Array.from({ length: 90 }, (_, i) => {
        const z = 50 - i * 9;
        if (Math.abs(z - PIT.z) < PIT.half + 4) return null;
        return <Block key={i} at={[routeX(z), 0.05, z]} size={[0.6, 0.08, 4]} color="#FFD45C" glow={0.5} ink={false} />;
      })}
    </group>
  );
}

function Traffic({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const cars = useRef(
    (() => {
      const r = seeded(31);
      return Array.from({ length: count }, (_, i) => ({ z: 40 - r() * 780, lane: i % 2 ? 4 : -4, speed: 6 + r() * 12, color: ['#F04444', '#FFD45C', '#FFF2DE', '#A88AE8'][i % 4] }));
    })(),
  );
  useEffect(() => {
    cars.current.forEach((c, i) => ref.current.setColorAt(i, new THREE.Color(c.color)));
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, []);
  const o = useRef(new THREE.Object3D());
  useFrame((_, dt) => {
    cars.current.forEach((c, i) => {
      c.z += Math.sign(c.lane) * c.speed * Math.min(dt, 0.1);
      if (c.z > 50) c.z = -750;
      if (c.z < -750) c.z = 50;
      const hidden = Math.abs(c.z - PIT.z) < PIT.half + 3;
      o.current.position.set(routeX(c.z) + c.lane, hidden ? -40 : 0.7, c.z);
      o.current.scale.set(1.8, 1.1, 3.4);
      o.current.updateMatrix();
      ref.current.setMatrixAt(i, o.current.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[boxGeo, undefined, count]} frustumCulled={false}>
      <meshBasicMaterial />
    </instancedMesh>
  );
}

function Railway() {
  const train = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => { train.current.position.z = 80 - ((clock.elapsedTime * 22) % 900); });
  return (
    <group>
      <Block at={[-61.5, 9, -350]} size={[4.5, 0.8, 840]} color="#6C55B8" />
      {Array.from({ length: 28 }, (_, i) => <Block key={i} at={[-61.5, 4.4, 55 - i * 30]} size={[1.2, 8.6, 1.2]} color="#18233F" />)}
      <group ref={train}>
        {[0, 1, 2, 3].map((i) => <Block key={i} at={[-61.5, 11.2, i * 9]} size={[3.4, 3.2, 8]} color={i ? '#FFF2DE' : '#F04444'} glow={0.25} />)}
      </group>
    </group>
  );
}

const ADS = [
  'BUILDING THINGS|BREAKING THINGS', 'PLOT TWIST:|IT WAS A PYTHON BUG', '404:|VILLAIN NOT FOUND',
  'ANOTHER EXPERIMENT.|MORE COFFEE.', 'RESEARCH PROGRESS:|STILL INVESTIGATING', 'WHAT IF?',
];

function Billboards() {
  const [n, setN] = useState(0);
  useEffect(() => { const t = setInterval(() => setN((v) => v + 1), 5000); return () => clearInterval(t); }, []);
  return (
    <>
      {[-48, -152, -352, -452, -648].map((z, i) => {
        const side = i % 2 ? -1 : 1, x = routeX(z) + side * 15;
        return (
          <group key={z}>
            <Block at={[x, 8, z - 0.5]} size={[1, 16, 0.8]} color="#171820" />
            <Sign text={ADS[(n + i) % ADS.length]} at={[x, 18, z]} width={14} height={6} bg={['#FFD45C', '#F04444', '#A88AE8'][i % 3]} rot={-side * 0.35} />
          </group>
        );
      })}
    </>
  );
}

function Holograms() {
  const ref = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    ref.current.children.forEach((c, i) => { c.position.y = 34 + Math.sin(clock.elapsedTime + i) * 1.5; c.rotation.y = clock.elapsedTime * 0.3 + i; });
  });
  return (
    <group ref={ref}>
      {[-70, -250, -430, -560].map((z, i) => (
        <mesh key={z} position={[routeX(z) + (i % 2 ? 28 : -28), 34, z]}>
          <torusKnotGeometry args={[2.6, 0.35, 48, 6, 2, 3 + i]} />
          <meshBasicMaterial color="#A88AE8" wireframe transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

export function Surroundings({ low }: { low: boolean }) {
  return (
    <>
      <Ground />
      <Traffic count={low ? 14 : 42} />
      <Railway />
      <Billboards />
      {!low && <Holograms />}
      {/* Footbridges high above the side streets. */}
      {[-130, -262, -540].map((z) => <Block key={z} at={[routeX(z) + 36, 22, z]} size={[30, 1, 3]} color="#E8775A" />)}
    </>
  );
}
