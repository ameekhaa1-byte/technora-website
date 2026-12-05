
import * as THREE from "three";

const $ = (selector) => document.querySelector(selector);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   TECHNORA 4.0 — CINEMATIC THREE.JS UNIVERSE + 3D ROBOT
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

    const isMobile = matchMedia("(max-width: 700px)").matches;
    const pixelCap = isMobile ? 1.05 : 1.35;

    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, pixelCap));
    renderer.setSize(
      canvas.clientWidth || innerWidth,
      canvas.clientHeight || innerHeight,
      false
    );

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

    /* Star field */
    const starGeometry = new THREE.BufferGeometry();
    const starCount = Math.round(430 * intensity);
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 55;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 35;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 45;
    }

    starGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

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

    /* Shared materials */
    const chrome = new THREE.MeshStandardMaterial({
      color: 0x9baab4,
      metalness: 0.96,
      roughness: 0.2
    });

    const darkChrome = new THREE.MeshStandardMaterial({
      color: 0x202b35,
      metalness: 0.9,
      roughness: 0.28
    });

    const blueGlass = new THREE.MeshPhysicalMaterial({
      color: 0x4e9bc8,
      metalness: 0.55,
      roughness: 0.12,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1
    });

    const gold = new THREE.MeshStandardMaterial({
      color: 0x9d8966,
      metalness: 0.88,
      roughness: 0.25
    });

    /* Planet */
    const planet = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.2, 3),
      new THREE.MeshStandardMaterial({
        color: 0x536573,
        metalness: 0.78,
        roughness: 0.48
      })
    );

    planet.position.set(3.9, -0.4, -4);
    universe.add(planet);

    const planetGlow = new THREE.Mesh(
      new THREE.SphereGeometry(2.32, 32, 32),
      new THREE.MeshBasicMaterial({
        color: 0x4d9bd0,
        transparent: true,
        opacity: 0.08,
        side: THREE.BackSide
      })
    );

    planetGlow.position.copy(planet.position);
    universe.add(planetGlow);

    const planetRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.1, 0.025, 6, 96),
      new THREE.MeshStandardMaterial({
        color: 0x8abbdc,
        metalness: 0.8,
        roughness: 0.24,
        emissive: 0x18354b,
        emissiveIntensity: 0.4
      })
    );

    planetRing.position.copy(planet.position);
    planetRing.rotation.set(1.1, 0.2, 0.25);
    universe.add(planetRing);

    const secondRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.012, 5, 96),
      gold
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
        : new THREE.BoxGeometry(
            size,
            size * (1 + Math.random()),
            size
          );

      const material = i % 4 === 0
        ? gold
        : i % 2
          ? chrome
          : darkChrome;

      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.set(Math.random(), Math.random(), Math.random());
      group.add(mesh);

      group.add(new THREE.Mesh(
        new THREE.EdgesGeometry(geometry),
        new THREE.LineBasicMaterial({
          color: 0x8fc9ef,
          transparent: true,
          opacity: 0.35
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
      new THREE.TorusGeometry(3.2, 0.09, 10, 100),
      chrome
    ));

    portalGroup.add(new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.025, 6, 100),
      blueGlass
    ));

    portalGroup.add(new THREE.Mesh(
      new THREE.CircleGeometry(2.72, 48),
      new THREE.MeshBasicMaterial({
        color: 0x0c1a28,
        transparent: true,
        opacity: 0.72
      })
    ));

    const portalLight = new THREE.PointLight(0x6bb8ee, 70, 14);
    portalLight.position.z = 1;
    portalGroup.add(portalLight);

    portalGroup.position.set(-4.2, 0.1, -3);
    portalGroup.rotation.z = -0.12;
    universe.add(portalGroup);

    /* =====================================================
       CODE-GENERATED TECHNORA ROBOT — HERO SCENE ONLY
       No robot image is used.
    ===================================================== */

    let robot = null;
    let robotHead = null;
    let robotLeftArm = null;
    let robotRightArm = null;
    let robotEyeLeft = null;
    let robotEyeRight = null;

    if (canvas.id === "heroCanvas") {
      robot = new THREE.Group();
      robot.name = "TECHNORA_3D_ROBOT";

      const robotChrome = new THREE.MeshStandardMaterial({
        color: 0xc0ccd6,
        metalness: 0.98,
        roughness: 0.12
      });

      const robotDark = new THREE.MeshStandardMaterial({
        color: 0x050b15,
        metalness: 0.88,
        roughness: 0.16
      });

      const robotGold = new THREE.MeshStandardMaterial({
        color: 0xc4a46c,
        metalness: 0.94,
        roughness: 0.19
      });

      const robotBlue = new THREE.MeshStandardMaterial({
        color: 0x168cff,
        metalness: 0.65,
        roughness: 0.14,
        emissive: 0x087bff,
        emissiveIntensity: 1.8
      });

      const eyeWhite = new THREE.MeshBasicMaterial({
        color: 0xeaf8ff
      });

      const eyeBlack = new THREE.MeshBasicMaterial({
        color: 0x020817
      });

      const sphere = new THREE.SphereGeometry(1, 32, 24);

      const addPart = (
        parent,
        geometry,
        material,
        position,
        scale
      ) => {
        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(...position);

        if (scale) {
          mesh.scale.set(...scale);
        }

        parent.add(mesh);
        return mesh;
      };

      const makeCylinder = (top, bottom, height) =>
        new THREE.CylinderGeometry(top, bottom, height, 24);

      const makeJoint = (parent, position, radius = 0.18) =>
        addPart(
          parent,
          sphere,
          robotGold,
          position,
          [radius, radius, radius]
        );

      /* Head shell */
      robotHead = new THREE.Group();
      robot.add(robotHead);

      addPart(
        robotHead,
        sphere,
        robotChrome,
        [0, 1.12, 0],
        [1.02, 0.84, 0.78]
      );

      /* Dark face visor */
      addPart(
        robotHead,
        sphere,
        robotDark,
        [0, 1.12, 0.665],
        [0.86, 0.51, 0.19]
      );

      const visorTrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.035, 8, 64),
        robotGold
      );

      visorTrim.position.set(0, 1.12, 0.78);
      visorTrim.scale.set(1.24, 0.75, 1);
      robotHead.add(visorTrim);

      /* Expressive blue eyes */
      function createRobotEye(x) {
        const eye = new THREE.Group();

        eye.position.set(x, 1.15, 0.84);
        robotHead.add(eye);

        addPart(
          eye,
          sphere,
          eyeWhite,
          [0, 0, 0],
          [0.25, 0.19, 0.045]
        );

        addPart(
          eye,
          sphere,
          robotBlue,
          [0, 0, 0.045],
          [0.145, 0.15, 0.055]
        );

        addPart(
          eye,
          sphere,
          eyeBlack,
          [0, 0, 0.09],
          [0.075, 0.095, 0.035]
        );

        addPart(
          eye,
          sphere,
          eyeWhite,
          [-0.045, 0.065, 0.13],
          [0.035, 0.035, 0.018]
        );

        const eyeGlow = new THREE.PointLight(0x269bff, 1.5, 1.2);
        eyeGlow.position.set(0, 0, 0.2);
        eye.add(eyeGlow);

        return eye;
      }

      robotEyeLeft = createRobotEye(-0.39);
      robotEyeRight = createRobotEye(0.39);

      /* Side audio modules and antenna fins */
      [-1, 1].forEach((side) => {
        const ear = new THREE.Group();

        ear.position.set(side * 0.99, 1.2, 0);
        robotHead.add(ear);

        addPart(
          ear,
          makeCylinder(0.3, 0.3, 0.18),
          robotChrome,
          [0, 0, 0]
        );

        const earRing = addPart(
          ear,
          new THREE.TorusGeometry(0.23, 0.035, 8, 48),
          robotBlue,
          [0, 0, 0.12]
        );

        earRing.rotation.y = Math.PI / 2;

        addPart(
          ear,
          sphere,
          robotDark,
          [0, 0, 0.15],
          [0.16, 0.16, 0.08]
        );

        const fin = addPart(
          robotHead,
          new THREE.ConeGeometry(0.17, 0.55, 24),
          robotChrome,
          [side * 0.65, 1.92, 0],
          [0.75, 1, 0.75]
        );

        fin.rotation.z = -side * 0.28;

        addPart(
          robotHead,
          sphere,
          robotBlue,
          [side * 0.65, 2.19, 0.02],
          [0.07, 0.07, 0.07]
        );
      });

      /* Neck and torso */
      addPart(
        robot,
        makeCylinder(0.25, 0.31, 0.34),
        robotGold,
        [0, 0.2, 0]
      );

      addPart(
        robot,
        sphere,
        robotChrome,
        [0, -0.48, 0],
        [0.76, 0.9, 0.49]
      );

      addPart(
        robot,
        sphere,
        robotDark,
        [0, -0.42, 0.435],
        [0.48, 0.43, 0.09]
      );

      /* Chest detail */
      const chestRing = addPart(
        robot,
        new THREE.TorusGeometry(0.35, 0.025, 8, 48),
        robotBlue,
        [0, -0.42, 0.52]
      );

      chestRing.scale.set(1.05, 1.15, 1);

      addPart(
        robot,
        sphere,
        robotBlue,
        [0, -0.42, 0.54],
        [0.105, 0.105, 0.055]
      );

      /* Shoulder armor */
      makeJoint(robot, [-0.79, -0.12, 0], 0.25);
      makeJoint(robot, [0.79, -0.12, 0], 0.25);

      /* Arms, palms and fingers */
      function createRobotArm(side) {
        const arm = new THREE.Group();

        arm.position.set(side * 0.8, -0.12, 0);
        robot.add(arm);

        const upper = addPart(
          arm,
          makeCylinder(0.19, 0.16, 0.62),
          robotChrome,
          [side * 0.12, -0.4, 0]
        );

        upper.rotation.z = side * 0.28;

        makeJoint(arm, [side * 0.22, -0.76, 0], 0.16);

        const forearm = addPart(
          arm,
          makeCylinder(0.15, 0.21, 0.56),
          robotChrome,
          [side * 0.29, -1.04, 0.04]
        );

        forearm.rotation.z = -side * 0.35;

        addPart(
          arm,
          sphere,
          robotChrome,
          [side * 0.36, -1.37, 0.12],
          [0.23, 0.22, 0.13]
        );

        for (let i = 0; i < 4; i++) {
          const offset = (i - 1.5) * 0.105;

          const finger = addPart(
            arm,
            makeCylinder(0.045, 0.035, 0.25),
            robotChrome,
            [side * 0.36 + offset, -1.57, 0.15]
          );

          finger.rotation.z = side * (0.1 + i * 0.08);

          addPart(
            arm,
            sphere,
            robotGold,
            [side * 0.36 + offset, -1.69, 0.15],
            [0.045, 0.055, 0.045]
          );
        }

        return arm;
      }

      robotLeftArm = createRobotArm(-1);
      robotRightArm = createRobotArm(1);

      /* Lower body and legs */
      addPart(
        robot,
        sphere,
        robotDark,
        [0, -1.25, 0],
        [0.48, 0.28, 0.36]
      );

      [-1, 1].forEach((side) => {
        const leg = new THREE.Group();

        leg.position.set(side * 0.36, -1.25, 0);
        robot.add(leg);

        makeJoint(leg, [0, 0, 0], 0.2);

        addPart(
          leg,
          makeCylinder(0.2, 0.14, 0.72),
          robotChrome,
          [0, -0.43, 0]
        );

        makeJoint(leg, [0, -0.83, 0], 0.15);

        addPart(
          leg,
          sphere,
          robotChrome,
          [0, -1.02, 0.13],
          [0.22, 0.17, 0.36]
        );

        addPart(
          leg,
          sphere,
          robotDark,
          [0, -1.11, 0.32],
          [0.19, 0.07, 0.17]
        );
      });

      /* Robot orbit */
      const robotOrbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.65, 0.018, 8, 100),
        new THREE.MeshStandardMaterial({
          color: 0x7ecbff,
          metalness: 0.9,
          roughness: 0.15,
          emissive: 0x1265ad,
          emissiveIntensity: 0.65
        })
      );

      robotOrbit.position.y = -0.5;
      robotOrbit.rotation.set(1.15, 0.25, 0.3);
      robot.add(robotOrbit);

      /* MOBILE POSITIONING FIX */
      const mobile = matchMedia("(max-width: 700px)").matches;

      robot.scale.setScalar(mobile ? 1.18 : 1.12);

      /*
        Mobile: centre the robot in the framed area.
        Desktop: keep it on the right side of the hero.
      */
      robot.position.set(
        mobile ? 0 : 4.3,
        mobile ? -0.15 : -0.25,
        1.5
      );

      robot.userData.baseY = robot.position.y;
      robot.userData.orbit = robotOrbit;

      universe.add(robot);
    }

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

    window.addEventListener("pointermove", onMove, {
      passive: true
    });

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

        object.position.y =
          object.userData.baseY + Math.sin(t * 0.5 + i) * 0.12;
      });

      /* Robot animation */
      if (robot) {
        robot.position.y =
          robot.userData.baseY + Math.sin(t * 1.25) * 0.09;

        robot.rotation.y =
          Math.sin(t * 0.42) * 0.13 + pointerX * 0.2;

        robot.rotation.x = pointerY * 0.12;

        robotHead.rotation.y =
          Math.sin(t * 0.65) * 0.16 + pointerX * 0.3;

        robotHead.rotation.x = Math.sin(t * 0.8) * 0.045;

        robotLeftArm.rotation.z =
          -0.12 + Math.sin(t * 1.1) * 0.08;

        robotRightArm.rotation.z =
          0.12 + Math.sin(t * 1.1 + 1) * 0.08;

        robot.userData.orbit.rotation.z = t * 0.12;

        /* Natural blinking */
        const blinkCycle = t % 4.5;

        const blink = blinkCycle > 4.25
          ? Math.max(
              0.12,
              1 - Math.sin(
                ((blinkCycle - 4.25) / 0.25) * Math.PI
              )
            )
          : 1;

        robotEyeLeft.scale.y = blink;
        robotEyeRight.scale.y = blink;
      }

      camera.position.x +=
        (pointerX - camera.position.x) * 0.025;

      camera.position.y +=
        (-pointerY - camera.position.y) * 0.025;

      camera.lookAt(0, 0, -1);

      renderer.render(scene, camera);
    };

    /* Visibility management */
    if ("IntersectionObserver" in window) {
      visibilityObserver = new IntersectionObserver((entries) => {
        inView = entries[0]?.isIntersecting ?? false;

        if (inView) start();
        else stop();
      }, {
        threshold: 0.01
      });

      visibilityObserver.observe(canvas);
    } else {
      inView = true;
      start();
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };

    document.addEventListener(
      "visibilitychange",
      onVisibilityChange
    );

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

        document.removeEventListener(
          "visibilitychange",
          onVisibilityChange
        );

        scene?.traverse((object) => {
          object.geometry?.dispose();

          if (object.material) {
            const materials = Array.isArray(object.material)
              ? object.material
              : [object.material];

            materials.forEach((material) => material.dispose());
          }
        });

        renderer?.dispose();
      }
    };
  } catch (error) {
    console.warn(
      "3D background unavailable; CSS fallback remains active.",
      error
    );

    return null;
  }
}

/* =========================================================
   INITIALIZE ENVIRONMENTS
========================================================= */

const gateUniverse = createUniverse($("#universeCanvas"), 0.8);
const heroUniverse = createUniverse($("#heroCanvas"), 0.55);
const exitUniverse = createUniverse($("#exitCanvas"), 0.4);

heroUniverse?.setActive(false);
exitUniverse?.setActive(false);

/* =========================================================
   REMOVE OLD LOCATION LABEL
========================================================= */

document.querySelectorAll("*").forEach((element) => {
  if (
    element.children.length === 0 &&
    element.textContent.trim() === "SAFI / KOZHIKODE"
  ) {
    element.style.display = "none";
  }
});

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
    sliderArrow.style.left =
      `calc(${progress}% - ${42 * progress / 100}px + 5px)`;
  }

  portal?.style.setProperty(
    "--gate-progress",
    String(progress / 100)
  );

  if (progress >= 100) openGate();
}

function openGate() {
  if (gateOpened || !gate || !mainSite) return;

  gateOpened = true;

  if (slider) slider.value = 100;

  portal?.classList.add("open");
  $("#gateFlash")?.classList.add("burst");

  if (gateHint) {
    gateHint.textContent =
      "PORTAL OPEN — MOVING THROUGH THE DIMENSION";
  }

  const passThrough = reducedMotion ? 80 : 650;
  const revealDelay = reducedMotion ? 180 : 2250;

  window.setTimeout(() => {
    gate.classList.add("traversing");
  }, passThrough);

  window.setTimeout(() => {
    gate.classList.add("entered");

    mainSite.inert = false;
    mainSite.classList.add("unlocked");

    gateUniverse?.setActive(false);
    heroUniverse?.setActive(true);

    document.body.classList.remove("locked");

    window.scrollTo({
      top: 0,
      behavior: "auto"
    });
  }, revealDelay);
}

slider?.addEventListener("input", () => {
  updateGate(Number(slider.value));
});

sliderShell?.addEventListener("pointerdown", (event) => {
  if (gateOpened) return;

  pointerStart = event.clientX;
  swipeAmount = Number(slider?.value || 0);
  activePointerId = event.pointerId;

  sliderShell.setPointerCapture?.(event.pointerId);
});

sliderShell?.addEventListener("pointermove", (event) => {
  if (
    pointerStart === null ||
    gateOpened ||
    event.pointerId !== activePointerId
  ) return;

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

/* Touch swipe */
let swipeStart = null;

portal?.addEventListener("touchstart", (event) => {
  if (gateOpened || !event.touches.length) return;

  swipeStart = event.touches[0].clientX;
}, {
  passive: true
});

portal?.addEventListener("touchmove", (event) => {
  if (
    swipeStart === null ||
    gateOpened ||
    !event.touches.length
  ) return;

  const currentX = event.touches[0].clientX;
  const delta = currentX - swipeStart;

  if (delta > 0) {
    updateGate(Number(slider?.value || 0) + delta * 0.24);
  }

  swipeStart = currentX;
}, {
  passive: true
});

portal?.addEventListener("touchend", () => {
  swipeStart = null;
}, {
  passive: true
});

/* =========================================================
   NAVIGATION
========================================================= */

const menuToggle = $("#menuToggle");
const navLinks = $("#navLinks");

menuToggle?.addEventListener("click", () => {
  navLinks?.classList.toggle("open");
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
  });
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
  }, {
    threshold: 0.12
  });

  document.querySelectorAll(".reveal").forEach((element) => {
    revealObserver.observe(element);
  });
} else {
  document.querySelectorAll(".reveal").forEach((element) => {
    element.classList.add("visible");
  });
}

window.addEventListener("scroll", () => {
  const progress = $("#scrollProgress");

  if (!progress) return;

  const max = document.documentElement.scrollHeight - innerHeight;

  progress.style.width =
    `${max > 0 ? scrollY / max * 100 : 0}%`;
}, {
  passive: true
});

/* =========================================================
   EVENT CARD DEPTH EFFECT
========================================================= */

document.querySelectorAll(".event-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (matchMedia("(pointer: coarse)").matches) return;

    const rect = card.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    card.style.transform =
      `translateY(-7px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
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
  active: false,
  paused: false,
  score: 0,
  time: 30,
  player: 450,
  orbs: [],
  hazards: [],
  particles: [],
  keys: {},
  last: 0,
  spawn: 0,
  raf: 0,
  best: 0
};

try {
  game.best = Number(
    localStorage.getItem("technoraChromeBest") || 0
  );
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
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y < height; y += 45) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const glow = ctx.createRadialGradient(
    width / 2,
    height,
    0,
    width / 2,
    height,
    Math.max(width, height) * 0.8
  );

  glow.addColorStop(0, "rgba(57,130,180,.13)");
  glow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  game.orbs.forEach((orb) => {
    ctx.save();

    ctx.shadowBlur = 20;
    ctx.shadowColor = "#bde8ff";
    ctx.fillStyle = "#dff5ff";

    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  game.hazards.forEach((hazard) => {
    ctx.save();

    ctx.translate(hazard.x, hazard.y);
    ctx.rotate(hazard.rot);

    ctx.shadowBlur = 12;
    ctx.shadowColor = "#6c8497";
    ctx.fillStyle = "#202b35";
    ctx.strokeStyle = "#a8bac6";
    ctx.lineWidth = 1.5;

    ctx.beginPath();

    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      const radius = hazard.r * (i % 2 ? 0.75 : 1.15);

      ctx.lineTo(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius
      );
    }

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  });

  game.particles.forEach((particle) => {
    ctx.globalAlpha = Math.max(0, particle.life);
    ctx.fillStyle = particle.color;

    ctx.beginPath();
    ctx.arc(
      particle.x,
      particle.y,
      particle.r,
      0,
      Math.PI * 2
    );

    ctx.fill();
    ctx.globalAlpha = 1;
  });

  const playerY = height - 48;

  ctx.save();

  ctx.shadowBlur = 24;
  ctx.shadowColor = "#8bcfff";
  ctx.fillStyle = "#d9e9f2";
  ctx.strokeStyle = "#7dbfe8";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(game.player, playerY - 19);
  ctx.lineTo(game.player + 17, playerY + 10);
  ctx.lineTo(game.player, playerY + 5);
  ctx.lineTo(game.player - 17, playerY + 10);
  ctx.closePath();

  ctx.fill();
  ctx.stroke();

  ctx.restore();

  ctx.fillStyle = "rgba(168,204,227,.5)";
  ctx.fillRect(0, height - 17, width, 1);
}

function spawnGameObject() {
  if (!gameCanvas) return;

  const width = gameCanvas.clientWidth || 900;

  if (Math.random() < 0.64) {
    game.orbs.push({
      x: 25 + Math.random() * (width - 50),
      y: -15,
      r: 5 + Math.random() * 3,
      s: 2.2 + Math.random() * 1.5
    });
  } else {
    game.hazards.push({
      x: 25 + Math.random() * (width - 50),
      y: -20,
      r: 10 + Math.random() * 5,
      s: 2.1 + Math.random() * 1.4,
      rot: 0
    });
  }
}

function burst(x, y, color = "#bde8ff") {
  for (let i = 0; i < 9; i++) {
    game.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      life: 1,
      r: 1 + Math.random() * 2,
      color
    });
  }
}

function updateGame(dt) {
  if (!gameCanvas) return;

  const width = gameCanvas.clientWidth || 900;
  const height = width * 440 / 900;
  const playerY = height - 48;

  if (game.keys.ArrowLeft || game.keys.a || game.keys.A) {
    game.player -= dt * 0.42;
  }

  if (game.keys.ArrowRight || game.keys.d || game.keys.D) {
    game.player += dt * 0.42;
  }

  game.player = Math.max(
    16,
    Math.min(width - 16, game.player)
  );

  game.spawn += dt;

  if (game.spawn > Math.max(280, 720 - game.score * 5)) {
    spawnGameObject();
    game.spawn = 0;
  }

  game.orbs.forEach((orb) => {
    orb.y += orb.s * dt * 0.06;

    if (
      Math.hypot(
        orb.x - game.player,
        orb.y - playerY
      ) < orb.r + 17
    ) {
      game.score += 10;
      burst(orb.x, orb.y);
      orb.dead = true;
    }
  });

  game.hazards.forEach((hazard) => {
    hazard.y += hazard.s * dt * 0.06;
    hazard.rot += dt * 0.002;

    if (
      Math.hypot(
        hazard.x - game.player,
        hazard.y - playerY
      ) < hazard.r + 13
    ) {
      game.time = Math.max(0, game.time - 2);

      burst(hazard.x, hazard.y, "#91a4b3");
      hazard.dead = true;
    }
  });

  game.orbs = game.orbs.filter(
    (orb) => !orb.dead && orb.y < height + 20
  );

  game.hazards = game.hazards.filter(
    (hazard) => !hazard.dead && hazard.y < height + 20
  );

  game.particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life -= dt * 0.002;
  });

  game.particles = game.particles.filter(
    (particle) => particle.life > 0
  );

  game.time -= dt / 1000;

  if (scoreEl) {
    scoreEl.textContent = String(game.score).padStart(3, "0");
  }

  if (timeEl) {
    timeEl.textContent = String(
      Math.ceil(game.time)
    ).padStart(2, "0");
  }

  if (levelEl) {
    levelEl.textContent = String(
      1 + Math.floor(game.score / 100)
    ).padStart(2, "0");
  }

  if (game.time <= 0) endGame();
}

function gameLoop(now) {
  if (!game.active || game.paused) return;

  const dt = Math.min(40, now - game.last || 16);

  game.last = now;

  updateGame(dt);
  drawGame();

  if (game.active) {
    game.raf = requestAnimationFrame(gameLoop);
  }
}

function startGame() {
  if (!gameCanvas || !ctx) return;

  cancelAnimationFrame(game.raf);

  game = {
    ...game,
    active: true,
    paused: false,
    score: 0,
    time: 30,
    player: (gameCanvas.clientWidth || 900) / 2,
    orbs: [],
    hazards: [],
    particles: [],
    last: performance.now(),
    spawn: 0
  };

  overlay?.classList.add("hidden");

  if (pauseBtn) {
    pauseBtn.disabled = false;
    pauseBtn.textContent = "PAUSEⅡ";
  }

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

    try {
      localStorage.setItem(
        "technoraChromeBest",
        String(game.score)
      );
    } catch {}
  }

  const gameTitle = $("#gameTitle");
  const gameDescription = $("#gameDescription");

  if (gameTitle) {
    gameTitle.innerHTML = "MISSION<br><span>COMPLETE.</span>";
  }

  if (gameDescription) {
    gameDescription.textContent =
      `You collected ${game.score} energy points. Want another run?`;
  }

  if (startBtn) {
    startBtn.textContent = "PLAY AGAIN ↗";
  }

  overlay?.classList.remove("hidden");

  drawGame();
}

function toggleGamePause() {
  if (!game.active) return;

  game.paused = !game.paused;

  if (game.paused) {
    cancelAnimationFrame(game.raf);

    if (pauseBtn) {
      pauseBtn.textContent = "RESUME ▶";
    }
  } else {
    game.last = performance.now();

    if (pauseBtn) {
      pauseBtn.textContent = "PAUSEⅡ";
    }

    game.raf = requestAnimationFrame(gameLoop);
  }
}

startBtn?.addEventListener("click", startGame);
pauseBtn?.addEventListener("click", toggleGamePause);

window.addEventListener("keydown", (event) => {
  game.keys[event.key] = true;

  if (
    ["ArrowLeft", "ArrowRight", " "].includes(event.key) &&
    $("#game")?.contains(document.activeElement)
  ) {
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  game.keys[event.key] = false;
});

/* Touch and pointer controls */
let draggingGame = false;

gameCanvas?.addEventListener("pointerdown", (event) => {
  draggingGame = true;

  gameCanvas.setPointerCapture?.(event.pointerId);

  movePlayer(event);
});

gameCanvas?.addEventListener("pointermove", (event) => {
  if (draggingGame) movePlayer(event);
});

gameCanvas?.addEventListener("pointerup", () => {
  draggingGame = false;
});

gameCanvas?.addEventListener("pointercancel", () => {
  draggingGame = false;
});

function movePlayer(event) {
  if (!gameCanvas) return;

  const rect = gameCanvas.getBoundingClientRect();

  if (!rect.width) return;

  game.player =
    (event.clientX - rect.left) / rect.width *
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

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

/* Browser tabs do not reliably allow farewell animations after closing. */
window.addEventListener("beforeunload", () => {});
