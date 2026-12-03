
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

const canvas = document.getElementById("universe");
const intro = document.getElementById("intro");
const enterButton = document.getElementById("enterButton");
const backButton = document.getElementById("backButton");
const homeButton = document.getElementById("homeButton");
const insidePanel = document.getElementById("insidePanel");
const objectHint = document.getElementById("objectHint");
const navigation = document.getElementById("universeNavigation");
const loadingScreen = document.getElementById("loadingScreen");

const panelTitle = document.getElementById("panelTitle");
const panelEyebrow = document.getElementById("panelEyebrow");
const panelDescription = document.getElementById("panelDescription");
const panelDetails = document.getElementById("panelDetails");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030407);
scene.fog = new THREE.FogExp2(0x030407, 0.012);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

camera.position.set(0, 1, 18);
camera.lookAt(0, 0, 0);

let renderer;

try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false
  });
} catch (error) {
  console.error(error);
  loadingScreen.innerHTML =
    "<p>3D EXPERIENCE COULD NOT START. PLEASE TRY A WEBGL-ENABLED BROWSER.</p>";
  throw error;
}

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

// Lighting and reflections
scene.add(new THREE.AmbientLight(0xffffff, 0.8));

const mainLight = new THREE.DirectionalLight(0xffffff, 3);
mainLight.position.set(5, 8, 10);
scene.add(mainLight);

const blueLight = new THREE.PointLight(0x477dff, 35, 30);
blueLight.position.set(-8, 3, 3);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(0x9b55ff, 28, 30);
purpleLight.position.set(7, -4, -5);
scene.add(purpleLight);

const pmrem = new THREE.PMREMGenerator(renderer);
const environment = new RoomEnvironment();
scene.environment = pmrem.fromScene(environment, 0.04).texture;
environment.dispose();
pmrem.dispose();

const chromeMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xdce5f2,
  metalness: 1,
  roughness: 0.12,
  clearcoat: 1,
  clearcoatRoughness: 0.08
});

const darkMaterial = new THREE.MeshStandardMaterial({
  color: 0x111827,
  metalness: 0.8,
  roughness: 0.28
});

const blueMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x376dff,
  metalness: 0.8,
  roughness: 0.2,
  emissive: 0x071b55
});

// Main universe
const universe = new THREE.Group();
scene.add(universe);

// Star field
const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 1800; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 100,
    (Math.random() - 0.5) * 70,
    (Math.random() - 0.5) * 80
  );
}

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xb9c9e8,
    size: 0.055,
    transparent: true,
    opacity: 0.8
  })
);

scene.add(stars);

// Central portal
const portal = new THREE.Group();
universe.add(portal);

const mainRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.3, 0.055, 16, 120),
  chromeMaterial
);
portal.add(mainRing);

const innerRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.85, 0.025, 12, 100),
  blueMaterial
);
portal.add(innerRing);

const outerRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.65, 0.018, 12, 120),
  chromeMaterial
);
portal.add(outerRing);

mainRing.rotation.x = 0.35;
innerRing.rotation.x = 0.35;
outerRing.rotation.x = 0.35;

// Portal core
const core = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.75, 2),
  new THREE.MeshPhysicalMaterial({
    color: 0x8eaaff,
    metalness: 0.9,
    roughness: 0.12,
    emissive: 0x132c72
  })
);
portal.add(core);

// 3D title
const fontLoader = new FontLoader();

fontLoader.load(
  "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_bold.typeface.json",
  (font) => {
    const titleGeometry = new TextGeometry("TECHNORA", {
      font,
      size: 0.48,
      depth: 0.12,
      curveSegments: 12,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.015,
      bevelSegments: 4
    });

    titleGeometry.computeBoundingBox();
    const width =
      titleGeometry.boundingBox.max.x -
      titleGeometry.boundingBox.min.x;

    titleGeometry.translate(-width / 2, 0, 0);

    const titleMesh = new THREE.Mesh(titleGeometry, chromeMaterial);
    titleMesh.position.set(0, 0.35, 0.8);
    portal.add(titleMesh);

    const numberGeometry = new TextGeometry("4.0", {
      font,
      size: 0.3,
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.01,
      bevelSegments: 3
    });

    numberGeometry.computeBoundingBox();
    const numberWidth =
      numberGeometry.boundingBox.max.x -
      numberGeometry.boundingBox.min.x;

    numberGeometry.translate(-numberWidth / 2, 0, 0);

    const numberMesh = new THREE.Mesh(numberGeometry, chromeMaterial);
    numberMesh.position.set(0, -0.25, 0.8);
    portal.add(numberMesh);
  },
  undefined,
  (error) => console.error("3D font could not load:", error)
);

// Text labels for universe objects
function createLabel(text) {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 512;
  labelCanvas.height = 128;

  const context = labelCanvas.getContext("2d");
  context.clearRect(0, 0, 512, 128);
  context.font = "bold 43px Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#ffffff";
  context.shadowColor = "#6c8dff";
  context.shadowBlur = 18;
  context.fillText(text, 256, 64);

  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    })
  );

  sprite.scale.set(2.5, 0.63, 1);
  sprite.position.y = -1.1;

  return sprite;
}

// Destination information
const destinations = {
  ABOUT: {
    title: "ABOUT TECHNORA",
    description: "Discover the vision, creativity and technology behind TECHNORA 4.0.",
    details: "INNOVATION • CREATIVITY • TECHNOLOGY"
  },
  EVENTS: {
    title: "EVENTS",
    description: "Explore the events and experiences of TECHNORA 4.0.",
    details: "EVENT INFORMATION WILL BE UPDATED HERE."
  },
  SCHEDULE: {
    title: "SCHEDULE",
    description: "Your guide to the TECHNORA 4.0 programme.",
    details: "PROGRAMME AND TIMINGS WILL BE ANNOUNCED HERE."
  },
  GALLERY: {
    title: "GALLERY",
    description: "A space for moments, memories and highlights.",
    details: "EVENT PHOTOS AND VIDEOS WILL APPEAR HERE."
  },
  TEAM: {
    title: "OUR TEAM",
    description: "Meet the people working together to create TECHNORA 4.0.",
    details: "TEAM DETAILS WILL BE ADDED HERE."
  },
  REGISTER: {
    title: "GET INVOLVED",
    description: "Discover how to participate in TECHNORA 4.0.",
    details: "REGISTRATION INFORMATION WILL BE ADDED HERE."
  }
};

// Build clickable 3D objects
const objectData = [
  { name: "ABOUT", geometry: new THREE.IcosahedronGeometry(0.72, 1), x: -5.5, y: 2.4, z: 0 },
  { name: "EVENTS", geometry: new THREE.TorusKnotGeometry(0.55, 0.17, 90, 12), x: 5.5, y: 2.4, z: -1 },
  { name: "SCHEDULE", geometry: new THREE.OctahedronGeometry(0.85), x: -6.3, y: -1.8, z: -1 },
  { name: "GALLERY", geometry: new THREE.DodecahedronGeometry(0.8), x: 6.3, y: -1.8, z: 0 },
  { name: "TEAM", geometry: new THREE.TorusGeometry(0.7, 0.22, 18, 60), x: -2.8, y: -4, z: -1 },
  { name: "REGISTER", geometry: new THREE.SphereGeometry(0.75, 32, 32), x: 2.8, y: -4, z: 0 }
];

const clickableObjects = [];

objectData.forEach((item, index) => {
  const group = new THREE.Group();
  group.position.set(item.x, item.y, item.z);
  group.userData.destination = item.name;

  const mesh = new THREE.Mesh(
    item.geometry,
    index % 2 === 0 ? chromeMaterial : blueMaterial
  );

  mesh.userData.destination = item.name;
  group.add(mesh);

  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.018, 8, 80),
    chromeMaterial
  );
  orbit.rotation.x = Math.PI / 2.5;
  group.add(orbit);

  group.add(createLabel(item.name));
  universe.add(group);

  clickableObjects.push(group);
});

// Floating particles around portal
const particleGeometry = new THREE.BufferGeometry();
const particlePositions = [];

for (let i = 0; i < 450; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 3 + Math.random() * 5;

  particlePositions.push(
    Math.cos(angle) * radius,
    (Math.random() - 0.5) * 8,
    Math.sin(angle) * radius
  );
}

particleGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(particlePositions, 3)
);

const particleField = new THREE.Points(
  particleGeometry,
  new THREE.PointsMaterial({
    color: 0x8daeff,
    size: 0.045,
    transparent: true,
    opacity: 0.7
  })
);

universe.add(particleField);

// Interaction
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let selectedObject = null;
let activeTween = null;
let entered = false;
let exploring = false;
let pointerX = 0;
let pointerY = 0;

function setCamera(position, target, duration, callback) {
  activeTween = {
    startPosition: camera.position.clone(),
    endPosition: position.clone(),
    startTarget: cameraTarget.clone(),
    endTarget: target.clone(),
    startTime: performance.now(),
    duration,
    callback
  };
}

let cameraTarget = new THREE.Vector3(0, 0, 0);

function returnToUniverse() {
  exploring = false;
  selectedObject = null;

  insidePanel.classList.remove("open");
  insidePanel.setAttribute("aria-hidden", "true");
  objectHint.style.display = "block";

  setCamera(
    new THREE.Vector3(0, 1, 18),
    new THREE.Vector3(0, 0, 0),
    1100
  );
}

function openDestination(group) {
  if (!entered || exploring) return;

  const name = group.userData.destination;
  const data = destinations[name];

  if (!data) return;

  selectedObject = group;
  exploring = true;

  objectHint.style.display = "none";

  panelEyebrow.textContent = "DISCOVER / " + name;
  panelTitle.textContent = data.title;
  panelDescription.textContent = data.description;
  panelDetails.textContent = data.details;

  const worldPosition = new THREE.Vector3();
  group.getWorldPosition(worldPosition);

  const cameraPosition = worldPosition.clone().add(
    new THREE.Vector3(0, 1.2, 4)
  );

  setCamera(
    cameraPosition,
    worldPosition,
    1200,
    () => {
      insidePanel.classList.add("open");
      insidePanel.setAttribute("aria-hidden", "false");
    }
  );
}

enterButton.addEventListener("click", () => {
  if (entered) return;

  entered = true;
  intro.classList.add("leaving");
  document.body.classList.add("entered");

  setTimeout(() => {
    navigation.style.opacity = "1";
    objectHint.style.opacity = "1";
  }, 700);

  setCamera(
    new THREE.Vector3(0, 1, 18),
    new THREE.Vector3(0, 0, 0),
    1600,
    () => {
      loadingScreen.classList.add("hidden");
    }
  );
});

backButton.addEventListener("click", returnToUniverse);
homeButton.addEventListener("click", returnToUniverse);

// Mouse and touch support
canvas.addEventListener("pointermove", (event) => {
  pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
  pointerY = (event.clientY / window.innerHeight - 0.5) * 2;

  pointer.x = pointerX;
  pointer.y = -pointerY;

  if (!entered || exploring) return;

  raycaster.setFromCamera(pointer, camera);
  const intersects = raycaster.intersectObjects(
    clickableObjects,
    true
  );

  let found = false;

  for (const hit of intersects) {
    let parent = hit.object;

    while (parent && !parent.userData.destination) {
      parent = parent.parent;
    }

    if (parent && parent.userData.destination) {
      found = true;
      break;
    }
  }

  canvas.style.cursor = found ? "pointer" : "grab";
});

canvas.addEventListener("pointerdown", () => {
  if (!entered || exploring) return;

  raycaster.setFromCamera(pointer, camera);

  const intersects = raycaster.intersectObjects(
    clickableObjects,
    true
  );

  for (const hit of intersects) {
    let parent = hit.object;

    while (parent && !parent.userData.destination) {
      parent = parent.parent;
    }

    if (parent && parent.userData.destination) {
      openDestination(parent);
      break;
    }
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && exploring) {
    returnToUniverse();
  }
});

// Animation
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  portal.rotation.y = elapsed * 0.12;
  mainRing.rotation.z = elapsed * 0.18;
  innerRing.rotation.z = -elapsed * 0.24;
  outerRing.rotation.z = elapsed * 0.12;

  core.rotation.x = elapsed * 0.25;
  core.rotation.y = elapsed * 0.35;

  stars.rotation.y = elapsed * 0.003;
  particleField.rotation.y = elapsed * 0.035;

  clickableObjects.forEach((group, index) => {
    const speed = 0.35 + index * 0.04;

    group.rotation.y = elapsed * speed;
    group.rotation.x = Math.sin(elapsed * 0.6 + index) * 0.15;

    group.position.y =
      objectData[index].y +
      Math.sin(elapsed * 0.8 + index) * 0.16;
  });

  if (entered && !exploring && !activeTween) {
    universe.rotation.y += (pointerX * 0.025 - universe.rotation.y) * 0.025;
    universe.rotation.x += (-pointerY * 0.018 - universe.rotation.x) * 0.025;
  }

  if (activeTween) {
    const tween = activeTween;
    const progress = Math.min(
      (performance.now() - tween.startTime) / tween.duration,
      1
    );

    const eased = 1 - Math.pow(1 - progress, 3);

    camera.position.lerpVectors(
      tween.startPosition,
      tween.endPosition,
      eased
    );

    cameraTarget.lerpVectors(
      tween.startTarget,
      tween.endTarget,
      eased
    );

    camera.lookAt(cameraTarget);

    if (progress >= 1) {
      activeTween = null;
      if (tween.callback) tween.callback();
    }
  } else {
    camera.lookAt(cameraTarget);
  }

  renderer.render(scene, camera);
}

animate();
loadingScreen.classList.add("hidden");

// Responsive sizing
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
