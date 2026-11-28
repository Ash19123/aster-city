/** Original avatar: red inventor jacket, cobalt legs, cream scarf, goggles, spark insignia and a gadget pack. */
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { floorUnder } from '../../systems/CollisionSystem';
import { game } from '../../systems/game';
import { discover } from '../../systems/InteractionSystem';
import { Block, toon } from '../city/kit';

const up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), hand = new THREE.Vector3();

function Ball({ at, r, color, scale }: { at: [number, number, number]; r: number; color: string; scale?: [number, number, number] }) {
  return (
    <mesh position={at} material={toon(color)} scale={scale}>
      <sphereGeometry args={[r, 16, 12]} />
    </mesh>
  );
}

export function Hero() {
  const root = useRef<THREE.Group>(null!), lean = useRef<THREE.Group>(null!);
  const armL = useRef<THREE.Group>(null!), armR = useRef<THREE.Group>(null!);
  const legL = useRef<THREE.Group>(null!), legR = useRef<THREE.Group>(null!);
  const scarf = useRef<THREE.Group>(null!), rope = useRef<THREE.Mesh>(null!);
  const shadow = useRef<THREE.Mesh>(null!), bot = useRef<THREE.Group>(null!);
  const heading = useRef(game.cam.yaw), run = useRef(0);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05), b = game.body, t = clock.elapsedTime;
    const speed = Math.hypot(b.v.x, b.v.z);
    const at = game.view;
    root.current.position.set(at.x, at.y, at.z);
    if (speed > 1.2) {
      const want = Math.atan2(b.v.x, b.v.z);
      heading.current += Math.atan2(Math.sin(want - heading.current), Math.cos(want - heading.current)) * Math.min(1, dt * 9);
    }
    game.spin = Math.max(0, game.spin - dt * 1.4);
    root.current.rotation.y = heading.current + game.spin * Math.PI * 4;

    const k = Math.min(1, dt * 12);
    let aL = Math.sin(t * 2) * 0.06, aR = -aL, lL = 0, lR = 0, tilt = 0, spread = 0.12;
    if (b.rope) {
      aR = -2.85; aL = 0.7; lL = 0.55 - b.v.y * 0.02; lR = -0.25; tilt = THREE.MathUtils.clamp(-b.v.y * 0.025, -0.6, 0.6);
    } else if (!b.grounded) {
      aL = -1.2; aR = -1.4; spread = 0.9; lL = -0.5; lR = 0.7; tilt = THREE.MathUtils.clamp(speed * 0.012, 0, 0.5);
    } else if (speed > 0.8) {
      run.current += dt * speed * 1.1;
      lL = Math.sin(run.current) * 0.85; lR = -lL; aL = -lL * 0.8; aR = lL * 0.8; tilt = 0.18;
    } else if (Math.sin(t * 0.5) > 0.93) {
      aR = -2.4 + Math.sin(t * 12) * 0.3; // A little wave while idle.
    }
    const ease = (g: THREE.Group, x: number, z = 0) => { g.rotation.x += (x - g.rotation.x) * k; g.rotation.z += (z - g.rotation.z) * k; };
    ease(armL.current, aL, spread);
    ease(armR.current, aR, -spread);
    ease(legL.current, lL);
    ease(legR.current, lR);
    ease(lean.current, tilt);

    scarf.current.children.forEach((c, i) => {
      const flow = Math.min(1, speed / 18);
      c.position.set(Math.sin(t * 9 - i) * 0.06 * i * (0.3 + flow), 1.38 - i * 0.17 * (1 - flow) + Math.sin(t * 11 - i * 1.3) * 0.05 * flow, -0.34 - i * 0.24 * (0.25 + flow * 0.75));
    });

    rope.current.visible = !!b.rope;
    if (b.rope) {
      root.current.updateMatrixWorld(true);
      armR.current.localToWorld(hand.set(0, -0.62, 0));
      tmp.set(b.rope.anchor.x, b.rope.anchor.y, b.rope.anchor.z).sub(hand);
      const len = tmp.length();
      rope.current.position.copy(hand).addScaledVector(tmp, 0.5);
      rope.current.scale.set(1, len, 1);
      rope.current.quaternion.setFromUnitVectors(up, tmp.normalize());
    }
    const floor = floorUnder(at.x, at.y, at.z);
    shadow.current.position.set(at.x, floor + 0.06, at.z);
    shadow.current.scale.setScalar(Math.max(0.25, 1 - (at.y - floor) / 40));

    // Pip, the robot companion, trails behind the shoulder.
    tmp.set(at.x + Math.cos(heading.current) * 1.9, at.y + 2.5 + Math.sin(t * 3) * 0.18, at.z - Math.sin(heading.current) * 1.9);
    bot.current.position.lerp(tmp, Math.min(1, dt * 5));
    bot.current.rotation.y = heading.current;
  });

  return (
    <>
      <group ref={root}>
        <group ref={lean}>
          {([[legL, -0.19], [legR, 0.19]] as const).map(([ref, x]) => (
            <group key={x} ref={ref} position={[x, 0.78, 0]}>
              <Block at={[0, -0.3, 0]} size={[0.24, 0.6, 0.28]} color="#315BCE" />
              <Block at={[0, -0.66, 0.07]} size={[0.3, 0.2, 0.46]} color="#F04444" />
            </group>
          ))}
          <Block at={[0, 1.06, 0]} size={[0.7, 0.66, 0.42]} color="#F04444" />
          <Block at={[0, 0.78, 0]} size={[0.62, 0.14, 0.4]} color="#18233F" />
          {/* Spark insignia: curiosity. */}
          <mesh position={[0, 1.1, 0.23]} rotation-z={Math.PI / 4} material={toon('#FFD45C', 0.8)}><planeGeometry args={[0.2, 0.2]} /></mesh>
          <mesh position={[0, 1.1, 0.231]} material={toon('#FFF2DE', 0.8)}><circleGeometry args={[0.06, 12]} /></mesh>
          {/* Head, hair, bun and goggles. */}
          <Ball at={[0, 1.74, 0]} r={0.36} color="#B87455" />
          <Ball at={[0, 1.86, -0.07]} r={0.39} color="#171820" scale={[1.04, 0.92, 1]} />
          <Ball at={[0.1, 2.24, -0.2]} r={0.2} color="#171820" />
          <Ball at={[0, 1.58, -0.24]} r={0.26} color="#171820" />
          <Block at={[0, 1.98, 0.29]} size={[0.62, 0.1, 0.1]} color="#315BCE" ink={false} />
          {[-0.15, 0.15].map((x) => <Ball key={x} at={[x, 1.98, 0.35]} r={0.1} color="#FFD45C" scale={[1, 0.9, 0.5]} />)}
          {[-0.13, 0.13].map((x) => <Ball key={x} at={[x, 1.74, 0.34]} r={0.05} color="#171820" scale={[1, 1.35, 0.5]} />)}
          <Block at={[0, 1.42, 0]} size={[0.56, 0.16, 0.5]} color="#FFF2DE" />
          {/* Invention pack with antenna. */}
          <Block at={[0, 1.08, -0.38]} size={[0.5, 0.56, 0.3]} color="#A88AE8" />
          <Block at={[0.18, 1.55, -0.45]} size={[0.05, 0.4, 0.05]} color="#171820" ink={false} />
          <Ball at={[0.18, 1.8, -0.45]} r={0.08} color="#FFD45C" />
          {([[armL, 0.47], [armR, -0.47]] as const).map(([ref, x]) => (
            <group key={x} ref={ref} position={[x, 1.32, 0]}>
              <Block at={[0, -0.26, 0]} size={[0.19, 0.52, 0.22]} color="#FFF2DE" />
              <Block at={[0, -0.6, 0]} size={[0.22, 0.2, 0.26]} color="#315BCE" />
            </group>
          ))}
          <group ref={scarf}>
            {[0, 1, 2, 3, 4].map((i) => <Block key={i} at={[0, 1.4, -0.4]} size={[0.34 - i * 0.04, 0.13, 0.28]} color="#FFD45C" ink={false} />)}
          </group>
        </group>
      </group>
      <mesh ref={rope} visible={false}>
        <cylinderGeometry args={[0.07, 0.07, 1, 6]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.7, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <group ref={bot} onClick={(e) => { e.stopPropagation(); discover('pip', 'Pip says: "Another experiment. Another questionable amount of coffee."'); }}>
        <Block at={[0, 0, 0]} size={[0.55, 0.45, 0.45]} color="#FFF2DE" />
        <Block at={[0, 0.02, 0.24]} size={[0.38, 0.2, 0.04]} color="#171820" ink={false} />
        {[-0.09, 0.09].map((x) => <Block key={x} at={[x, 0.03, 0.27]} size={[0.08, 0.08, 0.02]} color="#FFD45C" glow={1} ink={false} />)}
        <Block at={[0, 0.34, 0]} size={[0.8, 0.05, 0.14]} color="#F04444" ink={false} />
      </group>
    </>
  );
}
