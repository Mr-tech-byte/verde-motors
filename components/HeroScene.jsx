"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const ACID = 0xb6ff00;
const EMERALD = 0x00c853;

/** Soft radial sprite used for headlight bloom and floor glow. */
function makeGlowTexture(inner = "rgba(244,255,214,1)", outer = "rgba(182,255,0,0)") {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  gradient.addColorStop(0, inner);
  gradient.addColorStop(0.24, "rgba(200,255,80,0.72)");
  gradient.addColorStop(0.55, "rgba(140,255,0,0.22)");
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Deterministic pseudo-random generator so the particle field is stable. */
function makeRandom(seed = 7) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/**
 * Three.js showroom turntable.
 * Built procedurally from extruded silhouettes, wheels and emissive strips
 * so the page ships zero 3D model files. The scene is lazy-loaded from Hero,
 * pauses off-screen, lowers its pixel ratio on mobile and renders a single
 * still frame for prefers-reduced-motion.
 */
export default function HeroScene() {
  const containerRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return undefined;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 60);

    // Studio reflections without an external HDR file.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envTarget = pmrem.fromScene(room, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.62;

    const disposable = [];
    const track = (item) => {
      disposable.push(item);
      return item;
    };

    /* ----------------------------------------------------------
       World + car hierarchy
       ---------------------------------------------------------- */
    const car = new THREE.Group();
    car.rotation.order = "YXZ";
    car.rotation.y = -0.58;
    scene.add(car);

    const depth = 1.72;
    const bodyColor = new THREE.Color(0x171c19);

    /* ----------------------------------------------------------
       Body silhouette (side profile extruded across the width)
       Wheel arches are part of the silhouette, not holes, so the
       extruded mesh stays clean and watertight.
       ---------------------------------------------------------- */
    const profile = new THREE.Shape();
    profile.moveTo(-2.28, 0.46);
    profile.lineTo(-2.19, 0.46);
    profile.bezierCurveTo(-2.16, 0.9, -1.98, 1.1, -1.56, 1.1);
    profile.bezierCurveTo(-1.14, 1.1, -0.96, 0.9, -0.93, 0.46);
    profile.lineTo(0.93, 0.46);
    profile.bezierCurveTo(0.96, 0.9, 1.14, 1.1, 1.56, 1.1);
    profile.bezierCurveTo(1.98, 1.1, 2.16, 0.9, 2.19, 0.46);
    profile.lineTo(2.34, 0.49);
    profile.quadraticCurveTo(2.56, 0.62, 2.5, 0.82);
    profile.quadraticCurveTo(2.2, 0.94, 1.8, 1.02);
    profile.quadraticCurveTo(1.42, 1.15, 1.06, 1.36);
    profile.quadraticCurveTo(0.74, 1.56, 0.2, 1.6);
    profile.lineTo(-0.62, 1.58);
    profile.quadraticCurveTo(-1.16, 1.5, -1.5, 1.15);
    profile.lineTo(-2.24, 1.04);
    profile.quadraticCurveTo(-2.53, 0.96, -2.52, 0.74);
    profile.quadraticCurveTo(-2.44, 0.55, -2.28, 0.46);

    const bodyGeo = track(
      new THREE.ExtrudeGeometry(profile, {
        depth,
        steps: 1,
        curveSegments: 26,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.08,
        bevelSegments: 5,
      }),
    );
    bodyGeo.translate(0, 0, -depth / 2);

    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: bodyColor,
        metalness: 0.9,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.05,
      }),
    );
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    car.add(body);

    // Acid back-shell: a slightly inflated back-face copy reads as a neon rim.
    const shellMat = track(
      new THREE.MeshBasicMaterial({
        color: ACID,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const shell = new THREE.Mesh(bodyGeo, shellMat);
    shell.scale.set(1.018, 1.02, 1.03);
    car.add(shell);

    // Neon contour lines along the body's bevelled edges.
    const edgesGeo = track(new THREE.EdgesGeometry(bodyGeo, 38));
    const edgesMat = track(
      new THREE.LineBasicMaterial({
        color: ACID,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const edges = new THREE.LineSegments(edgesGeo, edgesMat);
    edges.scale.setScalar(1.003);
    car.add(edges);

    /* ----------------------------------------------------------
       Glasshouse panels, pillars and mirrors
       ---------------------------------------------------------- */
    const glassShape = new THREE.Shape();
    glassShape.moveTo(-1.34, 1.08);
    glassShape.lineTo(-0.64, 1.46);
    glassShape.quadraticCurveTo(-0.06, 1.55, 0.56, 1.45);
    glassShape.lineTo(1.14, 1.08);
    glassShape.quadraticCurveTo(0.0, 1.03, -1.34, 1.08);

    const glassGeo = track(new THREE.ShapeGeometry(glassShape, 20));
    const glassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x030807,
        metalness: 0.85,
        roughness: 0.06,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        envMapIntensity: 1.45,
        side: THREE.DoubleSide,
      }),
    );
    const glassFront = new THREE.Mesh(glassGeo, glassMat);
    glassFront.position.z = 0.962;
    car.add(glassFront);
    const glassRear = new THREE.Mesh(glassGeo, glassMat);
    glassRear.position.z = -0.962;
    car.add(glassRear);

    const trimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0b0d0c,
        metalness: 0.8,
        roughness: 0.3,
      }),
    );
    const pillarGeo = track(new THREE.BoxGeometry(0.055, 0.42, 0.03));
    [0.962, -0.962].forEach((z) => {
      const pillar = new THREE.Mesh(pillarGeo, trimMat);
      pillar.position.set(0.03, 1.29, z);
      pillar.rotation.z = -0.16;
      car.add(pillar);
    });

    // Slim acid line under the side glass.
    const glassLineGeo = track(new THREE.BoxGeometry(2.26, 0.016, 0.02));
    const glassLineMat = track(
      new THREE.MeshBasicMaterial({
        color: ACID,
        transparent: true,
        opacity: 0.8,
      }),
    );
    [0.966, -0.966].forEach((z) => {
      const line = new THREE.Mesh(glassLineGeo, glassLineMat);
      line.position.set(-0.14, 1.065, z);
      line.rotation.z = 0.015;
      car.add(line);
    });

    // Door mirrors
    const mirrorGeo = track(new THREE.BoxGeometry(0.22, 0.075, 0.14));
    [1.06, -1.06].forEach((z) => {
      const mirror = new THREE.Mesh(mirrorGeo, bodyMat);
      mirror.position.set(1.02, 1.11, z);
      mirror.rotation.y = z > 0 ? -0.22 : 0.22;
      car.add(mirror);
    });

    // Door shut lines
    const seamMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x040505,
        transparent: true,
        opacity: 0.85,
      }),
    );
    const seamGeo = track(new THREE.BoxGeometry(0.012, 0.5, 0.012));
    [0.962, -0.962].forEach((z) => {
      [0.16, -0.86].forEach((x) => {
        const seam = new THREE.Mesh(seamGeo, seamMat);
        seam.position.set(x, 0.78, z);
        seam.rotation.z = x > 0 ? 0.06 : 0.02;
        car.add(seam);
      });
      const handleGeo = track(new THREE.BoxGeometry(0.22, 0.028, 0.02));
      const handleMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x6f7772,
          metalness: 0.9,
          roughness: 0.25,
        }),
      );
      [-0.08, -0.95].forEach((x) => {
        const handle = new THREE.Mesh(handleGeo, handleMat);
        handle.position.set(x, 0.955, z);
        car.add(handle);
      });
    });

    // Rocker accent strips
    const stripGeo = track(new THREE.BoxGeometry(2.7, 0.018, 0.018));
    const stripMat = track(
      new THREE.MeshBasicMaterial({
        color: ACID,
        transparent: true,
        opacity: 0.85,
      }),
    );
    [0.956, -0.956].forEach((z) => {
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.position.set(0.0, 0.505, z);
      car.add(strip);
    });

    /* ----------------------------------------------------------
       Wheels — tyre + rim disc + spinning spoke pack
       ---------------------------------------------------------- */
    const tyreGeo = track(
      new THREE.CylinderGeometry(0.48, 0.48, 0.36, 48, 1),
    );
    tyreGeo.rotateX(Math.PI / 2);
    const tyreMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x070808,
        metalness: 0.25,
        roughness: 0.86,
      }),
    );

    const rimGeo = track(new THREE.CylinderGeometry(0.3, 0.32, 0.03, 36));
    rimGeo.rotateX(Math.PI / 2);
    const rimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x404642,
        metalness: 0.95,
        roughness: 0.22,
        envMapIntensity: 1.3,
      }),
    );

    const spokeGeo = track(new THREE.BoxGeometry(0.062, 0.27, 0.036));
    const spokeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xbec6c0,
        metalness: 0.95,
        roughness: 0.2,
        envMapIntensity: 1.4,
      }),
    );

    const acidBasic = track(
      new THREE.MeshBasicMaterial({
        color: ACID,
        toneMapped: false,
      }),
    );
    const ringGeo = track(new THREE.TorusGeometry(0.305, 0.009, 8, 64));
    const capGeo = track(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 24));
    capGeo.rotateX(Math.PI / 2);

    const wheels = [];
    const wheelPositions = [
      [-1.56, 0.5, 0.93],
      [-1.56, 0.5, -0.93],
      [1.56, 0.5, 0.93],
      [1.56, 0.5, -0.93],
    ];

    wheelPositions.forEach(([x, y, z]) => {
      const side = Math.sign(z);
      const wheel = new THREE.Group();
      wheel.position.set(x, y, z);

      const tyre = new THREE.Mesh(tyreGeo, tyreMat);
      wheel.add(tyre);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.z = side * 0.181;
      wheel.add(rim);

      const spin = new THREE.Group();
      spin.position.z = side * 0.2;

      for (let index = 0; index < 6; index += 1) {
        const pivot = new THREE.Group();
        pivot.rotation.z = (index / 6) * Math.PI * 2;
        const spoke = new THREE.Mesh(spokeGeo, spokeMat);
        spoke.position.y = 0.158;
        pivot.add(spoke);
        spin.add(pivot);
      }

      const neonRing = new THREE.Mesh(ringGeo, acidBasic);
      neonRing.position.z = side * 0.012;
      spin.add(neonRing);

      const cap = new THREE.Mesh(capGeo, acidBasic);
      cap.position.z = side * 0.022;
      spin.add(cap);

      wheel.add(spin);
      wheel.userData.spin = spin;
      car.add(wheel);
      wheels.push(wheel);
    });

    /* ----------------------------------------------------------
       Lights: front light bar, twin headlamps, rear blade
       ---------------------------------------------------------- */
    const glowTexture = track(makeGlowTexture());
    const heatLampMaterial = track(
      new THREE.MeshBasicMaterial({
        color: 0xeaffc0,
        toneMapped: false,
      }),
    );
    const rearLampMaterial = track(
      new THREE.MeshBasicMaterial({
        color: ACID,
        toneMapped: false,
      }),
    );

    const frontBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.035, 0.032, 1.42)),
      heatLampMaterial,
    );
    frontBar.position.set(2.548, 0.865, 0);
    car.add(frontBar);

    const headLampGeo = track(new THREE.BoxGeometry(0.035, 0.075, 0.3));
    [-0.64, 0.64].forEach((z) => {
      const lamp = new THREE.Mesh(headLampGeo, heatLampMaterial);
      lamp.position.set(2.532, 0.805, z);
      car.add(lamp);
    });

    const rearBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.035, 0.04, 1.48)),
      rearLampMaterial,
    );
    rearBar.position.set(-2.535, 0.97, 0);
    car.add(rearBar);

    const headSprites = [];
    [-0.62, 0.62].forEach((z) => {
      const spriteMat = track(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color: 0xe9ffb8,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(2.63, 0.84, z);
      sprite.scale.set(0.86, 0.86, 1);
      car.add(sprite);
      headSprites.push(sprite);
    });

    const rearGlowMat = track(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0x8cff00,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const rearGlow = new THREE.Sprite(rearGlowMat);
    rearGlow.position.set(-2.64, 0.97, 0);
    rearGlow.scale.set(1.5, 0.9, 1);
    car.add(rearGlow);

    // Real spotlights for the road ahead. They live inside `car`, so beams
    // follow the turntable rotation automatically.
    const headLights = [];
    [-0.56, 0.56].forEach((z) => {
      const light = new THREE.SpotLight(
        0xdfff9e,
        5,
        11,
        Math.PI / 7,
        0.85,
        1.6,
      );
      light.position.set(2.5, 0.86, z);
      light.target.position.set(7, 0.1, z * 2.1);
      car.add(light);
      car.add(light.target);
      headLights.push(light);
    });

    /* ----------------------------------------------------------
       Lighting rig
       ---------------------------------------------------------- */
    const ambient = new THREE.AmbientLight(0xbfd6c8, 0.14);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(4.5, 7, 5.5);
    scene.add(keyLight);

    const coolRim = new THREE.DirectionalLight(0x8fa89b, 1.2);
    coolRim.position.set(-5, 4, -5);
    scene.add(coolRim);

    const greenRim = new THREE.PointLight(ACID, 11, 10, 2);
    greenRim.position.set(-3.7, 2.6, -2.8);
    scene.add(greenRim);

    const emeraldRim = new THREE.PointLight(EMERALD, 7, 9, 2);
    emeraldRim.position.set(3.4, 1.6, -3.4);
    scene.add(emeraldRim);

    const underLight = new THREE.PointLight(ACID, 2.5, 5, 2);
    underLight.position.set(0, 0.25, 0);
    scene.add(underLight);

    /* ----------------------------------------------------------
       No floor mesh: the car floats on additive underglow, which
       keeps the backdrop seamless black and avoids a grey horizon.
       Turntable rings + particles
       ---------------------------------------------------------- */
    const underGlowMat = track(
      new THREE.MeshBasicMaterial({
        map: glowTexture,
        color: 0x86d800,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const underGlow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(6.6, 3.3)),
      underGlowMat,
    );
    underGlow.rotation.x = -Math.PI / 2;
    underGlow.position.y = 0.012;
    scene.add(underGlow);

    const stage = new THREE.Group();
    stage.position.y = 0.016;
    scene.add(stage);

    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: ACID,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const ringOne = new THREE.Mesh(
      track(new THREE.RingGeometry(2.88, 2.9, 128)),
      ringMat,
    );
    ringOne.rotation.x = -Math.PI / 2;
    stage.add(ringOne);

    const ringMatSoft = track(
      new THREE.MeshBasicMaterial({
        color: ACID,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const ringTwo = new THREE.Mesh(
      track(new THREE.RingGeometry(3.72, 3.735, 128)),
      ringMatSoft,
    );
    ringTwo.rotation.x = -Math.PI / 2;
    stage.add(ringTwo);

    // Radial tick marks on the turntable
    const tickPositions = [];
    for (let index = 0; index < 72; index += 1) {
      const angle = (index / 72) * Math.PI * 2;
      const inner = index % 6 === 0 ? 3.06 : 3.18;
      const outer = 3.38;
      tickPositions.push(
        Math.cos(angle) * inner,
        0,
        Math.sin(angle) * inner,
        Math.cos(angle) * outer,
        0,
        Math.sin(angle) * outer,
      );
    }
    const tickGeo = track(new THREE.BufferGeometry());
    tickGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(tickPositions, 3),
    );
    const tickMat = track(
      new THREE.LineBasicMaterial({
        color: ACID,
        transparent: true,
        opacity: 0.38,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const ticks = new THREE.LineSegments(tickGeo, tickMat);
    stage.add(ticks);

    // Floating dust in the studio air
    const random = makeRandom(19);
    const particleCount = 240;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index += 1) {
      particlePositions[index * 3] = (random() - 0.5) * 14;
      particlePositions[index * 3 + 1] = 0.15 + random() * 5.2;
      particlePositions[index * 3 + 2] = (random() - 0.5) * 12 - 1.5;
    }
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3),
    );
    const particleMat = track(
      new THREE.PointsMaterial({
        color: 0xc8ff5a,
        size: 0.022,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    /* ----------------------------------------------------------
       Camera, resize, interaction
       ---------------------------------------------------------- */
    const cameraBase = new THREE.Vector3(5.2, 2.55, 8.25);
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, glow: 0 };
    const lastPointer = { x: 0, y: 0 };
    const lookTarget = new THREE.Vector3(-0.1, 1.12, 0);

    const applyCamera = (mobile) => {
      const aspect = container.clientWidth / Math.max(container.clientHeight, 1);
      camera.aspect = aspect;
      camera.fov = mobile ? 36 : 30;
      // Portrait viewports see a much narrower horizontal field, so the
      // mobile camera pulls back to keep the whole car in frame.
      cameraBase.set(
        mobile ? 5.9 : 5.2,
        mobile ? 4.7 : 2.55,
        mobile ? 21.2 : 8.25,
      );
      // Aim above the roof on mobile to push the car lower, between CTAs and stats.
      lookTarget.set(mobile ? 0 : -0.1, mobile ? 2.15 : 1.12, 0);
      camera.position.copy(cameraBase);
      camera.lookAt(lookTarget);
      camera.updateProjectionMatrix();
    };

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      const mobile = w < 820 || w / h < 0.9;
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75),
      );
      renderer.setSize(w, h, false);
      applyCamera(mobile);
      if (reduceMotion) renderer.render(scene, camera);
    };

    resize();

    let inView = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const onPointerMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = (event.clientY / window.innerHeight) * 2 - 1;

      const dx = event.clientX - lastPointer.x;
      const dy = event.clientY - lastPointer.y;
      lastPointer.x = event.clientX;
      lastPointer.y = event.clientY;
      // Moving the mouse charges the headlights; they cool down when idle.
      pointer.glow = Math.min(1.4, pointer.glow + Math.sqrt(dx * dx + dy * dy) * 0.012);
    };

    if (!reduceMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    /* ----------------------------------------------------------
       Animation loop
       ---------------------------------------------------------- */
    let frame = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let firstFrame = true;

    const renderFrame = (now) => {
      frame = requestAnimationFrame(renderFrame);
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!inView || document.hidden) return;

      if (reduceMotion) {
        renderer.render(scene, camera);
        return;
      }

      elapsed += delta;

      // Smooth pointer easing (frame-rate independent)
      const ease = 1 - Math.exp(-delta * 3.6);
      pointer.x += (pointer.targetX - pointer.x) * ease;
      pointer.y += (pointer.targetY - pointer.y) * ease;
      pointer.glow *= Math.exp(-delta * 1.15);

      // Slow showroom turntable + cursor-driven tilt.
      const yaw = -0.58 + elapsed * 0.105 + pointer.x * 0.32;
      const tiltX = pointer.y * 0.06;
      const tiltZ = -pointer.x * 0.035;
      car.rotation.y = yaw;
      car.rotation.x += (tiltX - car.rotation.x) * ease;
      car.rotation.z += (tiltZ - car.rotation.z) * ease;
      car.position.y = Math.sin(elapsed * 0.9) * 0.022;

      // Subtle wheel roll while the turntable turns.
      const wheelAngle = elapsed * -0.42;
      for (let index = 0; index < wheels.length; index += 1) {
        wheels[index].userData.spin.rotation.z = wheelAngle;
      }

      // Headlights flare with pointer velocity.
      const heat = 1 + pointer.glow * 2.2;
      for (let index = 0; index < headLights.length; index += 1) {
        headLights[index].intensity = 5 * heat;
      }
      for (let index = 0; index < headSprites.length; index += 1) {
        const sprite = headSprites[index];
        const scale = 0.86 + pointer.glow * 0.42 + Math.sin(elapsed * 2.1 + index) * 0.025;
        sprite.scale.set(scale, scale, 1);
        sprite.material.opacity = 0.58 + pointer.glow * 0.2;
      }
      heatLampMaterial.color.setRGB(0.92, 1.0, 0.72);
      heatLampMaterial.color.multiplyScalar(1 + pointer.glow * 0.35);
      greenRim.intensity = 11 + pointer.glow * 5 + Math.sin(elapsed * 1.2) * 1.2;
      emeraldRim.intensity = 7 + Math.sin(elapsed * 0.8 + 1) * 1.2;

      // Parallax camera breathing.
      camera.position.x = cameraBase.x + pointer.x * 0.46;
      camera.position.y = cameraBase.y - pointer.y * 0.26;
      camera.lookAt(lookTarget);

      // Stage + atmosphere
      stage.rotation.y = elapsed * 0.045;
      particles.rotation.y = elapsed * 0.018;
      particles.position.y = Math.sin(elapsed * 0.3) * 0.08;
      underGlowMat.opacity = 0.32 + Math.sin(elapsed * 1.1) * 0.04;

      renderer.render(scene, camera);

      if (firstFrame) {
        firstFrame = false;
        setReady(true);
      }
    };

    if (reduceMotion) {
      renderer.render(scene, camera);
      setReady(true);
    } else {
      frame = requestAnimationFrame(renderFrame);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      renderer.dispose();
      envTarget.dispose();
      pmrem.dispose();
      room.dispose?.();
      disposable.forEach((item) => {
        if (item && typeof item.dispose === "function") item.dispose();
      });
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (failed) {
    return (
      <div className="hero-scene-fallback" aria-hidden="true">
        <span />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`hero-scene ${ready ? "is-ready" : ""}`}
      aria-hidden="true"
    />
  );
}
