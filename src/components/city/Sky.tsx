/** Sky dome that moves from afternoon to sunset as the route progresses. */
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { seeded } from '../../systems/cityLayout';
import { game } from '../../systems/game';

export const sky = { dusk: 0, fog: new THREE.Color('#BFD0F5') };
const day = { top: new THREE.Color('#315BCE'), low: new THREE.Color('#BFD0F5') };
const eve = { top: new THREE.Color('#2A1F5C'), low: new THREE.Color('#FF9A6B') };

export function Sky({ clouds }: { clouds: number }) {
  const dome = useRef<THREE.Group>(null!);
  const puffs = useRef<THREE.InstancedMesh>(null!);
  const drift = useRef<THREE.Group>(null!);
  const material = useMemo(
    () => new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uTop: { value: day.top.clone() }, uLow: { value: sky.fog }, uDusk: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 uTop; uniform vec3 uLow; uniform float uDusk; varying vec3 vP;
      void main(){
        float h = smoothstep(0.0, 0.65, vP.y);
        vec3 c = mix(uLow, uTop, h);
        vec2 d = fract(gl_FragCoord.xy / 11.0) - 0.5;
        c = mix(c, vec3(1.0, 0.86, 0.7), step(length(d), 0.3 * smoothstep(0.2, 0.9, vP.y)) * 0.09);
        float sun = distance(vP, normalize(vec3(-0.35, 0.42 - uDusk * 0.34, -1.0)));
        c = mix(c, vec3(1.0, 0.65, 0.2), step(sun, 0.115));
        c = mix(c, vec3(1.0, 0.8, 0.42), step(sun, 0.095));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    }),
    [],
  );

  useLayoutEffect(() => {
    const r = seeded(99), o = new THREE.Object3D();
    for (let i = 0; i < clouds * 4; i++) {
      if (i % 4 === 0) o.userData.c = [(r() - 0.5) * 420, 78 + r() * 45, 120 - r() * 1000];
      const [x, y, z] = o.userData.c;
      o.position.set(x + (i % 4) * 7 - 10, y + r() * 2.5, z + r() * 4);
      o.scale.set(6 + r() * 6, 2.5 + r() * 3, 4 + r() * 4);
      o.updateMatrix();
      puffs.current.setMatrixAt(i, o.matrix);
    }
    puffs.current.instanceMatrix.needsUpdate = true;
    puffs.current.computeBoundingSphere();
  }, [clouds]);

  useFrame(({ camera, scene, clock }) => {
    sky.dusk = Math.min(1, Math.max(0, -game.body.p.z / 690));
    sky.fog.lerpColors(day.low, eve.low, sky.dusk);
    material.uniforms.uTop.value.lerpColors(day.top, eve.top, sky.dusk);
    material.uniforms.uDusk.value = sky.dusk;
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(sky.fog);
    dome.current.position.copy(camera.position);
    drift.current.position.x = Math.sin(clock.elapsedTime * 0.02) * 30;
  });

  return (
    <>
      <group ref={dome}>
        <mesh material={material} renderOrder={-1}>
          <sphereGeometry args={[400, 24, 16]} />
        </mesh>
      </group>
      <group ref={drift}>
        <instancedMesh ref={puffs} args={[undefined, undefined, clouds * 4]}>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial color="#FFF2DE" fog={false} />
        </instancedMesh>
      </group>
    </>
  );
}
