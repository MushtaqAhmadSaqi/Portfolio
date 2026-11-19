import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from '../types';

interface HeroCanvas3DProps {
  theme: ThemeMode;
}

const VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  varying float vElevation;
  varying vec2 vUv;

  float ridge(vec2 p) {
    float n1 = sin(p.x * 1.15 + uTime * 0.45) * cos(p.y * 1.05 - uTime * 0.3);
    float n2 = sin((p.x + p.y) * 0.7 - uTime * 0.25) * 0.55;
    float pointerDist = length(p - uPointer * 3.2);
    float ripple = exp(-pointerDist * 0.55) * 0.9;
    return (n1 + n2) * 0.42 + ripple;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float elev = ridge(pos.xy * 0.65);
    pos.z += elev + uScroll * 0.25 * sin(pos.x * 0.6);
    vElevation = elev;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform float uOpacity;
  varying float vElevation;
  varying vec2 vUv;

  void main() {
    float mixFactor = smoothstep(0.15, 1.05, vElevation);
    vec3 color = mix(uBaseColor, uAccentColor, mixFactor);
    float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x)
                   * smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    gl_FragColor = vec4(color, uOpacity * edgeFade);
  }
`;

function getPaletteForTheme(theme: ThemeMode) {
  if (theme === 'light') {
    return { base: 0x3f3f46, accent: 0xc9320a, opacity: 0.42 };
  }
  if (theme === 'xray') {
    return { base: 0x38bdf8, accent: 0x7dd3fc, opacity: 0.62 };
  }
  return { base: 0x52525b, accent: 0xff4d1c, opacity: 0.55 };
}

export const HeroCanvas3D: React.FC<HeroCanvas3DProps> = React.memo(({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  useEffect(() => {
    const mat = materialRef.current;
    if (!mat) return;
    const p = getPaletteForTheme(theme);
    (mat.uniforms.uBaseColor.value as THREE.Color).setHex(p.base);
    (mat.uniforms.uAccentColor.value as THREE.Color).setHex(p.accent);
    mat.uniforms.uOpacity.value = p.opacity;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);
    camera.position.set(0, -4.8, 5.4);
    camera.lookAt(0, 0.4, 0);

    const palette = getPaletteForTheme(theme);

    // Topographic neural-lattice wireframe plane (Skardu terrain x ML manifold)
    const geometry = new THREE.PlaneGeometry(14, 9, 44, 28);
    const shaderMaterial = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      wireframe: true,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uScroll: { value: 0 },
        uBaseColor: { value: new THREE.Color(palette.base) },
        uAccentColor: { value: new THREE.Color(palette.accent) },
        uOpacity: { value: palette.opacity },
      },
    });
    materialRef.current = shaderMaterial;

    const lattice = new THREE.Mesh(geometry, shaderMaterial);
    lattice.rotation.x = -0.32;
    scene.add(lattice);

    // Secondary crisp architectural meridian rings
    const ringGeo = new THREE.RingGeometry(2.8, 2.83, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: palette.accent,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(2.2, 0.8, -0.4);
    scene.add(ring);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = Math.max(1, parent.clientWidth);
      const h = Math.max(1, parent.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
    resize();

    const targetPointer = new THREE.Vector2(0, 0);
    const currentPointer = new THREE.Vector2(0, 0);
    let scrollDepth = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onScroll = () => {
      scrollDepth = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isInViewport = true;
    let isTabVisible = document.visibilityState === 'visible';
    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      if (!isInViewport || !isTabVisible) return;
      const elapsed = clock.getElapsedTime();
      currentPointer.lerp(targetPointer, 0.06);

      shaderMaterial.uniforms.uTime.value = elapsed;
      shaderMaterial.uniforms.uPointer.value.copy(currentPointer);
      shaderMaterial.uniforms.uScroll.value = scrollDepth;

      lattice.rotation.z = currentPointer.x * 0.08;
      camera.position.y = -4.8 - scrollDepth * 1.1;
      camera.position.x = currentPointer.x * 0.45;
      camera.lookAt(0, 0.35, 0);
      ring.rotation.z = elapsed * 0.09;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (reducedMotion) {
        renderer.render(scene, camera);
        return;
      }
      if (!rafId && isInViewport && isTabVisible) {
        clock.start();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
        if (isInViewport) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(canvas);

    const onVisibility = () => {
      isTabVisible = document.visibilityState === 'visible';
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      geometry.dispose();
      shaderMaterial.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      materialRef.current = null;
    };
  }, []);

  return (
    <div className="hero-canvas-wrap" aria-hidden="true">
      <canvas ref={canvasRef} className="hero-canvas" />
    </div>
  );
});

HeroCanvas3D.displayName = 'HeroCanvas3D';
export default HeroCanvas3D;
