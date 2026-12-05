import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/* ==========================================
   TECHNORA 4.0 — CINEMATIC GAME ENGINE
========================================== */

const $ = (id) => document.getElementById(id);

// LOADING SCREEN

window.addEventListener("load", () => {
  setTimeout(() => $("loading-screen")?.classList.add("hide"), 1500);
});

// NAVIGATION

const menu = $("menu-toggle");
const nav = $("main-navigation");

menu?.addEventListener("click", () => nav?.classList.toggle("open"));

nav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => nav.classList.remove("open"));
});

$("enter-world")?.addEventListener("click", () => {
  $("world")?.scrollIntoView({ behavior: "smooth" });
});

// EVENT MISSIONS

const events = [
  ["01", "VR HORROR ROOM", "Enter the unknown. Experience fear."],
  ["02", "24-HOUR HACKATHON", "Build something extraordinary."],
  ["03", "GAME CENTER", "Enter the arena. Play to win."],
  ["04", "PAPER PRESENTATION", "Present ideas that inspire change."],
  ["05", "EXHIBITION", "Discover innovation and creativity."],
  ["06", "ESCAPE ROOM", "Solve clues. Beat the clock."],
  ["07", "TREASURE HUNT", "Follow the clues. Find the treasure."],
  ["08", "REEL MAKING", "Create. Capture. Tell your story."],
  ["09", "QUIZ", "Challenge your knowledge."],
  ["10", "FIFA TOURNAMENT", "Show your football skills."],
  ["11", "E-FOOTBALL", "Compete for digital glory."],
  ["12", "PUBG TOURNAMENT", "Squad up. Enter the battle."]
];

const eventContainer = $("event-container");

if (eventContainer) {
  eventContainer.innerHTML = events.map(([number, name, description]) => `
    <article class="mission-card">
      <span class="number">MISSION // ${number}</span>
      <h3>${name}</h3>
      <p>${description}</p>
    </article>
  `).join("");
}

// SCENE

const host = $("city-scene");

if (!host) {
  throw new Error("Missing city-scene element in index.html");
}

host.innerHTML = "";
host.style.position = "relative";
host.style.width = "100%";
host.style.height = "100%";
host.style.minHeight = "520px";
host.style.overflow = "hidden";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050912);
scene.fog = new THREE.FogExp2(0x101b2c, 0.009);

const camera = new THREE.PerspectiveCamera(
  55,
  host.clientWidth / host.clientHeight,
  0.1,
  300
);

camera.position.set(0, 7, 19);
camera.lookAt(0, 3, -10);

const renderer = new THREE.WebGLRenderer({
  antialias: window.innerWidth > 600,
  powerPreference: "high-performance"
});

renderer.setSize(host.clientWidth, host.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

renderer.domElement.style.position = "absolute";
renderer.domElement.style.inset = "0";
renderer.domElement.style.width = "100%";
renderer.domElement.style.height = "100%";

host.appendChild(renderer.domElement);

// LIGHTING

scene.add(new THREE.HemisphereLight(0x91b6e2, 0x10131c, 1.8));

const moon = new THREE.DirectionalLight(0xc0d9ff, 2.5);
moon.position.set(-15, 25, 10);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
scene.add(moon);

const greenNeon = new THREE.PointLight(0xa6ff4d, 35, 60);
greenNeon.position.set(-8, 8, 0);
scene.add(greenNeon);

const blueNeon = new THREE.PointLight(0x238dff, 40, 65);
blueNeon.position.set(8, 10, -20);
scene.add(blueNeon);

// GROUND

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(120, 180),
  new THREE.MeshStandardMaterial({
    color: 0x171c25,
    roughness: 0.7,
    metalness: 0.2
  })
);

ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.05, -35);
ground.receiveShadow = true;
scene.add(ground);

// ROAD

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(14, 180),
  new THREE.MeshStandardMaterial({
    color: 0x090e15,
    roughness: 0.3,
    metalness: 0.35
  })
);

road.rotation.x = -Math.PI / 2;
road.position.set(0, 0, -35);
road.receiveShadow = true;
scene.add(road);

// ROAD LINES

const roadLineMaterial = new THREE.MeshBasicMaterial({
  color: 0xc1cbd8
});

for (let z = 15; z > -110; z -= 8) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.025, 3),
    roadLineMaterial
  );

  line.position.set(0, 0.025, z);
  scene.add(line);
}

// CITY BUILDINGS

const concreteMaterials = [
  0x182333,
  0x202d40,
  0x111c2b,
  0x29394b
].map(color => new THREE.MeshStandardMaterial({
  color,
  roughness: 0.75,
  metalness: 0.35
}));

const windowMaterials = [
  new THREE.MeshBasicMaterial({ color: 0xa6ff4d }),
  new THREE.MeshBasicMaterial({ color: 0x72baff }),
  new THREE.MeshBasicMaterial({ color: 0xffd88a })
];

function createBuilding(x, z, width, height, depth) {
  const group = new THREE.Group();

  const building = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    concreteMaterials[Math.floor(Math.random() * concreteMaterials.length)]
  );

  building.position.y = height / 2;
  building.castShadow = true;
  building.receiveShadow = true;
  group.add(building);

  // Glass facade

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.88, height * 0.95, depth * 0.88),
    new THREE.MeshPhysicalMaterial({
      color: 0x152a3c,
      metalness: 0.65,
      roughness: 0.16,
      clearcoat: 1
    })
  );

  glass.position.y = height / 2;
  group.add(glass);

  // Illuminated windows

  const rows = Math.floor(height / 1.5);
  const columns = Math.max(2, Math.floor(width / 0.8));

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      if (Math.random() > 0.68) continue;

      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.35, 0.04),
        windowMaterials[Math.floor(Math.random() * windowMaterials.length)]
      );

      windowMesh.position.set(
        -width / 2 + 0.5 + col * 0.75,
        1 + row * 1.5,
        depth / 2 + 0.025
      );

      group.add(windowMesh);
    }
  }

  // Rooftop light

  const rooftop = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.55, 0.1, 0.15),
    new THREE.MeshBasicMaterial({ color: 0xa6ff4d })
  );

  rooftop.position.set(0, height + 0.1, depth / 2);
  group.add(rooftop);

  group.position.set(x, 0, z);
  scene.add(group);
}

for (let i = 0; i < 30; i++) {
  const z = 12 - i * 4.8;

  createBuilding(
    -10 - Math.random() * 4,
    z,
    4 + Math.random() * 2,
    9 + Math.random() * 18,
    4
  );

  createBuilding(
    10 + Math.random() * 4,
    z - 2,
    4 + Math.random() * 2,
    10 + Math.random() * 20,
    4
  );
}

// CAR MODEL LOADER

const carGroup = new THREE.Group();
scene.add(carGroup);

carGroup.position.set(0, 0, 7);

const loader = new GLTFLoader();

let carModel = null;

loader.load(
  "./assets/technora-car.glb",

  (gltf) => {
    carModel = gltf.scene;

    carModel.scale.setScalar(1.1);

    carModel.traverse(object => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;

        if (object.material) {
          object.material.envMapIntensity = 1.2;
        }
      }
    });

    // Center model on its ground level

    const bounds = new THREE.Box3().setFromObject(carModel);
    const center = bounds.getCenter(new THREE.Vector3());

    carModel.position.x -= center.x;
    carModel.position.y -= bounds.min.y;
    carModel.position.z -= center.z;

    carGroup.add(carModel);

    console.log("TECHNORA sports car loaded.");
  },

  undefined,

  (error) => {
    console.error("Car model could not load:", error);
  }
);

// WET ROAD LIGHT REFLECTIONS

for (let i = 0; i < 22; i++) {
  const reflection = new THREE.Mesh(
    new THREE.PlaneGeometry(
      0.4 + Math.random() * 1.5,
      1 + Math.random() * 4
    ),

    new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? 0x5c8cb1 : 0x9bd34b,
      transparent: true,
      opacity: 0.13
    })
  );

  reflection.rotation.x = -Math.PI / 2;

  reflection.position.set(
    (Math.random() - 0.5) * 10,
    0.018,
    -Math.random() * 70
  );

  scene.add(reflection);
}

// STARS

const starPositions = [];

for (let i = 0; i < 600; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 100,
    12 + Math.random() * 35,
    -Math.random() * 120
  );
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(starPositions, 3)
);

scene.add(new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xb7d3f2,
    size: 0.13
  })
));

// CINEMATIC CAMERA

let mouseX = 0;
let mouseY = 0;

window.addEventListener("pointermove", event => {
  mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
}, { passive: true });

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  camera.position.x += (
    mouseX * 1.2 - camera.position.x
  ) * 0.015;

  camera.position.y += (
    7 + mouseY * 0.4 - camera.position.y
  ) * 0.015;

  camera.lookAt(0, 3, -10);

  carGroup.position.x = Math.sin(time * 0.3) * 0.3;
  carGroup.position.y = Math.sin(time * 1.5) * 0.025;

  carGroup.rotation.y = Math.sin(time * 0.3) * 0.025;

  greenNeon.intensity = 35 + Math.sin(time * 2) * 5;

  renderer.render(scene, camera);
}

animate();

// RESPONSIVE RESIZE

window.addEventListener("resize", () => {
  const width = Math.max(host.clientWidth, 1);
  const height = Math.max(host.clientHeight, 1);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});

console.log("TECHNORA 4.0 cinematic engine initialized.");
