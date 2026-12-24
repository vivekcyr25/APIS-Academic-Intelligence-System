import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from 'framer-motion';

interface TendrilData {
  geometry: THREE.BufferGeometry;
  basePositions: Float32Array;
  mesh: THREE.Mesh;
}

/**
 * Generates a sweeping, organically tapered 3D liquid-splash tendril along a
 * CatmullRomCurve3 so multiple strands curve, stretch, and fuse like molten glass.
 */
function createLiquidTendril(
  points: [number, number, number][],
  baseRadius: number,
  taperProfile: (u: number) => number,
  material: THREE.Material,
  tubularSegs = 96,
  radialSegs = 20
): TendrilData {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p))
  );
  const geometry = new THREE.TubeGeometry(curve, tubularSegs, baseRadius, radialSegs, false);

  const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
  const ringSize = radialSegs + 1;

  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    const center = curve.getPointAt(u);
    const scale = taperProfile(u);

    for (let j = 0; j < ringSize; j++) {
      const idx = i * ringSize + j;
      const vx = posAttr.getX(idx) - center.x;
      const vy = posAttr.getY(idx) - center.y;
      const vz = posAttr.getZ(idx) - center.z;

      const angle = (j / radialSegs) * Math.PI * 2;
      const pinch = 1 + 0.22 * Math.sin(angle * 2 + u * 6.0);

      posAttr.setXYZ(
        idx,
        center.x + vx * scale * pinch,
        center.y + vy * scale * pinch,
        center.z + vz * scale * pinch
      );
    }
  }

  geometry.computeVertexNormals();
  const basePositions = new Float32Array(posAttr.array as Float32Array);
  const mesh = new THREE.Mesh(geometry, material);

  return { geometry, basePositions, mesh };
}

function deformTendril(tendril: TendrilData, elapsed: number, phase: number) {
  const posAttr = tendril.geometry.getAttribute('position') as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;
  const { basePositions } = tendril;
  const count = posAttr.count;

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const bx = basePositions[idx];
    const by = basePositions[idx + 1];
    const bz = basePositions[idx + 2];

    const wave =
      Math.sin(bx * 1.4 + by * 1.2 + elapsed * 0.55 + phase) * 0.055 +
      Math.cos(bz * 2.1 - elapsed * 0.45 + phase) * 0.035;

    arr[idx] = bx + wave * 0.7;
    arr[idx + 1] = by + wave * 0.9;
    arr[idx + 2] = bz + wave * 0.5;
  }

  posAttr.needsUpdate = true;
  tendril.geometry.computeVertexNormals();
}

/**
 * APIS site-themed studio environment using ink (#17201F), paper (#F7F4EC),
 * and APIS teal (#176B63 / #1F8176).
 */
function createApisThemeEnv(renderer: THREE.WebGLRenderer, isDark: boolean): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(isDark ? '#17201F' : '#EEEADF');

  const addStrip = (
    color: string,
    intensity: number,
    pos: [number, number, number],
    scale: [number, number, number]
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  if (isDark) {
    addStrip('#1F8176', 4.6, [5.5, 4.5, 4.0], [2.4, 8.5, 1]);
    addStrip('#176B63', 3.2, [-5.0, 5.5, 3.5], [1.6, 7.0, 1]);
    addStrip('#1F8176', 3.8, [4.0, -4.5, 4.5], [6.5, 2.2, 1]);
    addStrip('#145952', 2.2, [-4.5, -3.5, -4.0], [8.0, 4.0, 1]);
  } else {
    addStrip('#1F8176', 3.4, [5.5, 4.5, 4.0], [2.4, 8.5, 1]);
    addStrip('#176B63', 2.6, [-5.0, 5.5, 3.5], [1.6, 7.0, 1]);
    addStrip('#1F8176', 2.5, [4.0, -4.5, 4.5], [6.5, 2.2, 1]);
    addStrip('#E2DDCF', 1.6, [-4.5, -3.5, -4.0], [8.0, 4.0, 1]);
  }

  const envRT = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });

  return envRT.texture;
}

export const ThreeGlassSculpture = ({ isDark = true }: { isDark?: boolean }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Framer Motion scroll progress with silky spring damping (zero React re-renders)
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 24,
    restDelta: 0.0005,
  });

  // GPU-accelerated outer container depth & atmospheric opacity transforms
  const wrapperScale = useTransform(smoothProgress, [0, 1], [1, 1.14]);
  const wrapperY = useTransform(smoothProgress, [0, 1], [0, -28]);
  const wrapperOpacity = useTransform(
    smoothProgress,
    [0, 1],
    isDark ? [0.78, 1] : [0.36, 0.56]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 1.25));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.1 : 1.0;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTexture = createApisThemeEnv(renderer, isDark);
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 5.55);

    const liquidMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1F8176'),
      emissive: new THREE.Color('#0E3B36'),
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.45,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: isDark ? 0.86 : 0.62,
    });

    const group = new THREE.Group();
    scene.add(group);

    const mainColumn = createLiquidTendril(
      [
        [1.15, -2.35, -0.2],
        [1.55, -1.25, 0.25],
        [1.25, -0.15, 0.45],
        [0.95, 0.85, 0.15],
        [1.45, 1.75, -0.1],
        [2.55, 2.35, -0.35],
      ],
      0.52,
      (u) => 0.45 + 0.75 * Math.sin(u * Math.PI) + 0.25 * Math.cos(u * Math.PI * 3),
      liquidMaterial
    );
    group.add(mainColumn.mesh);

    const sweepArc = createLiquidTendril(
      [
        [-3.2, -0.75, -0.5],
        [-1.6, -0.35, 0.1],
        [-0.25, -0.72, 0.35],
        [0.95, -1.15, 0.2],
        [2.35, -0.95, -0.25],
      ],
      0.44,
      (u) => 0.35 + 0.85 * Math.sin(u * Math.PI * 0.9),
      liquidMaterial
    );
    group.add(sweepArc.mesh);

    const upperBranch = createLiquidTendril(
      [
        [1.15, 0.55, 0.2],
        [1.95, 1.15, 0.35],
        [2.85, 1.55, 0.0],
        [3.65, 1.95, -0.3],
      ],
      0.28,
      (u) => 0.9 - u * 0.65,
      liquidMaterial
    );
    group.add(upperBranch.mesh);

    const lowerBranch = createLiquidTendril(
      [
        [1.35, -0.45, 0.15],
        [2.25, 0.15, 0.25],
        [3.25, 0.65, -0.15],
      ],
      0.24,
      (u) => 0.85 - u * 0.55,
      liquidMaterial
    );
    group.add(lowerBranch.mesh);

    const tendrils = [mainColumn, sweepArc, upperBranch, lowerBranch];

    const ambient = new THREE.AmbientLight(isDark ? '#17201F' : '#EEEADF', 1.1);
    scene.add(ambient);

    const baseKeyIntensity = isDark ? 2.1 : 1.6;
    const keyLight = new THREE.DirectionalLight('#1F8176', baseKeyIntensity);
    keyLight.position.set(-4, 5, 4);
    scene.add(keyLight);

    const baseCoreIntensity = isDark ? 8.0 : 4.8;
    const tealCore = new THREE.PointLight('#1F8176', baseCoreIntensity, 12);
    tealCore.position.set(1.4, -0.2, 0.8);
    scene.add(tealCore);

    const baseRimIntensity = 2.0;
    const rimLight = new THREE.DirectionalLight('#176B63', baseRimIntensity);
    rimLight.position.set(4.5, 2.5, -2.5);
    scene.add(rimLight);

    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 0.16;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 0.12;
    };

    if (!shouldReduceMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();
      const scrollP = shouldReduceMotion ? 0 : smoothProgress.get();

      if (!shouldReduceMotion) {
        smoothMouseX += (targetMouseX - smoothMouseX) * 0.035;
        smoothMouseY += (targetMouseY - smoothMouseY) * 0.035;

        // Lightweight 3D GPU transforms (no per-frame CPU vertex normal recomputation)
        // Real 3D camera approach as user scrolls down (5.55 -> 4.25), retreating on scroll up
        camera.position.z = 5.55 - scrollP * 1.3;
        camera.position.y = -scrollP * 0.14;

        // Subtle perspective scale, parallax drift & rotational shift
        const depthScale = 0.94 + scrollP * 0.22;
        group.scale.setScalar(depthScale);
        group.position.x = -scrollP * 0.2;
        group.position.y = Math.sin(elapsed * 0.28) * 0.05 + scrollP * 0.16;
        group.rotation.y = Math.sin(elapsed * 0.2) * 0.06 + smoothMouseX - scrollP * 0.22;
        group.rotation.x = Math.cos(elapsed * 0.18) * 0.04 + smoothMouseY + scrollP * 0.1;

        // Reflections & internal highlights intensify smoothly with proximity
        tealCore.intensity = baseCoreIntensity * (1 + scrollP * 0.55);
        keyLight.intensity = baseKeyIntensity * (1 + scrollP * 0.45);
        rimLight.intensity = baseRimIntensity * (1 + scrollP * 0.5);
        renderer.toneMappingExposure = (isDark ? 1.1 : 1.0) + scrollP * 0.22;
      }

      renderer.render(scene, camera);
    };

    if (shouldReduceMotion) {
      renderFrame();
    } else {
      const animate = () => {
        if (!document.hidden) {
          renderFrame();
        }
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      tendrils.forEach((t) => t.geometry.dispose());
      liquidMaterial.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isDark, shouldReduceMotion, smoothProgress]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        perspective: 1200,
        opacity: shouldReduceMotion ? (isDark ? 0.85 : 0.42) : wrapperOpacity,
      }}
    >
      {/* Scroll-driven GPU depth & 30% optical blur over the APIS-themed 3D liquid splash */}
      <motion.div
        ref={containerRef}
        className="w-full h-full will-change-transform"
        style={{
          scale: shouldReduceMotion ? 1.06 : wrapperScale,
          y: shouldReduceMotion ? 0 : wrapperY,
          filter: 'blur(24px)',
        }}
      />
    </motion.div>
  );
};
