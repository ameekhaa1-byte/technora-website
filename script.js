import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/* TECHNORA 4.0 — interactive chrome experience */
const $ = (selector) => document.querySelector(selector);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Intro */
const intro = $("#intro");
$("#enterButton")?.addEventListener("click", () => {
  intro?.classList.add("is-gone");
  document.body.classList.add("entered");
});

/* Mobile navigation */
const menuButton = $("#menuButton");
const mobileMenu = $("#mobileMenu");
menuButton?.addEventListener("click", () => {
  const open = mobileMenu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
mobileMenu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  mobileMenu.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));

/* Reveal on scroll */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* Soft cursor light on devices with a fine pointer */
const cursorGlow = $("#cursorGlow");
if (window.matchMedia("(pointer:fine)").matches && cursorGlow) {
  cursorGlow.style.display = "block";
  window.addEventListener("pointermove", (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

/* Three.js hero sculpture */
const canvas = $("#heroCanvas");
if (canvas) {
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    const renderer = new THREE.WebGLRenderer({
      canvas, alpha: true, antialias: !/Android|iPhone|iPad/i.test(navigator.userAgent),
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = new RoomEnvironment();
    const envTexture = pmrem.fromScene(environment, 0.04).texture;
    scene.environment = envTexture;

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 4.2);
    key.position.set(-4, 5, 7); scene.add(key);
    const rim = new THREE.PointLight(0x7c9cff, 35, 18);
    rim.position.set(4, -1, 4); scene.add(rim);
    const warm = new THREE.PointLight(0xff9d5c, 22, 16);
    warm.position.set(-4, -3, 1); scene.add(warm);

    const chrome = new THREE.MeshPhysicalMaterial({
      color: 0xdedede, metalness: 1, roughness: 0.12,
      clearcoat: 1, clearcoatRoughness: 0.08,
      envMapIntensity: 2.1, iridescence: 0.85, iridescenceIOR: 1.35,
      iridescenceThicknessRange: [100, 650]
    });
    const darkChrome = new THREE.MeshPhysicalMaterial({
      color: 0x777b85, metalness: 1, roughness: 0.2,
      clearcoat: 1, envMapIntensity: 1.8, iridescence: 0.5
    });

    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // Interlocking liquid-metal forms create a sculptural, abstract centrepiece.
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.55, 0.36, 220, 32, 2, 5), chrome);
    knot.rotation.set(0.35, 0.2, -0.28);
    sculpture.add(knot);

    const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.055, 18, 180), darkChrome);
    ringA.rotation.set(1.12, 0.35, 0.1);
    sculpture.add(ringA);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.035, 14, 160), chrome);
    ringB.rotation.set(0.35, 1.15, 0.7);
    sculpture.add(ringB);

    const pearl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 3), chrome);
    pearl.position.set(0.2, 0.1, 1.1);
    sculpture.add(pearl);

    // Fine particles add depth without heavy post-processing.
    const count = window.innerWidth < 650 ? 280 : 650;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 17;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({
      color: 0xc9d4e4, size: 0.018, transparent: true, opacity: 0.65
    }));
    scene.add(particles);

    let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
    window.addEventListener("pointermove", (event) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 0.55;
      targetY = (event.clientY / window.innerHeight - 0.5) * 0.3;
    }, { passive: true });

    function resize() {
      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.position.z = width < 650 ? 11.7 : width < 1000 ? 10.5 : 9.6;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const clock = new THREE.Clock();
    let raf = 0, active = true;
    function render() {
      if (!active) return;
      raf = requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      if (!reducedMotion) {
        pointerX += (targetX - pointerX) * 0.025;
        pointerY += (targetY - pointerY) * 0.025;
        sculpture.rotation.y = t * 0.11 + pointerX;
        sculpture.rotation.x = Math.sin(t * 0.18) * 0.12 + pointerY;
        knot.rotation.z = Math.sin(t * 0.16) * 0.12;
        ringA.rotation.z += 0.0017;
        ringB.rotation.x -= 0.0012;
        pearl.position.y = 0.1 + Math.sin(t * 0.7) * 0.15;
        particles.rotation.y = t * 0.008;
      }
      renderer.render(scene, camera);
    }
    render();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { active = false; cancelAnimationFrame(raf); }
      else if (!active) { active = true; clock.start(); render(); }
    });
  } catch (error) {
    console.warn("3D scene could not start; CSS background remains active.", error);
    canvas.style.display = "none";
  }
}

/* Mini-game: Catch the Glow */
const startButton = $("#startGame");
const target = $("#glowTarget");
const board = $("#gameBoard");
const scoreOutput = $("#gameScore");
const timeOutput = $("#gameTime");
const bestOutput = $("#gameBest");
const gameMessage = $("#gameMessage");
const gameHint = $("#gameHint");
let score = 0, seconds = 15, gameTimer = null, playing = false, best = 0;

function moveTarget() {
  const rect = board.getBoundingClientRect();
  const margin = 42;
  const x = margin + Math.random() * Math.max(1, rect.width - margin * 2);
  const y = 65 + Math.random() * Math.max(1, rect.height - 125);
  target.style.left = `${x}px`;
  target.style.top = `${y}px`;
}
function finishGame() {
  playing = false;
  clearInterval(gameTimer);
  target.disabled = true;
  target.style.opacity = "0";
  best = Math.max(best, score);
  bestOutput.textContent = String(best).padStart(2, "0");
  gameMessage.textContent = `TIME! You caught ${score} ${score === 1 ? "glow" : "glows"}. Play again?`;
  gameHint.textContent = "ROUND COMPLETE";
  startButton.textContent = "PLAY AGAIN ↗";
}
startButton?.addEventListener("click", () => {
  clearInterval(gameTimer);
  score = 0; seconds = 15; playing = true;
  scoreOutput.textContent = "00";
  timeOutput.textContent = "15";
  gameMessage.textContent = "Go! Catch as many as you can.";
  gameHint.textContent = "TAP THE GLOWING ORB";
  target.disabled = false;
  target.style.opacity = "1";
  moveTarget();
  startButton.textContent = "GAME IN PROGRESS";
  gameTimer = setInterval(() => {
    seconds -= 1;
    timeOutput.textContent = String(seconds).padStart(2, "0");
    if (seconds <= 0) finishGame();
  }, 1000);
});
target?.addEventListener("click", () => {
  if (!playing) return;
  score += 1;
  scoreOutput.textContent = String(score).padStart(2, "0");
  moveTarget();
});
bestOutput.textContent = "00";

/* Registration preview — intentionally not connected to a database yet. */
const registrationForm = $("#registrationForm");
const formNote = $("#formNote");
registrationForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!registrationForm.reportValidity()) return;
  const data = new FormData(registrationForm);
  const firstName = String(data.get("fullName") || "").trim().split(/\s+/)[0];
  formNote.textContent = `Thanks, ${firstName || "there"}! Your form preview is valid. No information has been sent or saved because the registration database is not connected yet.`;
  formNote.classList.add("form-success");
});
