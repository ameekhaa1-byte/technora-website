import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const $ = (selector) => document.querySelector(selector);

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

/* =====================================
   1. CINEMATIC ROBOT INTRO
===================================== */

const intro = $("#intro");
const enterButton = $("#enterButton");
const robot = $("#introRobot");
const robotStage = $("#robotStage");

document.body.classList.add("intro-active");

let introEntered = false;

if (robot && robotStage && !reducedMotion) {
  robotStage.addEventListener("pointermove", (event) => {
    if (introEntered) return;

    const rect = robotStage.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    robot.style.transform =
      `translateY(-10px) rotateY(${x * 12}deg) rotateX(${-y * 10}deg)`;
  });

  robotStage.addEventListener("pointerleave", () => {
    robot.style.transform = "";
  });
}

enterButton?.addEventListener("click", () => {
  if (introEntered) return;

  introEntered = true;

  enterButton.disabled = true;
  enterButton.textContent = "WELCOME TO TECHNORA";

  intro?.classList.add("is-gone");
  document.body.classList.remove("intro-active");
  document.body.classList.add("entered");

  window.setTimeout(() => {
    intro?.remove();
    revealObserver?.observe(document.body);
  }, 1100);
});


/* =====================================
   2. MOBILE NAVIGATION
===================================== */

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


/* =====================================
   3. SCROLL REVEAL
===================================== */

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});


/* =====================================
   4. THREE.JS CHROME HERO
===================================== */

const canvas = $("#heroCanvas");

if (canvas && !reducedMotion) {
  let renderer;

  try {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );

    camera.position.z = 8;

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.7)
    );

    renderer.setSize(
      canvas.clientWidth || window.innerWidth,
      canvas.clientHeight || window.innerHeight
    );

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    const environment = new RoomEnvironment();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(environment).texture;

    scene.environment = envTexture;

    const chromeMaterial = new THREE.MeshStandardMaterial({
      color: 0xc5d4e2,
      metalness: 1,
      roughness: 0.16,
      envMapIntensity: 1.8
    });

    const blueMaterial = new THREE.MeshStandardMaterial({
      color: 0x168bff,
      emissive: 0x0864d5,
      emissiveIntensity: 2,
      metalness: 0.7,
      roughness: 0.2
    });

    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xd6ae69,
      metalness: 0.9,
      roughness: 0.2
    });

    const sculpture = new THREE.Group();

    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.15, 0.32, 180, 24, 2, 3),
      chromeMaterial
    );

    sculpture.add(knot);

    const ringOne = new THREE.Mesh(
      new THREE.TorusGeometry(1.8, 0.025, 12, 120),
      blueMaterial
    );

    ringOne.rotation.x = Math.PI / 2.4;
    sculpture.add(ringOne);

    const ringTwo = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.018, 12, 120),
      goldMaterial
    );

    ringTwo.rotation.y = Math.PI / 2.7;
    sculpture.add(ringTwo);

    const pearl = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.19, 2),
      blueMaterial
    );

    pearl.position.set(1.8, 0.9, 0.3);
    sculpture.add(pearl);

    scene.add(sculpture);

    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambient);

    const blueLight = new THREE.PointLight(0x168bff, 35, 15);
    blueLight.position.set(3, 2, 4);
    scene.add(blueLight);

    const goldLight = new THREE.PointLight(0xd9b66b, 22, 15);
    goldLight.position.set(-3, -2, 3);
    scene.add(goldLight);

    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 450;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }

    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0x78cfff,
        size: 0.025,
        transparent: true,
        opacity: 0.8
      })
    );

    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;

    window.addEventListener("pointermove", (event) => {
      mouseX = (event.clientX / window.innerWidth - 0.5) * 0.3;
      mouseY = (event.clientY / window.innerHeight - 0.5) * 0.2;
    });

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

      knot.rotation.x = time * 0.15;
      knot.rotation.y = time * 0.23;

      ringOne.rotation.z = time * 0.12;
      ringTwo.rotation.x = time * 0.09;

      pearl.position.y = 0.9 + Math.sin(time * 1.5) * 0.15;

      sculpture.rotation.y +=
        (mouseX - sculpture.rotation.y) * 0.025;

      sculpture.rotation.x +=
        (mouseY - sculpture.rotation.x) * 0.025;

      particles.rotation.y = time * 0.015;

      renderer.render(scene, camera);
    }

    animate();

    function resizeScene() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
    }

    window.addEventListener("resize", resizeScene);

    window.addEventListener("pagehide", () => {
      renderer.dispose();
      pmrem.dispose();
      envTexture.dispose();
    }, { once: true });

  } catch (error) {
    console.error("Three.js hero could not initialise:", error);
  }
}


/* =====================================
   5. CATCH THE GLOW GAME
===================================== */

const gameArea = $("#gameArea");
const gameOrb = $("#gameOrb");
const gameStart = $("#gameStart");
const gameScore = $("#gameScore");
const gameTime = $("#gameTime");
const gameMessage = $("#gameMessage");

let score = 0;
let timeLeft = 15;
let gameRunning = false;
let gameTimer = null;

function moveOrb() {
  if (!gameArea || !gameOrb) return;

  const maxX = Math.max(0, gameArea.clientWidth - 45);
  const maxY = Math.max(0, gameArea.clientHeight - 85);

  gameOrb.style.left =
    `${Math.random() * maxX}px`;

  gameOrb.style.top =
    `${45 + Math.random() * Math.max(0, maxY - 45)}px`;
}

function finishGame() {
  gameRunning = false;

  clearInterval(gameTimer);

  if (gameOrb) gameOrb.style.display = "none";
  if (gameStart) gameStart.style.display = "block";

  if (gameStart) gameStart.textContent = "PLAY AGAIN ↗";

  if (gameMessage) {
    gameMessage.textContent = `Time's up! Your score: ${score}`;
  }
}

gameStart?.addEventListener("click", () => {
  if (gameRunning) return;

  score = 0;
  timeLeft = 15;
  gameRunning = true;

  if (gameScore) gameScore.textContent = score;
  if (gameTime) gameTime.textContent = timeLeft;

  if (gameStart) gameStart.style.display = "none";
  if (gameOrb) gameOrb.style.display = "block";

  if (gameMessage) gameMessage.textContent = "Catch the glowing orb!";

  moveOrb();

  gameTimer = setInterval(() => {
    timeLeft--;

    if (gameTime) gameTime.textContent = timeLeft;

    if (timeLeft <= 0) {
      finishGame();
    }
  }, 1000);
});

gameOrb?.addEventListener("click", () => {
  if (!gameRunning) return;

  score++;

  if (gameScore) gameScore.textContent = score;

  moveOrb();
});


/* =====================================
   6. REGISTRATION PREVIEW
===================================== */

const registrationForm = $("#registrationForm");
const formMessage = $("#formMessage");

registrationForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!registrationForm.reportValidity()) return;

  if (formMessage) {
    formMessage.textContent =
      "Thank you for your interest in TECHNORA 4.0! This preview form does not save your information.";
  }

  registrationForm.reset();
});


/* =====================================
   7. INITIAL EXPERIENCE
===================================== */

window.addEventListener("load", () => {
  document.body.classList.add("page-loaded");
});

console.log("TECHNORA 4.0 — SYSTEM ONLINE");
