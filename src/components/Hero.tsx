import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BRAND } from '../data/portfolioData';
import { VenomButton } from './VenomButton';

export interface HeroProps {
  ready?: boolean;
  onNavigate: (href: string) => void;
}

const SMOKE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SMOKE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uAspect;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);

    // Subtle pointer drift
    vec2 focus = vec2(mix(0.32, 0.24, uScroll), 0.04) + uPointer * vec2(0.14, 0.08);
    float dist = length((p - focus) * vec2(0.86, 1.08));

    // Domain-warped swirling royal midnight navy & champagne nebula
    vec2 q = p * 2.05 + vec2(uTime * 0.055, -uTime * 0.032);
    float n1 = fbm(q + vec2(0.0, uTime * 0.025));
    float n2 = fbm(q + 1.85 * vec2(n1, -n1 * 0.8) + vec2(uTime * 0.04, 1.7));
    float smoke = smoothstep(0.22, 0.92, n2);

    // Secondary diagonal champagne-gold energy vein behind portrait
    float slashDist = abs((p.x - 0.12) + p.y * 0.42 - sin(uTime * 0.22 + p.y * 2.4) * 0.04);
    float slashGlow = exp(-slashDist * 3.6) * 0.52;

    // Vignette envelope concentrated behind right-side portrait
    float radial = smoothstep(1.38, 0.08, dist);
    float rightBias = smoothstep(-0.35, 0.95, uv.x);
    float verticalFade = smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.82, uv.y);

    vec3 voidCol = vec3(0.035, 0.055, 0.11);    // #090e1c royal midnight navy
    vec3 deepNavy = vec3(0.075, 0.125, 0.26);   // #132042
    vec3 royalNavy = vec3(0.145, 0.215, 0.40);  // #253766
    vec3 champagne = vec3(0.81, 0.66, 0.43);    // #cfa96e
    vec3 warmMist = vec3(0.91, 0.84, 0.72);     // #e8d5b7

    float energy = (smoke * 0.92 + slashGlow * 0.62) * radial * mix(0.24, 1.0, rightBias) * verticalFade;
    energy *= (1.0 - uScroll * 0.42);

    vec3 col = voidCol;
    col = mix(col, deepNavy, smoothstep(0.04, 0.36, energy));
    col = mix(col, royalNavy, smoothstep(0.22, 0.62, energy));
    col = mix(col, champagne, smoothstep(0.50, 0.98, energy) * 0.62);
    col = mix(col, warmMist, smoothstep(0.76, 1.24, energy) * 0.52);

    // Subtle warm golden-beige mist sheen near right silhouette
    float hotCore = exp(-dist * 2.55) * smoothstep(0.36, 0.94, n1) * 0.26 * (1.0 - uScroll * 0.55);
    col += mix(champagne, warmMist, 0.45) * hotCore;

    // Keep left copy region deep midnight navy & crisp
    float leftScrim = smoothstep(0.02, 0.54, uv.x);
    col = mix(voidCol, col, mix(0.18, 1.0, leftScrim));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const PORTRAIT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTRAIT_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uTime;

  void main() {
    vec2 uv = vUv;
    vec4 tex = texture2D(uMap, uv);

    // Soft elliptical fade so zero rectangular box edges ever appear
    vec2 centered = (uv - vec2(0.5, 0.51)) * vec2(1.12, 0.96);
    float radial = 1.0 - smoothstep(0.26, 0.55, length(centered));

    // Edge feathering on all four sides
    float edgeL = smoothstep(0.0, 0.24, uv.x);
    float edgeR = smoothstep(1.0, 0.76, uv.x);
    float edgeB = smoothstep(0.0, 0.24, uv.y);
    float edgeT = smoothstep(1.0, 0.80, uv.y);
    float edgeMask = edgeL * edgeR * edgeB * edgeT;

    // Dissolve very dark studio background pixels along outer silhouette
    vec3 c = tex.rgb;
    float lum = dot(c, vec3(0.299, 0.587, 0.114));
    float subjectPreserve = smoothstep(0.015, 0.16, lum);
    float coreKeep = 1.0 - smoothstep(0.18, 0.44, length((uv - vec2(0.5, 0.48)) * vec2(1.18, 1.0)));
    float bgAlpha = mix(subjectPreserve, 1.0, coreKeep * 0.75);

    // Smoothly detect high-saturation red rim-lighting pixels & harmonize into warm royal champagne gold
    float redExcess = clamp((c.r - max(c.g, c.b) * 1.18) * 2.2, 0.0, 1.0);
    float satMask = smoothstep(0.08, 0.44, c.r - c.b);
    vec3 champagneGold = vec3(0.90, 0.79, 0.59);
    vec3 goldRemapped = champagneGold * max(lum * 1.38, c.r * 0.92);
    float rimBlend = redExcess * mix(0.62, 0.94, satMask);
    vec3 color = mix(c, min(goldRemapped, vec3(0.98, 0.90, 0.74)), rimBlend);

    // Cool deepest blazer shadows subtly into midnight navy while preserving natural skin midtones
    float shadowMask = 1.0 - smoothstep(0.02, 0.18, lum);
    color = mix(color, color + vec3(0.012, 0.022, 0.048), shadowMask * 0.42);

    // Subtle champagne-gold rim sheen echoing studio key light
    float rimZone = smoothstep(0.42, 0.14, uv.x) * smoothstep(0.18, 0.85, uv.y) * smoothstep(0.02, 0.22, lum);
    vec3 rimGlow = champagneGold * rimZone * (0.12 + 0.03 * sin(uTime * 1.4));

    color += rimGlow;
    float alpha = radial * edgeMask * bgAlpha * uOpacity;

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

const SHARD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SHARD_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  uniform float uOpacity;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uSeed;
  uniform vec3 uEdgeTint;

  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(vNormalView, viewDir)), 2.2);

    // Diagonal specular glass refraction streak responding to pointer
    float diag = vUv.x * 0.72 + vUv.y * 0.68;
    float streakPos = 0.48 + uPointer.x * 0.18 + uPointer.y * 0.08 + sin(uTime * 0.45 + uSeed) * 0.08;
    float streak = exp(-pow((diag - streakPos) * 5.8, 2.0));
    float secondaryStreak = exp(-pow((diag - (streakPos + 0.26)) * 12.0, 2.0)) * 0.5;

    // Subtle edge glow inside the glass plate
    float edge = smoothstep(0.0, 0.09, vUv.x) * smoothstep(1.0, 0.91, vUv.x)
               * smoothstep(0.0, 0.09, vUv.y) * smoothstep(1.0, 0.91, vUv.y);
    float innerRim = (1.0 - edge) * 0.62;

    vec3 navyGlass = vec3(0.045, 0.072, 0.155);
    vec3 highlight = mix(vec3(0.98, 0.93, 0.84), uEdgeTint, 0.42);
    vec3 col = navyGlass + uEdgeTint * (innerRim * 0.85 + fresnel * 0.55) + highlight * (streak * 0.62 + secondaryStreak * 0.36);

    float alpha = clamp(uOpacity * (0.78 + streak * 0.95 + innerRim * 0.85 + fresnel * 0.5), 0.0, 0.48);
    gl_FragColor = vec4(col, alpha);
  }
`;

interface ShardConfig {
  width: number;
  height: number;
  radius: number;
  basePos: [number, number, number];
  baseRot: [number, number, number];
  exitPos: [number, number, number];
  exitRot: [number, number, number];
  parallax: number;
  bank: number;
  seed: number;
  edgeHex: number;
  lineOpacity: number;
}

const SHARD_CONFIGS: ShardConfig[] = [
  {
    width: 1.55,
    height: 3.15,
    radius: 0.14,
    basePos: [0.42, 0.25, 0.45],
    baseRot: [0.06, 0.28, -0.26],
    exitPos: [-2.65, 1.35, 2.35],
    exitRot: [0.45, -0.82, -0.58],
    parallax: 0.24,
    bank: 0.18,
    seed: 0.2,
    edgeHex: 0xcfa96e,
    lineOpacity: 0.64,
  },
  {
    width: 1.28,
    height: 2.65,
    radius: 0.12,
    basePos: [2.78, 0.58, 0.68],
    baseRot: [-0.08, -0.34, -0.24],
    exitPos: [2.95, 1.85, 2.85],
    exitRot: [-0.55, 0.72, 0.42],
    parallax: 0.34,
    bank: 0.22,
    seed: 1.7,
    edgeHex: 0xe8d5b7,
    lineOpacity: 0.5,
  },
  {
    width: 1.48,
    height: 2.25,
    radius: 0.13,
    basePos: [0.78, -1.28, 0.92],
    baseRot: [0.14, 0.22, -0.30],
    exitPos: [-1.95, -2.15, 3.15],
    exitRot: [0.64, 0.54, 0.48],
    parallax: 0.42,
    bank: 0.26,
    seed: 3.1,
    edgeHex: 0xcfa96e,
    lineOpacity: 0.72,
  },
  {
    width: 1.92,
    height: 3.45,
    radius: 0.16,
    basePos: [2.52, -0.62, -0.58],
    baseRot: [-0.05, -0.22, -0.22],
    exitPos: [3.25, -1.55, -2.45],
    exitRot: [-0.38, -0.68, -0.45],
    parallax: 0.16,
    bank: 0.12,
    seed: 4.5,
    edgeHex: 0xa88246,
    lineOpacity: 0.56,
  },
];

function createRoundedRectGeometry(w: number, h: number, r: number): THREE.ShapeGeometry {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ShapeGeometry(shape, 10);
  // Normalize UVs cleanly to [0..1]
  const pos = geo.attributes.position;
  const uvs = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs.setXY(i, (x + hw) / w, (y + hh) / h);
  }
  uvs.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createRoundedRectBorderGeometry(w: number, h: number, r: number): THREE.BufferGeometry {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const pts = shape.getPoints(40);
  const vertices: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    vertices.push(a.x, a.y, 0.006, b.x, b.y, 0.006);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  return geo;
}

export function Hero({ ready = true, onNavigate }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const fallbackWrapRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Scroll-driven 3D tilt/drift on Hero Copy Stack (works identically in WebGL & fallback modes)
  useEffect(() => {
    const section = sectionRef.current;
    const copyEl = copyRef.current;
    if (!section || !copyEl) return;

    let rafId = 0;
    let currentScroll = 0;
    let targetScroll = 0;
    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };

    const updateTarget = () => {
      const h = Math.max(section.offsetHeight, window.innerHeight, 1);
      targetScroll = Math.max(0, Math.min(1, window.scrollY / h));
    };

    const onMove = (e: MouseEvent) => {
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const loop = () => {
      updateTarget();
      currentScroll += (targetScroll - currentScroll) * 0.11;
      pointer.cx += (pointer.tx - pointer.cx) * 0.06;
      pointer.cy += (pointer.ty - pointer.cy) * 0.06;

      const s = currentScroll;
      const rotX = s * 14 - pointer.cy * 2.4;
      const rotY = s * -10 + pointer.cx * 3.0;
      const shiftY = -s * 88;
      const shiftZ = -s * 140;
      const opacity = Math.max(0, 1 - s * 1.28);

      copyEl.style.transform = `perspective(1400px) translate3d(${(pointer.cx * -6).toFixed(2)}px, ${shiftY.toFixed(2)}px, ${shiftZ.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      copyEl.style.opacity = opacity.toFixed(3);

      // Subtle fallback parallax if WebGL failed
      const fb = fallbackWrapRef.current;
      if (fb) {
        const shards = fb.querySelectorAll<HTMLElement>('.fb-shard');
        shards.forEach((sh, i) => {
          const cfg = SHARD_CONFIGS[i];
          const dx = cfg.exitPos[0] * 38 * s + pointer.cx * cfg.parallax * 48;
          const dy = -cfg.exitPos[1] * 30 * s + pointer.cy * cfg.parallax * 28;
          const rz = (cfg.baseRot[2] + cfg.exitRot[2] * s) * 57.3;
          sh.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rz.toFixed(1)}deg)`;
          sh.style.opacity = `${Math.max(0, 0.88 - s * 0.75).toFixed(3)}`;
        });
      }

      if (inView && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    let inView = true;
    const startLoop = () => {
      if (inView && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    };
    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) startLoop();
        else stopLoop();
      },
      { rootMargin: '160px' }
    );
    observer.observe(section);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    updateTarget();
    rafId = requestAnimationFrame(loop);

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  // Real-Time Three.js WebGL Hero Scene
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    if (!renderer) {
      setWebglFailed(true);
      return;
    }

    let disposed = false;
    const width = section.clientWidth || window.innerWidth;
    const height = section.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x090e1c, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 40);
    camera.position.set(0, 0, 6.2);

    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Procedural GLSL Royal Navy & Champagne Gold Smoke Backdrop Plane
    const smokeGeo = new THREE.PlaneGeometry(14, 9);
    const smokeMat = new THREE.ShaderMaterial({
      vertexShader: SMOKE_VERTEX,
      fragmentShader: SMOKE_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uScroll: { value: 0 },
        uAspect: { value: width / Math.max(height, 1) },
      },
      depthWrite: false,
    });
    const smokeMesh = new THREE.Mesh(smokeGeo, smokeMat);
    smokeMesh.position.set(0, 0, -2.8);
    scene.add(smokeMesh);
    disposables.push(smokeGeo, smokeMat);

    // 2. Portrait Mesh (right-of-center x: 1.55, seamless shader edge/radial fade)
    const portraitGeo = new THREE.PlaneGeometry(3.75, 4.95);
    const portraitMat = new THREE.ShaderMaterial({
      vertexShader: PORTRAIT_VERTEX,
      fragmentShader: PORTRAIT_FRAGMENT,
      uniforms: {
        uMap: { value: null },
        uOpacity: { value: 0 },
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });
    const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
    portraitMesh.position.set(1.55, -0.06, -0.45);
    portraitMesh.visible = false;
    scene.add(portraitMesh);
    disposables.push(portraitGeo, portraitMat);

    let portraitLoaded = false;
    let portraitFadeIn = 0;
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      BRAND.heroPortrait,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        portraitMat.uniforms.uMap.value = tex;
        portraitMat.needsUpdate = true;

        // Match exact portrait aspect ratio so face is never distorted
        const img = tex.image as HTMLImageElement | undefined;
        if (img && img.width && img.height) {
          const aspect = img.width / img.height;
          const targetH = 4.95;
          portraitMesh.scale.set((targetH * aspect) / 3.75, 1, 1);
        }
        portraitMesh.visible = true;
        portraitLoaded = true;
        disposables.push(tex);
      },
      undefined,
      () => {
        // Keep WebGL backdrop & shards gracefully if portrait fails to load
      }
    );

    // 3. 4 Angled 3D Glass Refraction Shards + champagne-gold specular wireframe edge lines
    const shardGroups: THREE.Group[] = [];
    const shardMaterials: THREE.ShaderMaterial[] = [];

    SHARD_CONFIGS.forEach((cfg) => {
      const group = new THREE.Group();
      group.position.set(cfg.basePos[0], cfg.basePos[1], cfg.basePos[2]);
      group.rotation.set(cfg.baseRot[0], cfg.baseRot[1], cfg.baseRot[2]);

      const plateGeo = createRoundedRectGeometry(cfg.width, cfg.height, cfg.radius);
      const plateMat = new THREE.ShaderMaterial({
        vertexShader: SHARD_VERTEX,
        fragmentShader: SHARD_FRAGMENT,
        uniforms: {
          uOpacity: { value: 0.14 },
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uSeed: { value: cfg.seed },
          uEdgeTint: { value: new THREE.Color(cfg.edgeHex) },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const plateMesh = new THREE.Mesh(plateGeo, plateMat);
      group.add(plateMesh);

      const borderGeo = createRoundedRectBorderGeometry(cfg.width, cfg.height, cfg.radius);
      const borderMat = new THREE.LineBasicMaterial({
        color: cfg.edgeHex,
        transparent: true,
        opacity: cfg.lineOpacity,
      });
      const borderLine = new THREE.LineSegments(borderGeo, borderMat);
      group.add(borderLine);

      // Secondary subtle inner champagne-gold specular hairline for crisp glass edge realism
      const innerGeo = createRoundedRectBorderGeometry(cfg.width * 0.94, cfg.height * 0.96, cfg.radius * 0.85);
      const innerMat = new THREE.LineBasicMaterial({
        color: 0xe8d5b7,
        transparent: true,
        opacity: 0.22,
      });
      const innerLine = new THREE.LineSegments(innerGeo, innerMat);
      innerLine.position.z = 0.01;
      group.add(innerLine);

      scene.add(group);
      shardGroups.push(group);
      shardMaterials.push(plateMat);
      disposables.push(plateGeo, plateMat, borderGeo, borderMat, innerGeo, innerMat);
    });

    // Responsive framing update
    const applyLayout = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer?.setSize(w, h, false);

      // Scale smoke plane generously so edges are always outside frustum
      const vHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * (camera.position.z - smokeMesh.position.z);
      const vWidth = vHeight * aspect;
      smokeMesh.scale.set((vWidth * 1.15) / 14, (vHeight * 1.15) / 9, 1);
      smokeMat.uniforms.uAspect.value = aspect;

      // Adapt portrait & shards position smoothly for narrow/mobile viewports
      const isNarrow = w < 768;
      const portraitBaseX = isNarrow ? 0.25 : 1.55;
      const portraitBaseY = isNarrow ? 0.42 : -0.06;
      portraitMesh.userData.baseX = portraitBaseX;
      portraitMesh.userData.baseY = portraitBaseY;
      portraitMesh.userData.narrowScale = isNarrow ? 0.78 : 1.0;

      shardGroups.forEach((g, idx) => {
        const cfg = SHARD_CONFIGS[idx];
        g.userData.baseX = isNarrow ? cfg.basePos[0] * 0.48 : cfg.basePos[0];
        g.userData.baseY = isNarrow ? cfg.basePos[1] * 0.72 + 0.15 : cfg.basePos[1];
        g.userData.baseZ = isNarrow ? cfg.basePos[2] - 0.8 : cfg.basePos[2];
        g.userData.scale = isNarrow ? 0.72 : 1.0;
      });
    };

    applyLayout(width, height);

    const onResize = () => {
      if (disposed || !renderer) return;
      const w = section.clientWidth || window.innerWidth;
      const h = section.clientHeight || window.innerHeight;
      applyLayout(w, h);
    };

    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
    const onPointerMove = (e: MouseEvent) => {
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.ty = -(e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    let targetScroll = 0;
    let currentScroll = 0;
    const updateScroll = () => {
      const h = Math.max(section.offsetHeight, window.innerHeight, 1);
      targetScroll = Math.max(0, Math.min(1, window.scrollY / h));
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    const clock = new THREE.Clock();
    let rafId = 0;
    let inView = true;

    const startLoop = () => {
      if (!disposed && inView && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };
    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const animate = () => {
      if (disposed || !renderer) return;
      rafId = inView && !document.hidden ? requestAnimationFrame(animate) : 0;

      const elapsed = clock.getElapsedTime();
      pointer.cx += (pointer.tx - pointer.cx) * 0.055;
      pointer.cy += (pointer.ty - pointer.cy) * 0.055;
      currentScroll += (targetScroll - currentScroll) * 0.1;

      const s = currentScroll;

      // Update GLSL royal navy & champagne gold smoke backdrop
      smokeMat.uniforms.uTime.value = elapsed;
      smokeMat.uniforms.uPointer.value.set(pointer.cx, pointer.cy);
      smokeMat.uniforms.uScroll.value = s;

      // Smooth camera parallax
      camera.position.x = pointer.cx * 0.24;
      camera.position.y = pointer.cy * 0.14 - s * 0.18;
      camera.lookAt(0.18, 0, -0.5);

      // Update portrait fade, parallax & subtle scroll recede
      if (portraitLoaded) {
        portraitFadeIn = Math.min(1, portraitFadeIn + 0.04);
      }
      const pBaseX = (portraitMesh.userData.baseX as number) ?? 1.55;
      const pBaseY = (portraitMesh.userData.baseY as number) ?? -0.06;
      const pNarrow = (portraitMesh.userData.narrowScale as number) ?? 1;
      portraitMesh.position.x = pBaseX - pointer.cx * 0.08 + s * 0.22;
      portraitMesh.position.y = pBaseY - pointer.cy * 0.05 - s * 0.12 + Math.sin(elapsed * 0.6) * 0.03;
      portraitMesh.position.z = -0.45 - s * 0.65;
      portraitMat.uniforms.uTime.value = elapsed;
      portraitMat.uniforms.uOpacity.value = portraitFadeIn * Math.max(0.12, 1.0 - s * 0.72) * (pNarrow < 1 ? 0.85 : 1.0);

      // Update 4 3D Glass Refraction Shards — ambient float + pointer banking + scroll fracture separation
      shardGroups.forEach((group, i) => {
        const cfg = SHARD_CONFIGS[i];
        const mat = shardMaterials[i];
        const bx = (group.userData.baseX as number) ?? cfg.basePos[0];
        const by = (group.userData.baseY as number) ?? cfg.basePos[1];
        const bz = (group.userData.baseZ as number) ?? cfg.basePos[2];
        const sc = (group.userData.scale as number) ?? 1;

        const floatY = Math.sin(elapsed * 0.72 + cfg.seed) * 0.07;
        const floatRot = Math.cos(elapsed * 0.48 + cfg.seed) * 0.02;

        group.position.set(
          bx + pointer.cx * cfg.parallax + cfg.exitPos[0] * s,
          by + floatY + pointer.cy * cfg.parallax * 0.65 + cfg.exitPos[1] * s,
          bz + cfg.exitPos[2] * s
        );

        group.rotation.set(
          cfg.baseRot[0] - pointer.cy * cfg.bank + cfg.exitRot[0] * s,
          cfg.baseRot[1] + pointer.cx * cfg.bank + cfg.exitRot[1] * s,
          cfg.baseRot[2] + floatRot + cfg.exitRot[2] * s
        );

        group.scale.setScalar(sc * (1 + s * 0.12));

        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uPointer.value.set(pointer.cx, pointer.cy);
        mat.uniforms.uOpacity.value = 0.14 * Math.max(0, 1 - s * 0.88);

        // Fade wireframe edge lines smoothly during fracture exit
        const lineA = group.children[1] as THREE.LineSegments | undefined;
        const lineB = group.children[2] as THREE.LineSegments | undefined;
        if (lineA && lineA.material instanceof THREE.LineBasicMaterial) {
          lineA.material.opacity = cfg.lineOpacity * Math.max(0, 1 - s * 0.92);
        }
        if (lineB && lineB.material instanceof THREE.LineBasicMaterial) {
          lineB.material.opacity = 0.22 * Math.max(0, 1 - s * 0.92);
        }
      });

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) startLoop();
        else stopLoop();
      },
      { rootMargin: '160px' }
    );
    observer.observe(section);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('scroll', updateScroll);
      disposables.forEach((d) => d.dispose());
      renderer?.dispose();
    };
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full h-[100svh] min-h-[640px] overflow-hidden bg-[#090e1c]"
    >
      {/* Real-Time Three.js WebGL Scene */}
      {!webglFailed ? (
        <canvas
          ref={canvasRef}
          data-engine="three.js"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        />
      ) : (
        /* Clean HTML/CSS fallback if WebGL is unavailable */
        <div
          ref={fallbackWrapRef}
          className="pointer-events-none absolute inset-0 overflow-hidden bg-[#090e1c]"
          aria-hidden="true"
        >
          {/* Royal navy & champagne gold nebula smoke fallback */}
          <div
            className="absolute right-[-6%] top-[4%] h-[92%] w-[68%] opacity-85 blur-[90px]"
            style={{
              background:
                'radial-gradient(ellipse 60% 62% at 58% 48%, rgba(232,213,183,0.34) 0%, rgba(207,169,110,0.22) 32%, rgba(37,55,102,0.44) 62%, transparent 82%)',
            }}
          />
          {/* Masked portrait fallback */}
          <div className="absolute bottom-0 right-[4%] top-[6%] flex w-[54%] max-w-[600px] items-end justify-end">
            <img
              src={BRAND.heroPortrait}
              alt=""
              className="hero-portrait-mask h-full w-full select-none object-cover object-top opacity-90"
              draggable={false}
            />
            <div
              className="hero-portrait-mask pointer-events-none absolute inset-0 mix-blend-color"
              style={{
                background:
                  'linear-gradient(125deg, rgba(207,169,110,0.55) 0%, rgba(15,24,48,0.18) 55%, rgba(9,14,28,0.35) 100%)',
              }}
            />
          </div>
          {/* 4 CSS glass shards fallback */}
          {[
            'right-[34%] top-[14%] h-[52%] w-[16%]',
            'right-[10%] top-[8%] h-[44%] w-[13%]',
            'right-[26%] bottom-[8%] h-[36%] w-[15%]',
            'right-[4%] bottom-[16%] h-[56%] w-[19%]',
          ].map((pos, idx) => (
            <div
              key={idx}
              className={`fb-shard absolute rounded-2xl border border-[#e8d5b7]/40 bg-[#182547]/22 backdrop-blur-sm transition-transform duration-150 ${pos}`}
              style={{
                boxShadow: 'inset 0 1px 0 rgba(250,245,236,0.26), 0 0 28px -8px rgba(207,169,110,0.32)',
                transform: `rotate(${idx % 2 === 0 ? -15 : -13}deg)`,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle left-side scrim ensuring ultra-crisp text contrast at all viewport widths */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            'linear-gradient(90deg, rgba(9,14,28,0.88) 0%, rgba(9,14,28,0.54) 38%, rgba(9,14,28,0.08) 66%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Bottom ambient fade seamlessly joining StatsStrip */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-28 bg-gradient-to-t from-[#090e1c] via-[#090e1c]/60 to-transparent"
        aria-hidden="true"
      />

      {/* Copy Overlay — left-aligned, scroll-scrubbed 3D depth tilt */}
      <div className="relative z-10 flex h-full w-full items-center">
        <div
          ref={copyRef}
          className={`pl-[6%] pr-6 max-w-[min(46rem,92%)] will-change-transform transition-opacity duration-700 ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transformOrigin: '20% 50%' }}
        >
          <p className="text-[#cfa96e] text-xs font-semibold uppercase tracking-[0.26em]">
            {BRAND.eyebrow}
          </p>

          <h1 className="mt-4 font-display font-light text-6xl sm:text-7xl md:text-8xl xl:text-[8.75rem] uppercase leading-[0.88] tracking-[0.01em] bg-gradient-to-b from-[#faf5ec] via-[#f0e1c6] to-[#cfa96e] bg-clip-text text-transparent">
            {BRAND.fullName}
          </h1>

          <p className="mt-5 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#f0e6d5]">
            {BRAND.roles[0]}
            <span className="mx-3 font-display italic text-[#cfa96e] text-lg">/</span>
            {BRAND.roles[1]}
          </p>

          <p className="mt-6 text-base sm:text-lg text-[#d8d0c2] max-w-md leading-relaxed">
            {BRAND.tagline}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <VenomButton
              label="EXPLORE MY WORK"
              onClick={() => onNavigate('#projects')}
              width={216}
              height={58}
            />

            <button
              type="button"
              onClick={() => onNavigate('#contact')}
              className="glass glass-hover rounded-full px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#faf5ec]"
            >
              Get In Touch
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
