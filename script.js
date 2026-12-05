import * as THREE from "three";

const $ = (selector) => document.querySelector(selector);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   TECHNORA 4.0 — CINEMATIC THREE.JS UNIVERSE + ROBOT
========================================================= */

function createUniverse(canvas, intensity = 1) {
  if (!canvas) return null;

  let renderer, scene, camera, frame = 0;
  let resizeObserver, visibilityObserver;
  let active = false, inView = false, requestedActive = true;
  let pointerX = 0, pointerY = 0;
  let animate = () => {};

  const clock = new THREE.Clock();

  const isAllowed = () => {
    if (canvas.id === "universeCanvas") {
      return !$("#gateScreen")?.classList.contains("entered");
    }
    if (canvas.id === "heroCanvas") {
      return $("#mainSite")?.classList.contains("unlocked");
    }
    if (canvas.id === "exitCanvas") {
      return $("#exitScreen")?.classList.contains("active");
    }
    return true;
  };

  const stop = () => {
    active = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };

  const renderOnce = () => {
    if (renderer && scene && camera) renderer.render(scene, camera);
  };

  const start = () => {
    if (
      active || !requestedActive || !inView ||
      document.visibilityState !== "visible" || !isAllowed()
    ) return;

    if (reducedMotion) {
      renderOnce();
      return;
    }

    active = true;
    clock.start();
    frame = requestAnimationFrame(animate);
  };

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
      depth: true,
      stencil: false
    });

    const pixelCap = matchMedia("(max-width: 700px)").matches ? 1.05 : 1.35;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, pixelCap));
    renderer.setSize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(48, 1, 0.1, 150);
    camera.position.set(0, 0, 15);

    scene.add(new THREE.AmbientLight(0x9ebbd0, 1.2));

    const keyLight = new THREE.PointLight(0xb9dfff, 90, 55);
    keyLight.position.set(-5, 5, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x668eb4, 100, 50);
    rimLight.position.set(6, -3, -4);
    scene.add(rimLight);

    const warmLight = new THREE.PointLight(0xb9a27a, 30, 35);
    warmLight.position.set(0, -5, 5);
    scene.add(warmLight);

    const starGeometry = new THREE.BufferGeometry();
    const starCount = Math.round(430 * intensity);
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 55;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 35;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 45;
    }

    starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({
        color: 0xc9e4f5,
        size: 0.045,
        transparent: true,
        opacity: 0.85
      })
    );
    scene.add(stars);

    const universe = new THREE.Group();
    scene.add(universe);

    const chrome = new THREE.MeshStandardMaterial({
      color: 0x9baab4, metalness: 0.96, roughness: 0.2
    });
    const darkChrome = new THREE.MeshStandardMaterial({
      color: 0x202b35, metalness: 0.9, roughness: 0.28
    });
    const blueGlass = new THREE.MeshPhysicalMaterial({
      color: 0x4e9bc8, metalness: 0.55, roughness: 0.12,
      transparent: true, opacity: 0.72, clearcoat: 1
    });
    const gold = new THREE.MeshStandardMaterial({
      color: 0x9d8966, metalness: 0.88, roughness: 0.25
    });

    /* Planet and rings */
    const planet = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.2, 3),
      new THREE.MeshStandardMaterial({
        color: 0x536573, metalness: 0.78, roughness: 0.48
      })
    );
    planet.position.set(3.9, -0.4, -4);
    universe.add(planet);

    const planetGlow = new THREE.Mesh(
      new THREE.SphereGeometry(2.32, 32, 32),
      new THREE.MeshBasicMaterial({
        color: 0x4d9bd0, transparent: true, opacity: 0.08,
        side: THREE.BackSide
      })
    );
    planetGlow.position.copy(planet.position);
    universe.add(planetGlow);

    const planetRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.1, 0.025, 6, 96),
      new THREE.MeshStandardMaterial({
        color: 0x8abbdc, metalness: 0.8, roughness: 0.24,
        emissive: 0x18354b, emissiveIntensity: 0.4
      })
    );
    planetRing.position.copy(planet.position);
    planetRing.rotation.set(1.1, 0.2, 0.25);
    universe.add(planetRing);

    const secondRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.012, 5, 96), gold
    );
    secondRing.position.copy(planet.position);
    secondRing.rotation.set(1.18, 0.15, 0.1);
    universe.add(secondRing);

    /* Floating geometry */
    const objects = [];
    for (let i = 0; i < 8; i++) {
      const group = new THREE.Group();
      const size = 0.25 + Math.random() * 0.55;
      const geometry = i % 3 === 0
        ? new THREE.OctahedronGeometry(size, 0)
        : new THREE.BoxGeometry(size, size * (1 + Math.random()), size);
      const material = i % 4 === 0 ? gold : i % 2 ? chrome : darkChrome;
      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.set(Math.random(), Math.random(), Math.random());
      group.add(mesh);
      group.add(new THREE.Mesh(
        new THREE.EdgesGeometry(geometry),
        new THREE.LineBasicMaterial({
          color: 0x8fc9ef, transparent: true, opacity: 0.35
        })
      ));
      group.position.set(
        (Math.random() - 0.5) * 19,
        (Math.random() - 0.5) * 11,
        -2 - Math.random() * 10
      );
      group.userData.baseY = group.position.y;
      universe.add(group);
      objects.push(group);
    }

    /* Three-dimensional portal */
    const portalGroup = new THREE.Group();
    portalGroup.add(new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.09, 10, 100), chrome
    ));
    portalGroup.add(new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.025, 6, 100), blueGlass
    ));
    portalGroup.add(new THREE.Mesh(
      new THREE.CircleGeometry(2.72, 48),
      new THREE.MeshBasicMaterial({
        color: 0x0c1a28, transparent: true, opacity: 0.72
      })
    ));
    const portalLight = new THREE.PointLight(0x6bb8ee, 70, 14);
    portalLight.position.z = 1;
    portalGroup.add(portalLight);
    portalGroup.position.set(-4.2, 0.1, -3);
    portalGroup.rotation.z = -0.12;
    universe.add(portalGroup);

    /* =====================================================
       CINEMATIC ARCHITECTURE — CHROME MONOLITHS + ENERGY FIELD
       Procedural geometry keeps the universe image-free.
    ===================================================== */
    const architecture = new THREE.Group();
    universe.add(architecture);
    const monoliths = [];

    const monolithMaterial = new THREE.MeshStandardMaterial({
      color: 0x778894, metalness: 0.98, roughness: 0.19,
      emissive: 0x102536, emissiveIntensity: 0.28
    });
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x9ed8ff, transparent: true, opacity: 0.42
    });
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0x5ebaff, transparent: true, opacity: 0.72
    });

    [-1, 1].forEach((side) => {
      for (let i = 0; i < 3; i++) {
        const height = 2.8 + i * 0.95 + Math.random() * 0.7;
        const width = 0.42 + Math.random() * 0.34;
        const tower = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(width, height, 0.55 + Math.random() * 0.25),
          monolithMaterial
        );
        body.position.y = height / 2;
        tower.add(body);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), edgeMaterial);
        edges.position.copy(body.position);
        tower.add(edges);
        const lightStrip = new THREE.Mesh(
          new THREE.BoxGeometry(0.025, height * 0.72, 0.018), glowMaterial
        );
        lightStrip.position.set(side * width * 0.28, height * 0.5, 0.29);
        tower.add(lightStrip);
        tower.position.set(side * (5.3 + i * 1.25), -4.15, -5.5 - i * 1.6);
        tower.rotation.z = side * (0.035 + i * 0.025);
        tower.userData.baseY = tower.position.y;
        architecture.add(tower);
        monoliths.push(tower);
      }
    });

    const energyRings = new THREE.Group();
    [2.35, 2.75, 3.15].forEach((radius, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, i === 1 ? 0.018 : 0.009, 6, 100),
        i === 1 ? blueGlass : chrome
      );
      ring.rotation.set(1.12 + i * 0.12, 0.18, i * 0.22);
      energyRings.add(ring);
    });
    energyRings.position.set(0, -2.45, -8.5);
    architecture.add(energyRings);

    const floorGrid = new THREE.GridHelper(42, 42, 0x4b8ab4, 0x243c4e);
    floorGrid.position.set(0, -4.35, -5.5);
    floorGrid.material.transparent = true;
    floorGrid.material.opacity = 0.2;
    architecture.add(floorGrid);

    const dustGeometry = new THREE.BufferGeometry();
    const dustCount = Math.round(220 * intensity);
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 28;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      dustPositions[i * 3 + 2] = -2 - Math.random() * 24;
    }
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      color: 0x9dd7fb, size: 0.035, transparent: true, opacity: 0.62,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    architecture.add(dust);

    /* Resize */
    const resize = () => {
      if (!renderer || !camera) return;
      const width = Math.max(1, canvas.clientWidth || innerWidth);
      const height = Math.max(1, canvas.clientHeight || innerHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (reducedMotion) renderOnce();
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    /* Pointer parallax */
    const onMove = (event) => {
      pointerX = (event.clientX / innerWidth - 0.5) * 0.55;
      pointerY = (event.clientY / innerHeight - 0.5) * 0.3;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    /* Animation */
    animate = () => {
      if (!active) return;
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      stars.rotation.y = t * 0.008;
      planet.rotation.y = t * 0.055;
      planet.rotation.x = Math.sin(t * 0.12) * 0.07;
      planetRing.rotation.z = t * 0.06;
      secondRing.rotation.z = -t * 0.045;

      portalGroup.rotation.z = -0.12 + Math.sin(t * 0.3) * 0.03;
      portalGroup.scale.setScalar(1 + Math.sin(t * 0.8) * 0.018);

      objects.forEach((object, i) => {
        object.rotation.x = t * (0.07 + i * 0.002);
        object.rotation.y = t * 0.09;
        object.position.y = object.userData.baseY + Math.sin(t * 0.5 + i) * 0.12;
      });

      architecture.rotation.y = Math.sin(t * 0.12) * 0.018;
      energyRings.rotation.z = t * 0.035;
      dust.rotation.y = t * 0.012;
      monoliths.forEach((tower, i) => {
        tower.position.y = tower.userData.baseY + Math.sin(t * 0.45 + i) * 0.045;
      });

      camera.position.x += (pointerX - camera.position.x) * 0.025;
      camera.position.y += (-pointerY - camera.position.y) * 0.025;
      camera.lookAt(0, 0, -1);
      renderer.render(scene, camera);
    };

    /* Visibility and tab management */
    if ("IntersectionObserver" in window) {
      visibilityObserver = new IntersectionObserver((entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (inView) start();
        else stop();
      }, { threshold: 0.01 });
      visibilityObserver.observe(canvas);
    } else {
      inView = true;
      start();
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return {
      setActive(allowed) {
        requestedActive = allowed;
        if (allowed) start();
        else stop();
      },
      destroy() {
        stop();
        visibilityObserver?.disconnect();
        resizeObserver?.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        scene?.traverse((object) => {
          object.geometry?.dispose();
          if (object.material) {
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
        renderer?.dispose();
      }
    };
  } catch (error) {
    console.warn("3D background unavailable; CSS fallback remains active.", error);
    return null;
  }
}

/* Initialize environments */
const gateUniverse = createUniverse($("#universeCanvas"), 0.8);
const heroUniverse = createUniverse($("#heroCanvas"), 0.55);
const exitUniverse = createUniverse($("#exitCanvas"), 0.4);
heroUniverse?.setActive(false);
exitUniverse?.setActive(false);


/* =========================================================
   THE WORLD ENGINE — DEDICATED REAL-TIME 3D ENVIRONMENT
   A second 3D scene gives the visitor a new environment to
   discover after the entrance and hero sequence.
========================================================= */
function createWorldScene(canvas) {
  if (!canvas) return null;
  let renderer, scene, camera, raf = 0, visible = false, running = false;
  let resizeObserver, intersectionObserver;
  let pointerX = 0, pointerY = 0;
  const clock = new THREE.Clock();
  const reduced = reducedMotion;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas, alpha: true, antialias: false,
      powerPreference: "low-power", stencil: false
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, matchMedia("(max-width: 700px)").matches ? 1 : 1.25));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07111b, 0.035);
    camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 1.2, 12.5);

    scene.add(new THREE.HemisphereLight(0xb9d9ed, 0x101722, 1.45));
    const key = new THREE.DirectionalLight(0xe0f2ff, 2.2);
    key.position.set(-5, 7, 8); scene.add(key);
    const blue = new THREE.PointLight(0x4b9ed4, 42, 22);
    blue.position.set(5, 1, -1); scene.add(blue);
    const warm = new THREE.PointLight(0xb9a27a, 17, 18);
    warm.position.set(-4, -3, 3); scene.add(warm);

    const chrome = new THREE.MeshStandardMaterial({ color: 0xaab8c2, metalness: 0.96, roughness: 0.19 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x202c37, metalness: 0.92, roughness: 0.26 });
    const blueGlass = new THREE.MeshPhysicalMaterial({ color: 0x4c9bc9, metalness: 0.56, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.82 });
    const gold = new THREE.MeshStandardMaterial({ color: 0x9c8967, metalness: 0.9, roughness: 0.24 });
    const world = new THREE.Group(); scene.add(world);

    // Central dimensional core.
    const coreGroup = new THREE.Group(); world.add(coreGroup);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.48, 4), new THREE.MeshPhysicalMaterial({
      color: 0x879ba9, metalness: 0.92, roughness: 0.22, clearcoat: 1,
      emissive: 0x102b40, emissiveIntensity: 0.28
    }));
    coreGroup.add(core);
    const innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.82, 32, 24), new THREE.MeshBasicMaterial({ color: 0x397da8, transparent: true, opacity: 0.22 }));
    coreGroup.add(innerCore);

    const rings = new THREE.Group(); coreGroup.add(rings);
    [2.05, 2.42, 2.8].forEach((radius, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, i === 1 ? 0.026 : 0.012, 8, 120), i === 1 ? blueGlass : (i === 2 ? gold : chrome));
      ring.rotation.set(1.12 + i * 0.24, 0.18 + i * 0.12, i * 0.3);
      rings.add(ring);
    });

    // A floating architectural frame creates a sense of scale.
    const architecture = new THREE.Group(); world.add(architecture);
    const towers = [];
    for (let side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const h = 2.2 + i * 0.52 + Math.random() * 0.55;
        const w = 0.28 + Math.random() * 0.22;
        const pillar = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.42), i % 3 === 0 ? gold : chrome);
        body.position.y = h / 2; pillar.add(body);
        const edge = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: 0x8ccfff, transparent: true, opacity: 0.42 }));
        edge.position.copy(body.position); pillar.add(edge);
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.025, h * 0.64, 0.018), new THREE.MeshBasicMaterial({ color: 0x68b9ed, transparent: true, opacity: 0.72 }));
        slit.position.set(side * w * 0.2, h * 0.52, 0.22); pillar.add(slit);
        pillar.position.set(side * (3.9 + i * 0.78), -2.7, -1.8 - i * 0.7);
        pillar.rotation.z = side * (0.025 + i * 0.014);
        pillar.userData.baseY = pillar.position.y;
        architecture.add(pillar); towers.push(pillar);
      }
    }

    // Small floating metallic fragments, deliberately sparse.
    const fragments = [];
    for (let i = 0; i < 13; i++) {
      const geometry = i % 2 ? new THREE.OctahedronGeometry(0.12 + Math.random() * 0.2, 0) : new THREE.BoxGeometry(0.16, 0.16, 0.16);
      const mesh = new THREE.Mesh(geometry, i % 4 === 0 ? gold : (i % 2 ? dark : chrome));
      mesh.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 5.2, -1 - Math.random() * 6);
      mesh.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
      mesh.userData.base = mesh.position.clone();
      world.add(mesh); fragments.push(mesh);
    }

    // Fine distant particles provide depth without a heavy post-processing pass.
    const count = matchMedia("(max-width: 700px)").matches ? 240 : 420;
    const points = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      points[i * 3] = (Math.random() - 0.5) * 22;
      points[i * 3 + 1] = (Math.random() - 0.5) * 12;
      points[i * 3 + 2] = -2 - Math.random() * 18;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
    const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xa8d9f6, size: 0.028, transparent: true, opacity: 0.65, depthWrite: false }));
    scene.add(particles);

    const resize = () => {
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (reduced) renderer.render(scene, camera);
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const onPointer = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerY = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    canvas.addEventListener('pointermove', onPointer, { passive: true });

    const render = () => {
      if (!running) return;
      raf = requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      coreGroup.rotation.y = t * 0.12;
      coreGroup.rotation.x = Math.sin(t * 0.32) * 0.07;
      coreGroup.position.y = Math.sin(t * 0.55) * 0.13;
      rings.rotation.z = t * 0.045;
      architecture.rotation.y = Math.sin(t * 0.16) * 0.025;
      towers.forEach((tower, i) => { tower.position.y = tower.userData.baseY + Math.sin(t * 0.5 + i) * 0.045; });
      fragments.forEach((item, i) => {
        item.rotation.x += 0.0015 + i * 0.00008;
        item.rotation.y += 0.002;
        item.position.y = item.userData.base.y + Math.sin(t * 0.55 + i) * 0.16;
      });
      particles.rotation.y = t * 0.009;
      camera.position.x += (pointerX * 0.38 - camera.position.x) * 0.025;
      camera.position.y += (1.2 - pointerY * 0.22 - camera.position.y) * 0.025;
      camera.lookAt(0, 0, -0.7);
      renderer.render(scene, camera);
    };

    const start = () => {
      if (running || !visible || document.visibilityState !== 'visible') return;
      if (reduced) { renderer.render(scene, camera); return; }
      running = true; clock.start(); raf = requestAnimationFrame(render);
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); raf = 0; };
    intersectionObserver = new IntersectionObserver((entries) => {
      visible = !!entries[0]?.isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: 0.05 });
    intersectionObserver.observe(canvas);
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' ? start() : stop());
    canvas.classList.add('webgl-ready');
    canvas.closest('.world-stage')?.classList.add('webgl-ready');
    return { destroy() {
      stop(); intersectionObserver?.disconnect(); resizeObserver?.disconnect();
      canvas.removeEventListener('pointermove', onPointer);
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose());
      });
      renderer.dispose();
    }};
  } catch (error) {
    console.warn('World 3D scene unavailable; CSS scene remains visible.', error);
    return null;
  }
}

const worldUniverse = createWorldScene($('#worldCanvas'));

/* =========================================================
   SLIDING / SWIPING GATE
========================================================= */
const gate = $("#gateScreen");
const portal = $("#portal");
const slider = $("#gateSlider");
const sliderArrow = $(".slider-arrow");
const sliderShell = $("#sliderShell");
const gateHint = $("#gateHint");
const mainSite = $("#mainSite");

let gateOpened = false;
let pointerStart = null;
let swipeAmount = 0;
let activePointerId = null;

function updateGate(value) {
  if (gateOpened || !slider) return;
  const progress = Math.max(0, Math.min(100, value));
  slider.value = progress;

  if (sliderArrow) {
    sliderArrow.style.left = `calc(${progress}% - ${42 * progress / 100}px + 5px)`;
  }
  portal?.style.setProperty("--gate-progress", String(progress / 100));
  if (progress >= 100) openGate();
}

function openGate() {
  if (gateOpened || !gate || !mainSite) return;
  gateOpened = true;
  if (slider) slider.value = 100;
  portal?.classList.add("open");
  $("#gateFlash")?.classList.add("burst");

  if (gateHint) gateHint.textContent = "PORTAL OPEN — MOVING THROUGH THE DIMENSION";

  const passThrough = reducedMotion ? 80 : 650;
  const revealDelay = reducedMotion ? 180 : 2250;

  window.setTimeout(() => gate.classList.add("traversing"), passThrough);

  window.setTimeout(() => {
    gate.classList.add("entered");
    mainSite.inert = false;
    mainSite.classList.add("unlocked");
    gateUniverse?.setActive(false);
    heroUniverse?.setActive(true);
    document.body.classList.remove("locked");
    window.scrollTo({ top: 0, behavior: "auto" });
  }, revealDelay);
}

slider?.addEventListener("input", () => updateGate(Number(slider.value)));

sliderShell?.addEventListener("pointerdown", (event) => {
  if (gateOpened) return;
  pointerStart = event.clientX;
  swipeAmount = Number(slider?.value || 0);
  activePointerId = event.pointerId;
  sliderShell.setPointerCapture?.(event.pointerId);
});

sliderShell?.addEventListener("pointermove", (event) => {
  if (pointerStart === null || gateOpened || event.pointerId !== activePointerId) return;
  const distance = event.clientX - pointerStart;
  const range = Math.max(140, sliderShell.clientWidth - 50);
  updateGate(swipeAmount + distance / range * 100);
});

function resetGatePointer() {
  pointerStart = null;
  activePointerId = null;
}
["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => {
  sliderShell?.addEventListener(name, resetGatePointer);
});

let swipeStart = null;
portal?.addEventListener("touchstart", (event) => {
  if (gateOpened || !event.touches.length) return;
  swipeStart = event.touches[0].clientX;
}, { passive: true });

portal?.addEventListener("touchmove", (event) => {
  if (swipeStart === null || gateOpened || !event.touches.length) return;
  const currentX = event.touches[0].clientX;
  const delta = currentX - swipeStart;
  if (delta > 0) updateGate(Number(slider?.value || 0) + delta * 0.24);
  swipeStart = currentX;
}, { passive: true });

portal?.addEventListener("touchend", () => { swipeStart = null; }, { passive: true });

/* =========================================================
   NAVIGATION
========================================================= */
const menuToggle = $("#menuToggle");
const navLinks = $("#navLinks");

menuToggle?.addEventListener("click", () => navLinks?.classList.toggle("open"));
navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

/* =========================================================
   SCROLL REVEAL
========================================================= */
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("visible"));
}

window.addEventListener("scroll", () => {
  const progress = $("#scrollProgress");
  if (!progress) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
}, { passive: true });

/* =========================================================
   EVENT CARD DEPTH EFFECT
========================================================= */
document.querySelectorAll(".event-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (matchMedia("(pointer: coarse)").matches) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--card-x", `${(x + 0.5) * 100}%`);
    card.style.setProperty("--card-y", `${(y + 0.5) * 100}%`);
    card.style.transform = `translateY(-7px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
  });
  card.addEventListener("pointerleave", () => { card.style.transform = ""; });
});

/* =========================================================
   CINEMATIC INTERACTION LAYER
   Gentle pointer response, section focus and scroll atmosphere.
========================================================= */
const finePointer = matchMedia("(pointer: fine)").matches;
let interactionFrame = 0;
let pointerTargetX = 0;
let pointerTargetY = 0;
let pointerCurrentX = 0;
let pointerCurrentY = 0;

if (finePointer) {
  window.addEventListener("pointermove", (event) => {
    pointerTargetX = (event.clientX / Math.max(1, innerWidth) - 0.5) * 2;
    pointerTargetY = (event.clientY / Math.max(1, innerHeight) - 0.5) * 2;
    if (interactionFrame) return;
    interactionFrame = requestAnimationFrame(() => {
      pointerCurrentX += (pointerTargetX - pointerCurrentX) * 0.22;
      pointerCurrentY += (pointerTargetY - pointerCurrentY) * 0.22;
      document.documentElement.style.setProperty("--pointer-x", `${pointerCurrentX * 10}px`);
      document.documentElement.style.setProperty("--pointer-y", `${pointerCurrentY * 8}px`);
      interactionFrame = 0;
    });
  }, { passive: true });
}

const cinematicSections = document.querySelectorAll("main section[id]");
if ("IntersectionObserver" in window && cinematicSections.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        document.body.dataset.activeSection = entry.target.id;
        entry.target.classList.add("section-active");
      }
    });
  }, { threshold: 0.28 });
  cinematicSections.forEach((section) => sectionObserver.observe(section));
}

/* Active navigation follows the section currently in view. */
if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks?.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
  document.querySelectorAll("main section[id]").forEach((section) => navObserver.observe(section));
}

/* Stagger reveals by their visual order without adding markup. */
document.querySelectorAll(".event-card").forEach((card, index) => {
  card.style.setProperty("--reveal-order", index);
});
document.querySelectorAll(".timeline-item").forEach((item, index) => {
  item.style.setProperty("--reveal-order", index);
});

/* =========================================================
   CHROME RUN — MINI GAME
========================================================= */
const gameCanvas = $("#gameCanvas");
const ctx = gameCanvas?.getContext("2d");
const scoreEl = $("#gameScore");
const timeEl = $("#gameTime");
const levelEl = $("#gameLevel");
const overlay = $("#gameOverlay");
const startBtn = $("#gameStart");
const pauseBtn = $("#gamePause");
const bestEl = $("#bestScore");

let game = {
  active: false, paused: false, score: 0, time: 30, player: 450,
  orbs: [], hazards: [], particles: [], keys: {}, last: 0,
  spawn: 0, raf: 0, best: 0
};

try {
  game.best = Number(localStorage.getItem("technoraChromeBest") || 0);
} catch {
  game.best = 0;
}
if (bestEl) bestEl.textContent = game.best;

function resizeGame() {
  if (!gameCanvas || !ctx) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const width = gameCanvas.clientWidth || 900;
  const height = width * 440 / 900;
  gameCanvas.width = Math.round(width * dpr);
  gameCanvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeGame();
window.addEventListener("resize", resizeGame);

function drawGame() {
  if (!gameCanvas || !ctx) return;
  const width = gameCanvas.clientWidth || 900;
  const height = width * 440 / 900;
  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(130,190,230,.09)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 45) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y < height; y += 45) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }

  const glow = ctx.createRadialGradient(width / 2, height, 0, width / 2, height, Math.max(width, height) * 0.8);
  glow.addColorStop(0, "rgba(57,130,180,.13)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  game.orbs.forEach((orb) => {
    ctx.save(); ctx.shadowBlur = 20; ctx.shadowColor = "#bde8ff";
    ctx.fillStyle = "#dff5ff"; ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  });

  game.hazards.forEach((hazard) => {
    ctx.save(); ctx.translate(hazard.x, hazard.y); ctx.rotate(hazard.rot);
    ctx.shadowBlur = 12; ctx.shadowColor = "#6c8497";
    ctx.fillStyle = "#202b35"; ctx.strokeStyle = "#a8bac6"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      const radius = hazard.r * (i % 2 ? 0.75 : 1.15);
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  });

  game.particles.forEach((particle) => {
    ctx.globalAlpha = Math.max(0, particle.life);
    ctx.fillStyle = particle.color;
    ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ctx.fill(); ctx.globalAlpha = 1;
  });

  const playerY = height - 48;
  ctx.save(); ctx.shadowBlur = 24; ctx.shadowColor = "#8bcfff";
  ctx.fillStyle = "#d9e9f2"; ctx.strokeStyle = "#7dbfe8"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(game.player, playerY - 19);
  ctx.lineTo(game.player + 17, playerY + 10);
  ctx.lineTo(game.player, playerY + 5);
  ctx.lineTo(game.player - 17, playerY + 10);
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = "rgba(168,204,227,.5)";
  ctx.fillRect(0, height - 17, width, 1);
}

function spawnGameObject() {
  if (!gameCanvas) return;
  const width = gameCanvas.clientWidth || 900;
  if (Math.random() < 0.64) {
    game.orbs.push({
      x: 25 + Math.random() * (width - 50),
      y: -15, r: 5 + Math.random() * 3, s: 2.2 + Math.random() * 1.5
    });
  } else {
    game.hazards.push({
      x: 25 + Math.random() * (width - 50),
      y: -20, r: 10 + Math.random() * 5,
      s: 2.1 + Math.random() * 1.4, rot: 0
    });
  }
}

function burst(x, y, color = "#bde8ff") {
  for (let i = 0; i < 9; i++) {
    game.particles.push({
      x, y, vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4, life: 1,
      r: 1 + Math.random() * 2, color
    });
  }
}

function updateGame(dt) {
  if (!gameCanvas) return;
  const width = gameCanvas.clientWidth || 900;
  const height = width * 440 / 900;
  const playerY = height - 48;

  if (game.keys.ArrowLeft || game.keys.a || game.keys.A) game.player -= dt * 0.42;
  if (game.keys.ArrowRight || game.keys.d || game.keys.D) game.player += dt * 0.42;
  game.player = Math.max(16, Math.min(width - 16, game.player));

  game.spawn += dt;
  if (game.spawn > Math.max(280, 720 - game.score * 5)) {
    spawnGameObject(); game.spawn = 0;
  }

  game.orbs.forEach((orb) => {
    orb.y += orb.s * dt * 0.06;
    if (Math.hypot(orb.x - game.player, orb.y - playerY) < orb.r + 17) {
      game.score += 10; burst(orb.x, orb.y); orb.dead = true;
    }
  });

  game.hazards.forEach((hazard) => {
    hazard.y += hazard.s * dt * 0.06;
    hazard.rot += dt * 0.002;
    if (Math.hypot(hazard.x - game.player, hazard.y - playerY) < hazard.r + 13) {
      game.time = Math.max(0, game.time - 2);
      burst(hazard.x, hazard.y, "#91a4b3");
      hazard.dead = true;
    }
  });

  game.orbs = game.orbs.filter((orb) => !orb.dead && orb.y < height + 20);
  game.hazards = game.hazards.filter((hazard) => !hazard.dead && hazard.y < height + 20);

  game.particles.forEach((p) => {
    p.x += p.vx; p.y += p.vy; p.life -= dt * 0.002;
  });
  game.particles = game.particles.filter((p) => p.life > 0);

  game.time -= dt / 1000;
  if (scoreEl) scoreEl.textContent = String(game.score).padStart(3, "0");
  if (timeEl) timeEl.textContent = String(Math.ceil(game.time)).padStart(2, "0");
  if (levelEl) levelEl.textContent = String(1 + Math.floor(game.score / 100)).padStart(2, "0");
  if (game.time <= 0) endGame();
}

function gameLoop(now) {
  if (!game.active || game.paused) return;
  const dt = Math.min(40, now - game.last || 16);
  game.last = now;
  updateGame(dt);
  drawGame();
  if (game.active) game.raf = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (!gameCanvas || !ctx) return;
  cancelAnimationFrame(game.raf);
  game = {
    ...game, active: true, paused: false, score: 0, time: 30,
    player: (gameCanvas.clientWidth || 900) / 2,
    orbs: [], hazards: [], particles: [],
    last: performance.now(), spawn: 0
  };
  overlay?.classList.add("hidden");
  if (pauseBtn) { pauseBtn.disabled = false; pauseBtn.textContent = "PAUSEⅡ"; }
  drawGame();
  game.raf = requestAnimationFrame(gameLoop);
}

function endGame() {
  game.active = false;
  cancelAnimationFrame(game.raf);
  if (pauseBtn) pauseBtn.disabled = true;

  if (game.score > game.best) {
    game.best = game.score;
    if (bestEl) bestEl.textContent = game.best;
    try { localStorage.setItem("technoraChromeBest", String(game.best)); } catch {}
  }

  const gameTitle = $("#gameTitle");
  const gameDescription = $("#gameDescription");
  if (gameTitle) gameTitle.innerHTML = "MISSION<br><span>COMPLETE.</span>";
  if (gameDescription) gameDescription.textContent =
    `You collected ${game.score} energy points. Want another run?`;
  if (startBtn) startBtn.textContent = "PLAY AGAIN ↗";
  overlay?.classList.remove("hidden");
  drawGame();
}

function toggleGamePause() {
  if (!game.active) return;
  game.paused = !game.paused;
  if (game.paused) {
    cancelAnimationFrame(game.raf);
    if (pauseBtn) pauseBtn.textContent = "RESUME ▶";
  } else {
    game.last = performance.now();
    if (pauseBtn) pauseBtn.textContent = "PAUSEⅡ";
    game.raf = requestAnimationFrame(gameLoop);
  }
}

startBtn?.addEventListener("click", startGame);
pauseBtn?.addEventListener("click", toggleGamePause);

window.addEventListener("keydown", (event) => {
  game.keys[event.key] = true;
  if (["ArrowLeft", "ArrowRight", " "].includes(event.key) &&
      $("#game")?.contains(document.activeElement)) event.preventDefault();
});
window.addEventListener("keyup", (event) => { game.keys[event.key] = false; });

let draggingGame = false;
gameCanvas?.addEventListener("pointerdown", (event) => {
  draggingGame = true;
  gameCanvas.setPointerCapture?.(event.pointerId);
  movePlayer(event);
});
gameCanvas?.addEventListener("pointermove", (event) => {
  if (draggingGame) movePlayer(event);
});
gameCanvas?.addEventListener("pointerup", () => { draggingGame = false; });
gameCanvas?.addEventListener("pointercancel", () => { draggingGame = false; });

function movePlayer(event) {
  if (!gameCanvas) return;
  const rect = gameCanvas.getBoundingClientRect();
  if (!rect.width) return;
  game.player = (event.clientX - rect.left) / rect.width *
    (gameCanvas.clientWidth || 900);
}

drawGame();

/* =========================================================
   REGISTRATION FORM — PREVIEW ONLY
========================================================= */
$("#registrationForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = $("#formMessage");
  if (!message) return;
  message.textContent =
    "Thank you! This preview has validated your details, but no information has been sent or stored.";
  message.style.color = "#b9d8ec";
});

/* =========================================================
   FAREWELL GATE
========================================================= */
const exitScreen = $("#exitScreen");
const goodbyeButton = $("#goodbyeButton");
const returnButton = $("#returnButton");

goodbyeButton?.addEventListener("click", () => {
  if (!exitScreen) return;
  exitScreen.classList.add("active");
  exitScreen.setAttribute("aria-hidden", "false");
  heroUniverse?.setActive(false);
  exitUniverse?.setActive(true);
  document.body.classList.add("locked");
});

returnButton?.addEventListener("click", () => {
  if (!exitScreen) return;
  exitScreen.classList.remove("active");
  exitScreen.setAttribute("aria-hidden", "true");
  exitUniverse?.setActive(false);
  heroUniverse?.setActive(true);
  document.body.classList.remove("locked");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* Browser tabs do not reliably allow farewell animations after closing. */
window.addEventListener("beforeunload", () => {});
