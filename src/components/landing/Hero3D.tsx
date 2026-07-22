'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Mesh } from 'three';

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function supportsWebGL() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

function BrandGem({ reducedMotion }: { reducedMotion: boolean }) {
  const meshRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion || !meshRef.current) return;
    meshRef.current.rotation.x += delta * 0.25;
    meshRef.current.rotation.y += delta * 0.35;
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={reducedMotion ? 0 : 0.6} floatIntensity={reducedMotion ? 0 : 1.2}>
      <mesh ref={meshRef} castShadow>
        <torusKnotGeometry args={[1, 0.32, 180, 32]} />
        <meshStandardMaterial
          color="#2563EB"
          emissive="#0D9488"
          emissiveIntensity={0.35}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
    </Float>
  );
}

/**
 * Client-only animated 3D hero centerpiece. Caps device pixel ratio for
 * performance, pauses motion under prefers-reduced-motion, and renders a
 * static gradient orb when WebGL is unavailable.
 */
export function Hero3D() {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);

  useEffect(() => {
    setWebgl(supportsWebGL());
  }, []);

  if (webgl === false) {
    return (
      <div
        data-testid="hero-3d-fallback"
        aria-hidden="true"
        className="h-full w-full rounded-full bg-brand-gradient opacity-80 blur-2xl"
      />
    );
  }

  return (
    <div data-testid="hero-3d" className="h-full w-full" aria-hidden="true">
      {webgl && (
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 5], fov: 45 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 3, 3]} intensity={1.1} />
          <pointLight position={[-3, -2, -2]} intensity={0.6} color="#22C55E" />
          <BrandGem reducedMotion={reducedMotion} />
          <Environment preset="city" />
        </Canvas>
      )}
    </div>
  );
}

export default Hero3D;
