/** Shared toon materials and canvas-drawn signs. */
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';

const ramp = new THREE.DataTexture(new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;

const cache = new Map<string, THREE.MeshToonMaterial>();
export function toon(color: string, glow = 0) {
  const key = `${color}-${glow}`;
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: ramp, emissive: color, emissiveIntensity: glow });
    cache.set(key, m);
  }
  return m;
}

export const boxGeo = new THREE.BoxGeometry(1, 1, 1);
export const inkMat = new THREE.MeshBasicMaterial({ color: '#171820', side: THREE.BackSide });

type BlockProps = { at: [number, number, number]; size: [number, number, number]; color: string; glow?: number; ink?: boolean; rot?: number };
export function Block({ at, size, color, glow = 0, ink = true, rot = 0 }: BlockProps) {
  return (
    <group position={at} rotation-y={rot}>
      <mesh geometry={boxGeo} material={toon(color, glow)} scale={size} />
      {ink && <mesh geometry={boxGeo} material={inkMat} scale={[size[0] + 0.14, size[1] + 0.14, size[2] + 0.14]} />}
    </group>
  );
}

export function textTexture(lines: string[], bg: string, fg: string, w = 1024, h = 384) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(23,24,32,0.14)';
  for (let y = 0; y < h; y += 18)
    for (let x = (y / 18) % 2 ? 9 : 0; x < w; x += 18) { g.beginPath(); g.arc(x, y, 3.5 * (x / w), 0, 7); g.fill(); }
  g.strokeStyle = '#171820';
  g.lineWidth = 18;
  g.strokeRect(9, 9, w - 18, h - 18);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const size = Math.min(150, (h - 60) / (lines.length * 1.15));
  lines.forEach((line, i) => {
    let s = size;
    g.font = `${s}px Bangers, Impact, sans-serif`;
    const wide = g.measureText(line).width;
    if (wide > w - 90) s *= (w - 90) / wide;
    g.font = `${s}px Bangers, Impact, sans-serif`;
    g.fillStyle = fg;
    g.fillText(line, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.12);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

type SignProps = { text: string; at: [number, number, number]; width?: number; height?: number; bg?: string; fg?: string; rot?: number };
export function Sign({ text, at, width = 10, height = 3.75, bg = '#FFF2DE', fg = '#171820', rot = 0 }: SignProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => { void document.fonts.load('80px Bangers').then(() => setReady(true)); }, []);
  const map = useMemo(() => textTexture(text.split('|'), bg, fg, 1024, Math.round((1024 * height) / width)), [text, bg, fg, width, height, ready]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={at} rotation-y={rot}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={map} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}
