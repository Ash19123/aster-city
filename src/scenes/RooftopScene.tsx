/** Central rooftop (About) and the sunset Contact rooftop. Props sit near the roof edges. */
import { useRef } from 'react';
import { Block, Sign, toon } from '../components/city/kit';
import { locations } from '../data/locations';
import { useStore } from '../store/useStore';
import { discover, toast } from '../systems/InteractionSystem';

function WaterTank({ at, onClick }: { at: [number, number, number]; onClick?: () => void }) {
  return (
    <group position={at} onClick={onClick && ((e) => { e.stopPropagation(); onClick(); })}>
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <Block key={`${x}${z}`} at={[x, 0.7, z]} size={[0.25, 1.4, 0.25]} color="#171820" ink={false} />))}
      <mesh position={[0, 2.8, 0]} material={toon('#E8775A')}><cylinderGeometry args={[1.7, 1.7, 2.8, 14]} /></mesh>
      <mesh position={[0, 4.8, 0]} material={toon('#18233F')}><coneGeometry args={[1.95, 1.3, 14]} /></mesh>
    </group>
  );
}

function Antenna({ at }: { at: [number, number, number] }) {
  return (
    <group position={at}>
      <Block at={[0, 3, 0]} size={[0.2, 6, 0.2]} color="#171820" ink={false} />
      {[3.5, 4.5, 5.5].map((y, i) => <Block key={y} at={[0, y, 0]} size={[2 - i * 0.5, 0.1, 0.1]} color="#FFF2DE" ink={false} />)}
      <Block at={[0, 6.2, 0]} size={[0.35, 0.35, 0.35]} color="#F04444" glow={1} />
    </group>
  );
}

export function RooftopScene() {
  const knocks = useRef(0);
  const [x, y, z] = locations[0].pad;
  return (
    <group position={[x, y, z]}>
      <WaterTank at={[-7, 0, -7]} onClick={() => {
        knocks.current += 1;
        if (knocks.current < 3) toast('KNOCK!', 'That tank sounds... hollow.');
        else { knocks.current = 0; useStore.getState().set({ secret: 'room' }); discover('room', 'A secret room behind the water tank!'); }
      }} />
      <Antenna at={[8, 0, -8]} />
      <Sign text="HI! I'M|AASRITHA" at={[0, 5.2, -9]} width={9} height={4} bg="#FFD45C" />
      <Sign text="WHAT IF?" at={[-9.9, 1.6, 2]} width={6} height={2} bg="#F04444" fg="#FFF2DE" rot={Math.PI / 2} />
      {/* Seating corner: bench, crate, mug and a laptop. */}
      <Block at={[6, 0.7, 3]} size={[1.4, 0.3, 4]} color="#315BCE" />
      <Block at={[6.8, 1.5, 3]} size={[0.25, 1.4, 4]} color="#315BCE" />
      <Block at={[3.8, 0.5, 5.6]} size={[1.5, 1, 1.5]} color="#E8775A" />
      <Block at={[3.8, 1.2, 5.6]} size={[0.4, 0.45, 0.4]} color="#FFF2DE" />
      <Block at={[6, 0.92, 2]} size={[0.9, 0.08, 1.2]} color="#171820" />
      {/* The secret journal, tucked behind the tank. */}
      <group onClick={(e) => { e.stopPropagation(); useStore.getState().set({ secret: 'journal' }); discover('journal', 'You found the rooftop journal.'); }}>
        <Block at={[-8.4, 0.3, -3.6]} size={[1.1, 0.4, 1.5]} color="#A88AE8" glow={0.4} />
      </group>
    </group>
  );
}

export function ContactRooftop() {
  const [x, y, z] = locations[7].pad;
  return (
    <group position={[x, y, z]}>
      <Sign text="LET'S BUILD|SOMETHING" at={[0, 5.4, -9]} width={11} height={4.5} bg="#F04444" fg="#FFF2DE" />
      {/* A rooftop mailbox with strings of lights. */}
      <Block at={[6, 1, -4]} size={[0.35, 2, 0.35]} color="#171820" />
      <Block at={[6, 2.5, -4]} size={[1.6, 1.2, 2.2]} color="#315BCE" />
      <Block at={[6.9, 3.1, -3.4]} size={[0.1, 1, 0.5]} color="#F04444" />
      {[-8, 8].map((px) => <Block key={px} at={[px, 2.5, 6]} size={[0.2, 5, 0.2]} color="#171820" />)}
      {Array.from({ length: 13 }, (_, i) => <Block key={i} at={[-7.4 + i * 1.23, 4.7 - Math.sin((i / 12) * Math.PI) * 1.1, 6]} size={[0.3, 0.3, 0.3]} color="#FFD45C" glow={1} ink={false} />)}
      <WaterTank at={[-7, 0, -7]} />
    </group>
  );
}
