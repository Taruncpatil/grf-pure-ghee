import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { JarSizeId } from '../data/brandData';
import { assetUrl } from '../utils/assetUrl';
import { createDanedarGheeTexture, createGrfLabelTexture } from '../utils/jarTextures';

let cachedStudioEnvCanvas: HTMLCanvasElement | null = null;

function createStudioEnvTexture(): THREE.CanvasTexture {
  if (!cachedStudioEnvCanvas) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    // Deep studio gradient so glass edges stay rich and reflective
    const base = ctx.createLinearGradient(0, 0, 0, 64);
    base.addColorStop(0, '#4A2E14');
    base.addColorStop(0.45, '#1D1207');
    base.addColorStop(0.72, '#34200C');
    base.addColorStop(1, '#8D5B1C');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 128, 64);

    // Overhead warm cream key softbox highlight
    const keyGrad = ctx.createRadialGradient(36, 16, 2, 36, 16, 28);
    keyGrad.addColorStop(0, 'rgba(255, 246, 214, 0.96)');
    keyGrad.addColorStop(0.45, 'rgba(247, 206, 118, 0.42)');
    keyGrad.addColorStop(1, 'rgba(247, 206, 118, 0)');
    ctx.fillStyle = keyGrad;
    ctx.fillRect(0, 0, 128, 64);

    // Secondary amber rim highlight strip
    const rimGrad = ctx.createRadialGradient(98, 22, 2, 98, 22, 24);
    rimGrad.addColorStop(0, 'rgba(255, 226, 152, 0.9)');
    rimGrad.addColorStop(0.5, 'rgba(232, 146, 24, 0.35)');
    rimGrad.addColorStop(1, 'rgba(232, 146, 24, 0)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(0, 0, 128, 64);

    cachedStudioEnvCanvas = canvas;
  }

  const tex = new THREE.CanvasTexture(cachedStudioEnvCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

interface GheeJarSceneProps {
  scrollProgress: number; // 0 to 1
  progressRef?: React.MutableRefObject<number>;
  variantId: JarSizeId;
  touchAction?: React.CSSProperties['touchAction'];
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export const GheeJarScene: React.FC<GheeJarSceneProps> = ({
  scrollProgress,
  progressRef,
  variantId,
  touchAction = 'pan-y',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressTargetRef = useRef<number>(scrollProgress);
  const externalProgressRef = useRef<React.MutableRefObject<number> | undefined>(
    progressRef
  );
  externalProgressRef.current = progressRef;
  const variantRef = useRef<JarSizeId>(variantId);
  const dragRotationRef = useRef<number>(0);
  const pointerTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const labelMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const labelTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const compactRef = useRef<boolean>(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [isSceneReady, setIsSceneReady] = useState(false);

  useEffect(() => {
    progressTargetRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    variantRef.current = variantId;
    if (labelMatRef.current) {
      const nextTex = createGrfLabelTexture(variantId, compactRef.current);
      if (labelTextureRef.current) {
        labelTextureRef.current.dispose();
      }
      labelTextureRef.current = nextTex;
      labelMatRef.current.map = nextTex;
      labelMatRef.current.needsUpdate = true;
    }
  }, [variantId]);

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
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;
    const isCompact = width < 768;
    compactRef.current = isCompact;
    const sizeRef = { width, height };

    const maxDpr = isCompact ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.90;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.touchAction = 'inherit';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Fast procedural studio reflection environment (~2ms, zero multi-pass RoomEnvironment stall)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const studioEnvTex = createStudioEnvTexture();
    const envTarget = pmremGenerator.fromEquirectangular(studioEnvTex);
    scene.environment = envTarget.texture;
    studioEnvTex.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0.3, 8.0);

    // Sculptural moody studio lighting (richer shadow contrast)
    const hemiLight = new THREE.HemisphereLight('#F7E8C6', '#331D09', 0.62);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFE8B8', 1.85);
    keyLight.position.set(-4.5, 5.8, 4.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E88C14', 1.7);
    rimLight.position.set(4.8, 2.2, -3.8);
    scene.add(rimLight);

    const interiorGlow = new THREE.PointLight('#E89614', 0, 4.5);
    interiorGlow.position.set(0, 1.5, 0.25);
    scene.add(interiorGlow);

    // Root jar group
    const jarGroup = new THREE.Group();
    scene.add(jarGroup);

    // ---------------------------------------------------------
    // 1. CLEAR OUTER BOTTLE SHELL (Matching exact GRF jar silhouette)
    // ---------------------------------------------------------
    const outerPoints: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -2.02),
      new THREE.Vector2(0.76, -2.02),
      new THREE.Vector2(0.92, -1.94),
      new THREE.Vector2(0.97, -1.78),
      new THREE.Vector2(0.94, -1.60),
      new THREE.Vector2(0.845, -1.42), // Characteristic pinched waist above bottom cushion
      new THREE.Vector2(0.94, -1.26),
      new THREE.Vector2(0.975, -1.14),
      new THREE.Vector2(0.975, 0.72), // Straight label cylinder
      new THREE.Vector2(0.995, 0.88), // Slight upper shoulder ridge
      new THREE.Vector2(0.975, 1.06),
      new THREE.Vector2(0.87, 1.24),
      new THREE.Vector2(0.745, 1.37),
      new THREE.Vector2(0.745, 1.72), // Neck
      new THREE.Vector2(0.765, 1.76), // Rim lip
      new THREE.Vector2(0.70, 1.78), // Top lip edge
      new THREE.Vector2(0.68, 1.42), // Inner neck throat
    ];
    const outerGeo = new THREE.LatheGeometry(outerPoints, isCompact ? 36 : 48);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E8DEC6'),
      transparent: true,
      opacity: 0.22,
      roughness: 0.04,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      envMapIntensity: 1.55,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const outerMesh = new THREE.Mesh(outerGeo, glassMat);
    outerMesh.renderOrder = 3;
    jarGroup.add(outerMesh);

    // Subtle dark-tinted glass neck & base refractive edge contours
    const neckEdgeGeo = new THREE.TorusGeometry(0.735, 0.02, 8, 36);
    const neckEdgeMat = new THREE.MeshStandardMaterial({
      color: '#5C4426',
      transparent: true,
      opacity: 0.24,
      roughness: 0.14,
      metalness: 0.08,
    });
    const neckEdge = new THREE.Mesh(neckEdgeGeo, neckEdgeMat);
    neckEdge.rotation.x = Math.PI / 2;
    neckEdge.position.y = 1.75;
    neckEdge.renderOrder = 3;
    jarGroup.add(neckEdge);

    // Subtle helical screw threads on neck
    const threadMat = new THREE.MeshStandardMaterial({
      color: '#D5C6A8',
      transparent: true,
      opacity: 0.56,
      roughness: 0.12,
      metalness: 0.08,
      envMapIntensity: 1.2,
    });
    for (let t = 0; t < 2; t++) {
      const threadGeo = new THREE.TorusGeometry(0.752, 0.022, 8, 36);
      const threadMesh = new THREE.Mesh(threadGeo, threadMat);
      threadMesh.rotation.x = Math.PI / 2 + 0.04;
      threadMesh.position.y = 1.48 + t * 0.13;
      threadMesh.renderOrder = 3;
      jarGroup.add(threadMesh);
    }

    // ---------------------------------------------------------
    // 2. INNER DANEDAR GOLDEN GHEE VOLUME + MOLTEN TOP SURFACE
    // ---------------------------------------------------------
    const { colorMap: gheeColorMap, bumpMap: gheeBumpMap } =
      createDanedarGheeTexture(isCompact);

    const gheePoints: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.96),
      new THREE.Vector2(0.72, -1.96),
      new THREE.Vector2(0.88, -1.87),
      new THREE.Vector2(0.92, -1.75),
      new THREE.Vector2(0.89, -1.58),
      new THREE.Vector2(0.805, -1.42),
      new THREE.Vector2(0.90, -1.25),
      new THREE.Vector2(0.935, -1.13),
      new THREE.Vector2(0.935, 0.72),
      new THREE.Vector2(0.945, 0.88),
      new THREE.Vector2(0.92, 1.04),
      new THREE.Vector2(0.80, 1.22),
      new THREE.Vector2(0.71, 1.30),
    ];
    const gheeGeo = new THREE.LatheGeometry(gheePoints, isCompact ? 34 : 44);
    const gheeBodyMat = new THREE.MeshStandardMaterial({
      map: gheeColorMap,
      bumpMap: gheeBumpMap,
      bumpScale: 0.036,
      color: new THREE.Color('#E39610'),
      roughness: 0.36,
      metalness: 0.04,
      envMapIntensity: 0.78,
      emissive: new THREE.Color('#4A1F00'),
      emissiveIntensity: 0.06,
    });
    const gheeBodyMesh = new THREE.Mesh(gheeGeo, gheeBodyMat);
    gheeBodyMesh.renderOrder = 1;
    jarGroup.add(gheeBodyMesh);

    // Top golden ghee meniscus pool visible when lid opens
    const topPoolGeo = new THREE.CircleGeometry(0.708, 40);
    const topPoolMat = new THREE.MeshStandardMaterial({
      map: gheeColorMap,
      bumpMap: gheeBumpMap,
      bumpScale: 0.018,
      color: new THREE.Color('#DE8E0A'),
      roughness: 0.08,
      metalness: 0.08,
      envMapIntensity: 1.15,
      emissive: new THREE.Color('#662F00'),
      emissiveIntensity: 0.16,
    });
    const topPoolMesh = new THREE.Mesh(topPoolGeo, topPoolMat);
    topPoolMesh.rotation.x = -Math.PI / 2;
    topPoolMesh.position.y = 1.32;
    topPoolMesh.renderOrder = 2;
    jarGroup.add(topPoolMesh);

    // Subtle gleaming golden rim meniscus inside mouth
    const meniscusGeo = new THREE.RingGeometry(0.61, 0.71, 40);
    const meniscusMat = new THREE.MeshBasicMaterial({
      color: '#F5B82E',
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    });
    const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscusMesh.rotation.x = -Math.PI / 2;
    meniscusMesh.position.y = 1.325;
    meniscusMesh.renderOrder = 2;
    jarGroup.add(meniscusMesh);

    // ---------------------------------------------------------
    // 3. WRAPAROUND GRF LABEL CYLINDER
    // ---------------------------------------------------------
    const initialLabelTex = createGrfLabelTexture(variantRef.current, isCompact);
    labelTextureRef.current = initialLabelTex;
    const labelGeo = new THREE.CylinderGeometry(
      0.981,
      0.981,
      1.86,
      isCompact ? 36 : 48,
      1,
      true,
      Math.PI,
      Math.PI * 2
    );
    const labelMat = new THREE.MeshStandardMaterial({
      map: initialLabelTex,
      roughness: 0.58,
      metalness: 0.04,
      envMapIntensity: 0.55,
    });
    labelMatRef.current = labelMat;
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = -0.21;
    labelMesh.renderOrder = 4;
    jarGroup.add(labelMesh);

    // ---------------------------------------------------------
    // 4. ICONIC RED RIBBED SCREW LID (Unscrews & Lifts on Scroll)
    // ---------------------------------------------------------
    const lidGroup = new THREE.Group();
    const lidClosedY = 1.62;
    lidGroup.position.set(0, lidClosedY, 0);
    jarGroup.add(lidGroup);

    const redPlasticMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#BA1B15'),
      roughness: 0.2,
      metalness: 0.08,
      envMapIntensity: 1.05,
    });

    // Main lid cap shell
    const lidProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.79, -0.22),
      new THREE.Vector2(0.815, -0.19),
      new THREE.Vector2(0.815, 0.16),
      new THREE.Vector2(0.78, 0.23),
      new THREE.Vector2(0.70, 0.245),
      new THREE.Vector2(0.66, 0.225), // Recessed molded ring
      new THREE.Vector2(0.0, 0.225),
    ];
    const lidShellGeo = new THREE.LatheGeometry(lidProfile, isCompact ? 36 : 48);
    const lidShell = new THREE.Mesh(lidShellGeo, redPlasticMat);
    lidGroup.add(lidShell);

    // Inner freshness liner underside (visible when lid tilts up)
    const linerGeo = new THREE.CircleGeometry(0.74, 36);
    const linerMat = new THREE.MeshStandardMaterial({
      color: '#EAE0C0',
      roughness: 0.7,
      side: THREE.DoubleSide,
    });
    const linerMesh = new THREE.Mesh(linerGeo, linerMat);
    linerMesh.rotation.x = Math.PI / 2;
    linerMesh.position.y = -0.05;
    lidGroup.add(linerMesh);

    // Vertical grip ribs around red lid skirt
    const ribCount = isCompact ? 40 : 56;
    const ribGeo = new THREE.BoxGeometry(0.03, 0.32, 0.036);
    const ribInstanced = new THREE.InstancedMesh(ribGeo, redPlasticMat, ribCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ribCount; i++) {
      const angle = (i / ribCount) * Math.PI * 2;
      const r = 0.816;
      dummy.position.set(Math.sin(angle) * r, -0.01, Math.cos(angle) * r);
      dummy.rotation.set(0, angle, 0);
      dummy.updateMatrix();
      ribInstanced.setMatrixAt(i, dummy.matrix);
    }
    ribInstanced.instanceMatrix.needsUpdate = true;
    lidGroup.add(ribInstanced);

    // ---------------------------------------------------------
    // 5. GOLDEN SEAL-BREAK RING & RISING AROMA MOTES
    // ---------------------------------------------------------
    const sealRingGeo = new THREE.RingGeometry(0.74, 0.80, 40);
    const sealRingMat = new THREE.MeshBasicMaterial({
      color: '#FFCF48',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const sealRing = new THREE.Mesh(sealRingGeo, sealRingMat);
    sealRing.rotation.x = -Math.PI / 2;
    sealRing.position.y = 1.76;
    jarGroup.add(sealRing);

    const aromaCount = 42;
    const aromaPositions = new Float32Array(aromaCount * 3);
    const aromaSeeds = new Float32Array(aromaCount * 3);
    for (let i = 0; i < aromaCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rad = Math.random() * 0.56;
      aromaSeeds[i * 3] = Math.cos(angle) * rad;
      aromaSeeds[i * 3 + 1] = Math.random(); // phase 0..1
      aromaSeeds[i * 3 + 2] = Math.sin(angle) * rad;
      aromaPositions[i * 3] = aromaSeeds[i * 3];
      aromaPositions[i * 3 + 1] = 1.35;
      aromaPositions[i * 3 + 2] = aromaSeeds[i * 3 + 2];
    }
    const aromaGeo = new THREE.BufferGeometry();
    aromaGeo.setAttribute('position', new THREE.BufferAttribute(aromaPositions, 3));
    const aromaMat = new THREE.PointsMaterial({
      color: '#FFD75E',
      size: 0.085,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const aromaPoints = new THREE.Points(aromaGeo, aromaMat);
    jarGroup.add(aromaPoints);

    // Deep grounded studio contact shadow disc
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(128, 128, 16, 128, 128, 124);
    sGrad.addColorStop(0, 'rgba(20, 10, 2, 0.62)');
    sGrad.addColorStop(0.5, 'rgba(48, 24, 5, 0.28)');
    sGrad.addColorStop(1, 'rgba(48, 24, 5, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 3.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.06;
    jarGroup.add(shadowPlane);

    // ---------------------------------------------------------
    // 6. POINTER DRAG TO INSPECT 360° + HOVER PARALLAX
    // ---------------------------------------------------------
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (e.pointerType === 'mouse') {
        pointerTiltRef.current = { x: nx, y: ny };
      }

      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        // Let vertical finger swipes scroll the page naturally without fighting jar spin
        if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) * 1.15) {
          isDragging = false;
          return;
        }
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        dragRotationRef.current += dx * 0.011;
      }
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 360;
      sizeRef.width = w;
      sizeRef.height = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // ---------------------------------------------------------
    // 7. ANIMATION LOOP (Silky damped scroll choreography)
    // ---------------------------------------------------------
    let currentProgress = externalProgressRef.current
      ? externalProgressRef.current.current
      : progressTargetRef.current;
    let currentScale = variantRef.current === '500ml' ? 0.9 : 1.0;
    let animId = 0;
    let isVisible = true;
    let disposed = false;
    let hasPaintedFirstFrame = false;
    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed || !isVisible) {
        animId = 0;
        return;
      }
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth damping on scroll progress & size scale (tracks progressRef directly with zero React re-renders)
      const directRef = externalProgressRef.current;
      const targetProgress = directRef
        ? directRef.current
        : progressTargetRef.current;
      const rawDelta = targetProgress - currentProgress;
      currentProgress += rawDelta * (directRef ? 0.22 : 0.12);
      const scrollVel = Math.min(1, Math.abs(rawDelta) * 16);
      const targetScale = variantRef.current === '500ml' ? 0.91 : 1.0;
      currentScale += (targetScale - currentScale) * 0.08;

      const p = currentProgress;

      // Subtle scale variation for 500ml vs 1L
      jarGroup.scale.set(
        currentScale,
        variantRef.current === '500ml' ? currentScale * 0.94 : currentScale,
        currentScale
      );

      const aspect = Math.max(0.4, sizeRef.width / Math.max(1, sizeRef.height));
      const isNarrow = sizeRef.width < 460 || aspect < 0.95;

      // Gentle floating breath + mouse tilt + subtle kinetic inertia
      const floatY = Math.sin(elapsed * 1.4) * 0.035;
      const closedCenterOffset = isNarrow ? 0.14 : 0.04;
      const baseJarY =
        closedCenterOffset - smoothstep(0.32, 0.82, p) * 0.62 + floatY;
      jarGroup.position.y = baseJarY;

      // Jar slow turn during scroll + interactive drag
      const scrollSpin =
        -0.24 +
        smoothstep(0.0, 0.25, p) * 0.28 +
        smoothstep(0.55, 1.0, p) * 0.18;
      jarGroup.rotation.y =
        scrollSpin + dragRotationRef.current + pointerTiltRef.current.x * 0.09;
      jarGroup.rotation.x = pointerTiltRef.current.y * 0.05;
      jarGroup.rotation.z = rawDelta * -0.14;

      // --- LID CHOREOGRAPHY ---
      // Phase A: Unscrew along threads (p: 0.14 -> 0.45)
      const unscrewT = smoothstep(0.14, 0.45, p);
      // Phase B: Lift clear & tilt gracefully aside (p: 0.42 -> 0.82)
      const liftT = smoothstep(0.42, 0.82, p);
      // Phase C: Gentle hover float once open
      const openHover = liftT * Math.sin(elapsed * 2.1) * 0.035;

      lidGroup.rotation.y = -unscrewT * Math.PI * 3.4 - liftT * 0.45;
      lidGroup.position.y = lidClosedY + unscrewT * 0.26 + liftT * 0.82 + openHover;
      lidGroup.position.x = liftT * (isNarrow ? 0.52 : 0.78);
      lidGroup.position.z = -liftT * 0.18;
      lidGroup.rotation.z = -liftT * (isNarrow ? 0.34 : 0.42) + rawDelta * 0.32;
      lidGroup.rotation.x = liftT * 0.26 + scrollVel * 0.08;

      // --- SEAL-BREAK GOLDEN RING ---
      const sealPulse =
        smoothstep(0.32, 0.44, p) * (1 - smoothstep(0.44, 0.64, p));
      sealRingMat.opacity = Math.min(1, sealPulse * (0.85 + scrollVel * 0.35));
      const ringScale = 1 + sealPulse * 0.42 + scrollVel * 0.08;
      sealRing.scale.set(ringScale, ringScale, 1);

      // --- INTERIOR GOLDEN GLOW & RISING AROMA MOTES ---
      const aromaStrength = smoothstep(0.44, 0.72, p);
      interiorGlow.intensity = aromaStrength * (2.6 + scrollVel * 1.1);
      aromaMat.opacity = aromaStrength * (0.78 + scrollVel * 0.2);
      aromaMat.size = 0.085 + scrollVel * 0.04;

      if (aromaStrength > 0.01) {
        const posAttr = aromaGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < aromaCount; i++) {
          const cycle = (aromaSeeds[i * 3 + 1] + elapsed * 0.28) % 1;
          const swirlX =
            aromaSeeds[i * 3] * (1 + cycle * 0.65) +
            Math.sin(elapsed * 1.8 + i) * 0.06;
          const swirlZ =
            aromaSeeds[i * 3 + 2] * (1 + cycle * 0.65) +
            Math.cos(elapsed * 1.6 + i) * 0.06;
          posAttr.setXYZ(i, swirlX, 1.32 + cycle * 1.85, swirlZ);
        }
        posAttr.needsUpdate = true;
      }

      // --- CAMERA GLIDE (Auto-adapts distance for portrait mobile & narrow canvases) ---
      const camElevate = smoothstep(0.36, 0.84, p);
      const narrowPullback =
        aspect < 1.05 ? Math.min(1.55, 1.04 / Math.max(0.55, aspect)) : 1.0;
      const baseZ = (7.45 + camElevate * 0.75) * narrowPullback;
      const lookX = (isNarrow ? 0.08 : 0.12) * camElevate;
      camera.position.set(
        lookX + pointerTiltRef.current.x * 0.12,
        0.22 + camElevate * 2.15,
        baseZ
      );
      camera.lookAt(lookX, 0.02 + camElevate * 0.16, 0);

      renderer.render(scene, camera);

      if (!hasPaintedFirstFrame) {
        hasPaintedFirstFrame = true;
        setIsSceneReady(true);
      }
    };

    animate();

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        const nextVisible = entry.isIntersecting;
        if (nextVisible === isVisible) return;
        isVisible = nextVisible;
        if (isVisible && animId === 0) {
          animate();
        } else if (!isVisible && animId !== 0) {
          cancelAnimationFrame(animId);
          animId = 0;
        }
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (labelTextureRef.current) labelTextureRef.current.dispose();
      gheeColorMap.dispose();
      gheeBumpMap.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <img
          src={assetUrl('images/grf-bottles-filled.jpg')}
          alt="GRF Pure & Organic Ghee Bottles"
          className="max-h-[460px] rounded-3xl object-cover shadow-2xl border border-[#D99B16]/30"
        />
      </div>
    );
  }

  return (
    <div
      style={{ touchAction }}
      className="relative h-full w-full select-none"
    >
      {/* Instant lightweight SVG bottle silhouette shown briefly while WebGL initializes */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
          isSceneReady ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="relative flex h-[86%] max-h-[340px] w-44 flex-col items-center justify-center md:max-h-[420px] md:w-56">
          <svg
            viewBox="0 0 180 260"
            className="h-full w-full drop-shadow-[0_18px_22px_rgba(32,16,4,0.22)]"
            fill="none"
          >
            <defs>
              <linearGradient id="bootGhee" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E89D16" />
                <stop offset="55%" stopColor="#CF7E07" />
                <stop offset="100%" stopColor="#9C5103" />
              </linearGradient>
              <linearGradient id="bootLabel" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#D4C572" />
                <stop offset="50%" stopColor="#F0E69E" />
                <stop offset="100%" stopColor="#D3C370" />
              </linearGradient>
            </defs>
            <rect x="46" y="20" width="88" height="28" rx="6" fill="#BA1B15" />
            <rect x="48" y="48" width="84" height="14" rx="4" fill="#E8DEC6" fillOpacity="0.65" />
            <path
              d="M48 62 C36 72, 34 88, 34 108 L34 188 C34 198, 42 204, 42 212 C42 222, 36 232, 46 242 C58 248, 122 248, 134 242 C144 232, 138 222, 138 212 C138 204, 146 198, 146 188 L146 108 C146 88, 144 72, 132 62 Z"
              fill="url(#bootGhee)"
            />
            <rect x="34" y="96" width="112" height="92" rx="4" fill="url(#bootLabel)" />
            <ellipse cx="90" cy="126" rx="28" ry="12" fill="#FBF6C8" stroke="#6E1D16" strokeWidth="2.5" />
            <text
              x="90"
              y="130"
              textAnchor="middle"
              fill="#8F231A"
              fontSize="13"
              fontWeight="700"
              fontFamily="Georgia, serif"
            >
              GRF
            </text>
          </svg>
        </div>
      </div>

      <div
        ref={containerRef}
        style={{ touchAction }}
        className={`relative h-full w-full cursor-grab active:cursor-grabbing transition-opacity duration-200 ${
          isSceneReady ? 'opacity-100' : 'opacity-0'
        }`}
        aria-label="Interactive 3D GRF Pure & Organic Ghee Jar — scroll to unseal lid or drag to rotate"
      />
    </div>
  );
};
