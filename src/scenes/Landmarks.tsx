/** Skill vault, achievement hall and the multiverse portal. */
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { Block, Sign, toon } from '../components/city/kit';
import { locations } from '../data/locations';
import { skills } from '../data/skills';

export function SkillVault() {
  const cards = useRef<Group>(null!);
  const [x, y, z] = locations[4].pad;
  useFrame(({ clock }) => {
    cards.current.children.forEach((c, i) => { c.position.y = 4 + Math.sin(clock.elapsedTime * 1.5 + i * 1.4) * 0.5; c.rotation.y = Math.sin(clock.elapsedTime * 0.7 + i) * 0.35; });
  });
  return (
    <group position={[x, y, z]}>
      <Sign text="SKILL ARSENAL" at={[0, 8.4, -9.5]} width={13} height={2.8} bg="#A88AE8" />
      <group ref={cards}>
        {skills.map((g, i) => <Sign key={g.group} text={g.group.toUpperCase().replace(' AND ', ' &|').replace('PROGRAMMING', 'PROGRAM-|MING')} at={[-7.2 + i * 4.8, 4, -8]} width={3.8} height={5} bg={g.color} fg={g.color === '#FFD45C' ? '#171820' : '#FFF2DE'} />)}
      </group>
      {/* Vault door. */}
      <mesh position={[-9.4, 4, 0]} rotation-y={Math.PI / 2} material={toon('#18233F')}><torusGeometry args={[3.4, 0.7, 8, 24]} /></mesh>
      {[0, 1, 2].map((i) => <group key={i} position={[-9.4, 4, 0]} rotation-x={(i * Math.PI) / 3}><Block at={[0, 0, 0]} size={[0.4, 5.6, 0.4]} color="#FFD45C" /></group>)}
    </group>
  );
}

function Trophy({ at }: { at: [number, number, number] }) {
  return (
    <group position={at}>
      <Block at={[0, 0.8, 0]} size={[2, 1.6, 2]} color="#18233F" />
      <mesh position={[0, 2.2, 0]} material={toon('#FFD45C', 0.4)}><cylinderGeometry args={[0.2, 0.55, 0.9, 10]} /></mesh>
      <mesh position={[0, 3.2, 0]} material={toon('#FFD45C', 0.4)}><cylinderGeometry args={[0.95, 0.35, 1.3, 14]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.95, 3.3, 0]} material={toon('#FFD45C', 0.4)}><torusGeometry args={[0.4, 0.1, 6, 14]} /></mesh>)}
    </group>
  );
}

export function AchievementHall() {
  const [x, y, z] = locations[5].pad;
  return (
    <group position={[x, y, z]}>
      <Sign text="ACHIEVEMENT HALL" at={[0, 9.6, -9]} width={14} height={2.8} bg="#FFD45C" />
      {[-8.5, -3.5, 3.5, 8.5].map((c) => <Block key={c} at={[c, 4, -9]} size={[1.2, 8, 1.2]} color="#FFF2DE" />)}
      <Block at={[0, 8.1, -9]} size={[19, 0.7, 2]} color="#E8775A" />
      <Trophy at={[0, 0, -6]} />
      <Trophy at={[-7.5, 0, -2]} />
      <Trophy at={[7.5, 0, -2]} />
    </group>
  );
}

export function Portal() {
  const rings = useRef<Group>(null!);
  const [x, y, z] = locations[6].pad;
  useFrame(({ clock }) => {
    rings.current.children.forEach((c, i) => { c.rotation.z = clock.elapsedTime * (i % 2 ? -0.5 : 0.35) * (1 + i * 0.25); });
  });
  return (
    <group position={[x, y, z]}>
      <group ref={rings} position={[0, 7.5, -8.5]}>
        {[['#F04444', 7], ['#FFD45C', 5.8], ['#315BCE', 4.6], ['#A88AE8', 3.4]].map(([c, r]) => (
          <mesh key={c}><torusGeometry args={[r as number, 0.42, 6, 9]} /><meshBasicMaterial color={c as string} /></mesh>
        ))}
        <mesh><circleGeometry args={[3, 9]} /><meshBasicMaterial color="#FFF2DE" transparent opacity={0.75} /></mesh>
      </group>
      <Sign text="TO BE|CONTINUED..." at={[-9.9, 2.2, 1]} width={7} height={3} bg="#18233F" fg="#FFD45C" rot={Math.PI / 2} />
    </group>
  );
}
