/** All towers in three instanced draw calls: toon walls with shader windows, ink outlines, roof trims. */
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { buildings } from '../../systems/cityLayout';
import { sky } from './Sky';
import { boxGeo, inkMat, toon } from './kit';

const vertexShader = /* glsl */ `
attribute vec3 aColor;
varying vec3 vColor; varying vec3 vWorld; varying vec3 vN; varying float vTop;
void main() {
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vColor = aColor; vWorld = w.xyz; vN = normal;
  vTop = (instanceMatrix * vec4(0.0, 0.5, 0.0, 1.0)).y;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const fragmentShader = /* glsl */ `
uniform vec3 uFog; uniform float uDusk; uniform float uTime;
varying vec3 vColor; varying vec3 vWorld; varying vec3 vN; varying float vTop;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  float light = vN.y > 0.5 ? 1.12 : (vN.z > 0.5 ? 0.92 : (vN.x > 0.5 ? 0.76 : 0.52));
  vec3 col = vColor * light;
  if (abs(vN.y) < 0.5 && vWorld.y < vTop - 1.1) {
    float u = abs(vN.x) > 0.5 ? vWorld.z : vWorld.x;
    vec2 cell = vec2(u / 1.7, vWorld.y / 2.2);
    vec2 f = fract(cell);
    float inside = step(0.22, f.x) * step(f.x, 0.78) * step(0.28, f.y) * step(f.y, 0.8);
    float r = hash(floor(cell) + floor(vWorld.xz / 17.0));
    float lit = step(0.72 - uDusk * 0.3, r + 0.02 * sin(uTime * 0.6 + r * 40.0));
    vec3 glass = mix(col * 0.45, vec3(1.0, 0.68, 0.2), lit);
    col = mix(col, glass, inside);
  }
  // Halftone dots on shaded faces.
  if (light < 0.8) {
    vec2 d = fract(gl_FragCoord.xy / 7.0) - 0.5;
    col *= 1.0 - 0.28 * step(length(d), 0.24);
  }
  col = mix(col * 0.55, col, smoothstep(0.0, 14.0, vWorld.y + 4.0));
  float fog = smoothstep(90.0, 300.0, distance(vWorld, cameraPosition));
  gl_FragColor = vec4(mix(col, uFog, fog), 1.0);
  #include <colorspace_fragment>
}`;

export function Buildings({ outlines }: { outlines: boolean }) {
  const walls = useRef<THREE.InstancedMesh>(null!);
  const ink = useRef<THREE.InstancedMesh>(null!);
  const trim = useRef<THREE.InstancedMesh>(null!);
  const { geo, material } = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const colors = new Float32Array(buildings.length * 3);
    buildings.forEach((b, i) => new THREE.Color(b.color).toArray(colors, i * 3));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { uFog: { value: sky.fog }, uDusk: { value: 0 }, uTime: { value: 0 } } });
    return { geo, material };
  }, []);

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const put = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, w: number, h: number, d: number) => {
      o.position.set(x, y, z);
      o.scale.set(w, h, d);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    };
    buildings.forEach((b, i) => {
      // Walls start below street level so nothing floats.
      put(walls.current, i, b.x, (b.top - 1) / 2, b.z, b.w, b.top + 1, b.d);
      if (ink.current) put(ink.current, i, b.x, (b.top - 1) / 2, b.z, b.w + 0.35, b.top + 1.2, b.d + 0.35);
      // Parapet strip along the far edge, just outside the walkable roof.
      put(trim.current, i, b.x, b.top + 0.2, b.z - b.d / 2 + 0.25, b.w, 0.4, 0.5);
    });
    for (const m of [walls.current, ink.current, trim.current]) if (m) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
  }, [outlines]);

  useFrame(({ clock }) => {
    material.uniforms.uDusk.value = sky.dusk;
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <group>
      <instancedMesh ref={walls} args={[geo, material, buildings.length]} />
      {outlines && <instancedMesh ref={ink} args={[boxGeo, inkMat, buildings.length]} />}
      <instancedMesh ref={trim} args={[boxGeo, toon('#FFF2DE'), buildings.length]} />
    </group>
  );
}
