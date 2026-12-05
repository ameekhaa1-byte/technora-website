import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/* =========================================================
   TECHNORA 4.0 — IMMERSIVE 3D EXPERIENCE
   Procedurally generated animated robot + 3D hero scene
========================================================= */

const $ = (selector) => document.querySelector(selector);

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const isMobile = window.innerWidth < 768;

/* =========================================================
   1. SHARED THREE.JS MATERIALS
========================================================= */

const chromeMaterial = new THREE.MeshStandardMaterial({
  color: 0xc8d5e5,
  metalness: 1,
  roughness: 0.19
});

const darkChrome = new THREE.MeshStandardMaterial({
  color: 0x263548,
  metalness: 0.9,
  roughness: 0.25
});

const blueMaterial = new THREE.MeshStandardMaterial({
  color: 0x168cff,
  emissive: 0x087bff,
  emissiveIntensity: 2.2,
  metalness: 0.6,
  roughness: 0.2
});

const goldMaterial = new THREE.MeshStandardMaterial({
  color: 0xd5a64b,
  metalness: 0.95,
  roughness: 0.22
});

const blackMaterial = new THREE.MeshStandardMaterial({
  color: 0x050b14,
  metalness: 0.7,
  roughness: 0.3
});

/* =========================================================
   2. HELPER FUNCTIONS
========================================================= */

function createMesh(geometry, material, parent, position = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createJoint(parent, position, radius = 0.13) {
  const joint = createMesh(
    new THREE.SphereGeometry(radius, 24, 24),
    darkChrome,
    parent,
    position
  );

  return joint;
}

function createCylinderBetween(parent, start, end, radius, material) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = new THREE.Vector3().subVectors(b, a);
  const length = direction.length();

  const mesh = createMesh(
    new THREE.CylinderGeometry(radius, radius, length, 20),
    material,
    parent
  );

  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize()
  );

  return mesh;
}

/* =========================================================
   3. CREATE ROBOT CHEST BRAND TEXTURE
========================================================= */

function createChestTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#071321";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "#258dff";
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 12, 488, 232);

  ctx.textAlign = "center";

  ctx.font = "bold 57px Arial";
  ctx.fillStyle = "#eaf5ff";
  ctx.fillText("TECHNORA", 256, 115);

  ctx.font = "bold 34px Arial";
  ctx.fillStyle = "#d5a64b";
  ctx.fillText("4.0", 256, 165);

  ctx.font = "18px Arial";
  ctx.fillStyle = "#7dbdff";
  ctx.fillText("FUTURE • INNOVATION • TECHNOLOGY", 256, 210);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

/* =========================================================
   4. PROCEDURAL 3D ROBOT
========================================================= */

function createRobot() {
  const robot = new THREE.Group();
  const body = new THREE.Group();

  robot.add(body);

  /* HEAD */

  const head = new THREE.Group();
  head.position.set(0, 1.48, 0);
  body.add(head);

  createMesh(
    new THREE.SphereGeometry(0.48, 40, 32),
    chromeMaterial,
    head
  ).scale.set(1, 0.85, 0.78);

  // Face plate
  createMesh(
    new THREE.BoxGeometry(0.66, 0.3, 0.15),
    blackMaterial,
    head,
    [0, -0.04, 0.35]
  );

  // Blue glowing eyes
  const eyeGeometry = new THREE.SphereGeometry(0.075, 24, 24);

  const leftEye = createMesh(
    eyeGeometry,
    blueMaterial,
    head,
    [-0.17, 0, 0.445]
  );

  const rightEye = createMesh(
    eyeGeometry,
    blueMaterial,
    head,
    [0.17, 0, 0.445]
  );

  leftEye.scale.set(1.25, 0.75, 0.55);
  rightEye.scale.set(1.25, 0.75, 0.55);

  // Forehead detail
  createMesh(
    new THREE.BoxGeometry(0.16, 0.045, 0.035),
    goldMaterial,
    head,
    [0, 0.27, 0.39]
  );

  // Side ear modules
  for (const side of [-1, 1]) {
    createMesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.12, 24),
      darkChrome,
      head,
      [side * 0.47, 0, 0]
    );

    createMesh(
      new THREE.SphereGeometry(0.055, 20, 20),
      blueMaterial,
      head,
      [side * 0.54, 0, 0.02]
    );
  }

  // Antenna
  createCylinderBetween(
    head,
    [0, 0.38, 0],
    [0, 0.65, 0],
    0.025,
    goldMaterial
  );

  const antennaLight = createMesh(
    new THREE.SphereGeometry(0.065, 20, 20),
    blueMaterial,
    head,
    [0, 0.68, 0]
  );

  /* NECK */

  createMesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.2, 24),
    darkChrome,
    body,
    [0, 0.93, 0]
  );

  /* TORSO */

  const torso = createMesh(
    new THREE.BoxGeometry(0.95, 0.95, 0.52),
    chromeMaterial,
    body,
    [0, 0.35, 0]
  );

  torso.geometry = new THREE.BoxGeometry(0.95, 0.95, 0.52);

  // Chest branding panel
  const chestPanel = createMesh(
    new THREE.BoxGeometry(0.69, 0.36, 0.035),
    darkChrome,
    body,
    [0, 0.39, 0.28]
  );

  const chestLogo = createMesh(
    new THREE.PlaneGeometry(0.64, 0.32),
    new THREE.MeshBasicMaterial({
      map: createChestTexture()
    }),
    body,
    [0, 0.39, 0.301]
  );

  // Blue chest energy core
  createMesh(
    new THREE.SphereGeometry(0.075, 24, 24),
    blueMaterial,
    body,
    [0, -0.08, 0.29]
  );

  // Gold chest accents
  for (const side of [-1, 1]) {
    createMesh(
      new THREE.BoxGeometry(0.055, 0.55, 0.045),
      goldMaterial,
      body,
      [side * 0.42, 0.36, 0.28]
    );
  }

  /* SHOULDERS + ARMS */

  const arms = [];

  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.59, 0.68, 0);
    body.add(shoulder);

    createJoint(shoulder, [0, 0, 0], 0.19);

    createMesh(
      new THREE.BoxGeometry(0.26, 0.42, 0.34),
      chromeMaterial,
      shoulder,
      [0, -0.23, 0]
    );

    createMesh(
      new THREE.BoxGeometry(0.12, 0.24, 0.37),
      goldMaterial,
      shoulder,
      [0, -0.23, 0.02]
    );

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.46, 0);
    shoulder.add(elbow);

    createJoint(elbow, [0, 0, 0], 0.13);

    createMesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.43, 20),
      darkChrome,
      elbow,
      [0, -0.22, 0]
    );

    // Forearm armour
    createMesh(
      new THREE.BoxGeometry(0.22, 0.3, 0.25),
      chromeMaterial,
      elbow,
      [0, -0.23, 0.02]
    );

    // Hand
    const hand = new THREE.Group();
    hand.position.set(0, -0.47, 0);
    elbow.add(hand);

    createMesh(
      new THREE.SphereGeometry(0.14, 24, 20),
      chromeMaterial,
      hand,
      [0, -0.05, 0]
    ).scale.set(0.9, 1.1, 0.7);

    // Fingers
    for (let i = -1; i <= 1; i++) {
      createMesh(
        new THREE.CylinderGeometry(0.025, 0.035, 0.13, 12),
        darkChrome,
        hand,
        [i * 0.065, -0.17, 0.025]
      );
    }

    arms.push({ shoulder, elbow, hand, side });
  }

  /* WAIST + HIPS */

  createMesh(
    new THREE.BoxGeometry(0.64, 0.25, 0.4),
    darkChrome,
    body,
    [0, -0.27, 0]
  );

  createMesh(
    new THREE.SphereGeometry(0.1, 24, 24),
    goldMaterial,
    body,
    [0, -0.27, 0.23]
  );

  /* LEGS */

  const legs = [];

  for (const side of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.24, -0.42, 0);
    body.add(hip);

    createJoint(hip, [0, 0, 0], 0.15);

    createMesh(
      new THREE.BoxGeometry(0.25, 0.43, 0.31),
      chromeMaterial,
      hip,
      [0, -0.25, 0]
    );

    const knee = new THREE.Group();
    knee.position.set(0, -0.48, 0);
    hip.add(knee);

    createJoint(knee, [0, 0, 0], 0.12);

    createMesh(
      new THREE.CylinderGeometry(0.105, 0.13, 0.4, 20),
      darkChrome,
      knee,
      [0, -0.2, 0]
    );

    // Foot
    createMesh(
      new THREE.BoxGeometry(0.32, 0.16, 0.48),
      chromeMaterial,
      knee,
      [0, -0.43, 0.1]
    );

    createMesh(
      new THREE.BoxGeometry(0.25, 0.035, 0.32),
      goldMaterial,
      knee,
      [0, -0.51, 0.12]
    );

    legs.push({ hip, knee, side });
  }

  /* ROBOT DECORATION */

  const chestGlow = createMesh(
    new THREE.TorusGeometry(0.15, 0.018, 12, 40),
    blueMaterial,
    body,
    [0, -0.08, 0.31]
  );

  chestGlow.scale.set(1.2, 0.8, 1);

  return {
    robot,
    body,
    head,
    arms,
    legs,
    antennaLight,
    chestGlow
  };
}

/* =========================================================
   5. ROBOT INTRO SCENE
========================================================= */

const robotCanvas = $("#robotCanvas");
let robotScene = null;
let robotRenderer = null;
let robotCamera = null;
let robotParts = null;
let robotClock = new THREE.Clock();

if (robotCanvas) {
  try {
    robotScene = new THREE.Scene();
    robotScene.background = null;

    robotCamera = new THREE.PerspectiveCamera(
      34,
      1,
      0.1,
      100
    );

    robotCamera.position.set(0, 0.45, 6.6);
    robotCamera.lookAt(0, 0.15, 0);

    robotRenderer = new THREE.WebGLRenderer({
      canvas: robotCanvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: "high-performance"
    });

    robotRenderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5)
    );

    robotRenderer.outputColorSpace = THREE.SRGBColorSpace;
    robotRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    robotRenderer.toneMappingExposure = 1.2;

    const pmrem = new THREE.PMREMGenerator(robotRenderer);
    const environment = new RoomEnvironment();
    const envTexture = pmrem.fromScene(environment).texture;

    robotScene.environment = envTexture;

    environment.dispose();
    pmrem.dispose();

    // Lighting
    robotScene.add(
      new THREE.AmbientLight(0x9bbcff, 1.5)
    );

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.5);
    keyLight.position.set(3, 5, 5);
    robotScene.add(keyLight);

    const blueLight = new THREE.PointLight(0x168cff, 30, 10);
    blueLight.position.set(-2, 1, 3);
    robotScene.add(blueLight);

    const goldLight = new THREE.PointLight(0xd5a64b, 20, 8);
    goldLight.position.set(2, -1, 2);
    robotScene.add(goldLight);

    // Robot
    robotParts = createRobot();
    robotScene.add(robotParts.robot);

    robotParts.robot.position.y = -0.05;
    robotParts.robot.scale.setScalar(1.05);

    // Floating platform
    const platform = createMesh(
      new THREE.CylinderGeometry(1.1, 1.25, 0.12, 64),
      darkChrome,
      robotScene,
      [0, -1.85, 0]
    );

    const platformRing = createMesh(
      new THREE.TorusGeometry(1.12, 0.025, 12, 80),
      blueMaterial,
      robotScene,
      [0, -1.77, 0]
    );

    platformRing.rotation.x = Math.PI / 2;

    function resizeRobot() {
      if (!robotRenderer || !robotCamera || !robotCanvas) return;

      const stage = robotCanvas.parentElement;
      const width = stage.clientWidth;
      const height = stage.clientHeight;

      if (!width || !height) return;

      robotRenderer.setSize(width, height, false);

      robotCamera.aspect = width / height;
      robotCamera.updateProjectionMatrix();
    }

    resizeRobot();
    window.addEventListener("resize", resizeRobot);

  } catch (error) {
    console.warn("Robot 3D scene could not start:", error);
    robotCanvas.style.display = "none";
  }
}

/* =========================================================
   6. ROBOT ANIMATION
========================================================= */

let pointerX = 0;
let pointerY = 0;

window.addEventListener("pointermove", (event) => {
  pointerX = (event.clientX / window.innerWidth - 0.5) * 0.35;
  pointerY = (event.clientY / window.innerHeight - 0.5) * 0.2;
});

function animateRobot(time) {
  if (!robotRenderer || !robotScene || !robotCamera || !robotParts) {
    return;
  }

  const t = time * 0.001;

  const { robot, body, head, arms, legs, antennaLight, chestGlow } =
    robotParts;

  if (!reducedMotion) {
    // Gentle floating
    robot.position.y = -0.05 + Math.sin(t * 1.5) * 0.07;

    // Body movement
    body.rotation.y = Math.sin(t * 0.5) * 0.08;
    body.rotation.z = Math.sin(t * 0.8) * 0.018;

    // Head follows pointer gently
    head.rotation.y = Math.sin(t * 0.65) * 0.08 + pointerX * 0.4;
    head.rotation.x = pointerY * 0.3;

    // Friendly waving animation
    arms.forEach(({ shoulder, elbow, side }) => {
      if (side === 1) {
        shoulder.rotation.z = -0.18 + Math.sin(t * 1.5) * 0.12;
        shoulder.rotation.x = Math.sin(t * 1.1) * 0.08;
        elbow.rotation.z = Math.sin(t * 2) * 0.12;
      } else {
        shoulder.rotation.z = 0.12 + Math.sin(t * 0.9) * 0.05;
      }
    });

    // Subtle leg movement
    legs.forEach(({ hip, knee, side }) => {
      hip.rotation.x = Math.sin(t * 1.2 + side) * 0.035;
      knee.rotation.x = Math.max(0, Math.sin(t * 1.2 + side)) * 0.08;
    });

    // Glowing details
    antennaLight.material.emissiveIntensity =
      1.5 + Math.sin(t * 3) * 1.2;

    chestGlow.rotation.z = t * 0.35;
  }

  robotCamera.position.x += (pointerX * 0.45 - robotCamera.position.x) * 0.025;
  robotCamera.position.y += (0.45 - pointerY * 0.35 - robotCamera.position.y) * 0.025;
  robotCamera.lookAt(0, 0.15, 0);

  robotRenderer.render(robotScene, robotCamera);
}

/* =========================================================
   7. HERO 3D SCENE
========================================================= */

const heroCanvas = $("#heroCanvas");
let heroRenderer = null;
let heroScene = null;
let heroCamera = null;
let heroObject = null;

if (heroCanvas) {
  try {
    heroScene = new THREE.Scene();

    heroCamera = new THREE.PerspectiveCamera(
      42,
      1,
      0.1,
      100
    );

    heroCamera.position.set(0, 0, 5);

    heroRenderer = new THREE.WebGLRenderer({
      canvas: heroCanvas,
      alpha: true,
      antialias: !isMobile
    });

    heroRenderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5)
    );

    heroRenderer.outputColorSpace = THREE.SRGBColorSpace;
    heroRenderer.toneMapping = THREE.ACESFilmicToneMapping;

    const heroLight = new THREE.PointLight(0x238bff, 45, 15);
    heroLight.position.set(2, 2, 3);
    heroScene.add(heroLight);

    heroScene.add(new THREE.AmbientLight(0xffffff, 1.5));

    heroObject = new THREE.Group();
    heroScene.add(heroObject);

    // Central chrome sphere
    const core = createMesh(
      new THREE.IcosahedronGeometry(0.85, 2),
      chromeMaterial,
      heroObject
    );

    // Outer rings
    for (let i = 0; i < 3; i++) {
      const ring = createMesh(
        new THREE.TorusGeometry(
          1.25 + i * 0.2,
          0.012,
          12,
          100
        ),
        i === 1 ? goldMaterial : blueMaterial,
        heroObject
      );

      ring.rotation.x = Math.PI * (0.35 + i * 0.22);
      ring.rotation.y = Math.PI * (0.2 + i * 0.18);
    }

    // Small orbiting elements
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;

      const particle = createMesh(
        new THREE.SphereGeometry(0.045, 16, 16),
        i % 2 === 0 ? blueMaterial : goldMaterial,
        heroObject,
        [
          Math.cos(angle) * 1.7,
          Math.sin(angle) * 1.7,
          0
        ]
      );

      particle.userData.angle = angle;
    }

    function resizeHero() {
      const parent = heroCanvas.parentElement;
      const width = parent.clientWidth;
      const height = parent.clientHeight;

      if (!width || !height) return;

      heroRenderer.setSize(width, height, false);
      heroCamera.aspect = width / height;
      heroCamera.updateProjectionMatrix();
    }

    resizeHero();
    window.addEventListener("resize", resizeHero);

  } catch (error) {
    console.warn("Hero 3D scene could not start:", error);
    heroCanvas.style.display = "none";
  }
}

/* =========================================================
   8. MAIN ANIMATION LOOP
========================================================= */

function animate(time) {
  requestAnimationFrame(animate);

  animateRobot(time);

  if (heroRenderer && heroScene && heroCamera && heroObject) {
    if (!reducedMotion) {
      heroObject.rotation.y = time * 0.00018;
      heroObject.rotation.x = Math.sin(time * 0.0003) * 0.12;
    }

    heroRenderer.render(heroScene, heroCamera);
  }
}

requestAnimationFrame(animate);

/* =========================================================
   9. INTRO ENTER BUTTON
========================================================= */

const intro = $("#intro");
const enterButton = $("#enterButton");

enterButton?.addEventListener("click", () => {
  intro?.classList.add("is-gone");
  document.body.classList.remove("intro-active");

  // Friendly greeting wave
  if (robotParts && !reducedMotion) {
    const wavingArm = robotParts.arms.find((arm) => arm.side === 1);

    if (wavingArm) {
      wavingArm.shoulder.rotation.z = -0.8;
      wavingArm.elbow.rotation.z = -0.5;
    }
  }
});

/* =========================================================
   10. MOBILE NAVIGATION
========================================================= */

const menuToggle = $("#menuToggle");
const navLinks = $(".nav-links");

menuToggle?.addEventListener("click", () => {
  const isOpen = navLinks?.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

/* =========================================================
   11. SCROLL REVEAL
========================================================= */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12
    }
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => {
    element.classList.add("visible");
  });
}

/* =========================================================
   12. CATCH THE GLOW MINI GAME
========================================================= */

const gameArea = $("#gameArea");
const gameOrb = $("#gameOrb");
const gameStart = $("#gameStart");
const gameScore = $("#gameScore");
const gameTime = $("#gameTime");
const gameMessage = $("#gameMessage");

let score = 0;
let remainingTime = 20;
let gameRunning = false;
let gameTimer = null;

function moveGameOrb() {
  if (!gameArea || !gameOrb) return;

  const maxX = Math.max(0, gameArea.clientWidth - gameOrb.offsetWidth);
  const maxY = Math.max(0, gameArea.clientHeight - gameOrb.offsetHeight);

  gameOrb.style.left = `${Math.random() * maxX}px`;
  gameOrb.style.top = `${Math.random() * maxY}px`;
}

function startGame() {
  if (!gameArea || !gameOrb || gameRunning) return;

  score = 0;
  remainingTime = 20;
  gameRunning = true;

  if (gameScore) gameScore.textContent = score;
  if (gameTime) gameTime.textContent = remainingTime;
  if (gameMessage) gameMessage.textContent = "Catch the glowing orb!";

  gameOrb.style.display = "block";
  moveGameOrb();

  gameTimer = window.setInterval(() => {
    remainingTime--;

    if (gameTime) {
      gameTime.textContent = remainingTime;
    }

    if (remainingTime <= 0) {
      clearInterval(gameTimer);
      gameRunning = false;
      gameOrb.style.display = "none";

      if (gameMessage) {
        gameMessage.textContent = `Time's up! Your score: ${score}`;
      }

      if (gameStart) {
        gameStart.textContent = "Play Again";
      }
    }
  }, 1000);

  if (gameStart) {
    gameStart.textContent = "Game Running...";
  }
}

gameStart?.addEventListener("click", startGame);

gameOrb?.addEventListener("click", () => {
  if (!gameRunning) return;

  score++;

  if (gameScore) {
    gameScore.textContent = score;
  }

  moveGameOrb();
});

/* =========================================================
   13. REGISTRATION PREVIEW FORM
========================================================= */

const registrationForm = $("#registrationForm");
const formMessage = $("#formMessage");

registrationForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (formMessage) {
    formMessage.textContent =
      "Thank you! Your details have been entered in this preview.";
  }

  registrationForm.reset();
});

/* =========================================================
   14. CURRENT YEAR
========================================================= */

const yearElement = $("#currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* =========================================================
   15. PAGE INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("page-ready");
});

console.log("TECHNORA 4.0 — Experience initialized.");
