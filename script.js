
import * as THREE from "three";

/* =========================================
   TECHNORA 4.0 — HYBRID 3D ENGINE
   ========================================= */

const canvas = document.querySelector("#universe");

if (!canvas) {
  throw new Error("Universe canvas is missing.");
}

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const isMobile = () => window.innerWidth <= 650;

/* =========================================
   THREE.JS SCENE
   ========================================= */

const scene = new THREE.Scene();

scene.fog = new THREE.FogExp2(0x050510, 0.012);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

camera.position.set(0, 0, 17);

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: !isMobile(),
  powerPreference: "high-performance"
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, isMobile() ? 1.25 : 1.75)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;

/* =========================================
   LIGHTING
   ========================================= */

scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const blueLight = new THREE.PointLight(
  0x477dff, 65, 45
);

blueLight.position.set(-8, 5, 5);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(
  0xa16aff, 55, 40
);

purpleLight.position.set(8, -5, -5);
scene.add(purpleLight);

/* =========================================
   MATERIALS
   ========================================= */

const chrome = new THREE.MeshPhysicalMaterial({
  color: 0xdce6ff,
  metalness: 0.9,
  roughness: 0.15,
  clearcoat: 1
});

const blue = new THREE.MeshPhysicalMaterial({
  color: 0x416eff,
  metalness: 0.75,
  roughness: 0.2,
  emissive: 0x101f65,
  emissiveIntensity: 0.8
});

/* =========================================
   CENTRAL PORTAL
   ========================================= */

const universe = new THREE.Group();
scene.add(universe);

const portal = new THREE.Group();
universe.add(portal);

const rings = [];

for (let i = 0; i < 4; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(
      2.3 + i * 0.45,
      i === 0 ? 0.045 : 0.018,
      12,
      120
    ),
    i % 2 === 0 ? chrome : blue
  );

  ring.rotation.x = Math.PI / 2.5;
  ring.rotation.y = i * 0.3;

  portal.add(ring);
  rings.push(ring);
}

const core = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.85, 2),
  blue
);

portal.add(core);

const coreWire = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.05, 1),
  new THREE.MeshBasicMaterial({
    color: 0x78aaff,
    wireframe: true,
    transparent: true,
    opacity: 0.35
  })
);

portal.add(coreWire);

/* =========================================
   STAR FIELD
   ========================================= */

const starCount = isMobile() ? 450 : 1200;

const starPositions = new Float32Array(starCount * 3);

for (let i = 0; i < starCount; i++) {
  starPositions[i * 3] = (Math.random() - 0.5) * 100;
  starPositions[i * 3 + 1] = (Math.random() - 0.5) * 80;
  starPositions[i * 3 + 2] = (Math.random() - 0.5) * 70;
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xb9d0ff,
    size: isMobile() ? 0.055 : 0.075,
    transparent: true,
    opacity: 0.8
  })
);

scene.add(stars);

/* =========================================
   DESTINATIONS
   ========================================= */

const destinationData = [
  {
    id: "about",
    geometry: new THREE.IcosahedronGeometry(0.65, 1),
    desktop: [-5.8, 2.8, 0],
    mobile: [-2.0, 4.0, 0]
  },
  {
    id: "events",
    geometry: new THREE.TorusKnotGeometry(
      0.55, 0.15, 80, 10
    ),
    desktop: [5.8, 2.8, 0],
    mobile: [2.0, 2.0, 0]
  },
  {
    id: "schedule",
    geometry: new THREE.OctahedronGeometry(0.8),
    desktop: [-6, -2, 0],
    mobile: [-2.0, -1.0, 0]
  },
  {
    id: "gallery",
    geometry: new THREE.DodecahedronGeometry(0.75),
    desktop: [6, -2, 0],
    mobile: [2.0, -4.0, 0]
  }
];

const destinations = [];

destinationData.forEach((item, index) => {
  const group = new THREE.Group();

  const mesh = new THREE.Mesh(
    item.geometry,
    index % 2 === 0 ? chrome : blue
  );

  group.add(mesh);

  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.015, 8, 70),
    chrome
  );

  orbit.rotation.x = Math.PI / 2.5;
  group.add(orbit);

  group.userData.section = item.id;

  const position = isMobile()
    ? item.mobile
    : item.desktop;

  group.position.set(...position);

  universe.add(group);
  destinations.push(group);
});

/* =========================================
   RESPONSIVE POSITIONING
   ========================================= */

function updateLayout() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const mobile = width <= 650;

  camera.aspect = width / height;
  camera.fov = mobile ? 65 : 55;
  camera.position.set(0, 0, mobile ? 21 : 17);
  camera.updateProjectionMatrix();

  destinations.forEach((group, index) => {
    const item = destinationData[index];

    const position = mobile
      ? item.mobile
      : item.desktop;

    group.position.set(...position);
  });

  renderer.setSize(width, height);

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.75)
  );
}

/* =========================================
   RAYCASTING
   ========================================= */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let hovered = null;

function getDestination(object) {
  while (object) {
    if (object.userData.section) return object;
    object = object.parent;
  }

  return null;
}

function pointerMove(event) {
  if (isMobile()) return;

  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(
    destinations,
    true
  );

  hovered = hits.length
    ? getDestination(hits[0].object)
    : null;

  canvas.style.cursor = hovered ? "pointer" : "default";
}

function pointerClick(event) {
  if (isMobile()) return;

  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(
    destinations,
    true
  );

  if (!hits.length) return;

  const target = getDestination(hits[0].object);

  if (target) {
    document.getElementById(
      target.userData.section
    )?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth"
    });
  }
}

window.addEventListener("pointermove", pointerMove);
canvas.addEventListener("click", pointerClick);

/* =========================================
   SCROLL REVEAL
   ========================================= */

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

/* =========================================
   MOBILE MENU
   ========================================= */

const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

menuToggle?.addEventListener("click", () => {
  const open = mobileMenu.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(open));
});

mobileMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

/* =========================================
   ANIMATION
   ========================================= */

const clock = new THREE.Clock();

let animationFrame;
let running = true;

function animate() {
  if (!running) return;

  animationFrame = requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  if (!reducedMotion) {
    portal.rotation.y = elapsed * 0.12;

    rings.forEach((ring, index) => {
      ring.rotation.z +=
        (index % 2 === 0 ? 1 : -1) *
        0.0015;
    });

    core.rotation.x = elapsed * 0.3;
    core.rotation.y = elapsed * 0.4;

    coreWire.rotation.y = -elapsed * 0.3;

    destinations.forEach((group, index) => {
      group.rotation.y = elapsed * (0.25 + index * 0.06);

      group.position.y +=
        Math.sin(elapsed + index) * 0.0015;

      const targetScale = group === hovered ? 1.2 : 1;

      group.scale.lerp(
        new THREE.Vector3(targetScale,targetScale,targetScale),
        0.08
      );
    });

    stars.rotation.y = elapsed * 0.004;

    universe.rotation.y +=
      (pointer.x * 0.025 - universe.rotation.y) * 0.02;
  }

  renderer.render(scene, camera);
}

/* =========================================
   VISIBILITY & CLEANUP
   ========================================= */

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    running = false;
    cancelAnimationFrame(animationFrame);
  } else if (!running) {
    running = true;
    clock.start();
    animate();
  }
});

window.addEventListener("resize", updateLayout);

updateLayout();
animate();
