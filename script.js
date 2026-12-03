import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/* =========================================
   TECHNORA 4.0 — 3D EXPERIENCE ENGINE
   ========================================= */

/* ELEMENTS */

const canvas = document.getElementById("universe");
const intro = document.getElementById("intro");
const posterFrame = document.getElementById("posterFrame");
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

if (!canvas || !intro || !enterButton) {
  throw new Error("TECHNORA: Required HTML elements are missing.");
}

/* =========================================
   SCENE AND CAMERA
   ========================================= */

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x030407);
scene.fog = new THREE.FogExp2(0x030407, 0.009);

const isMobile = () => window.innerWidth <= 650;

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  250
);

const cameraTarget = new THREE.Vector3(0, 0, 0);

function getHomeCameraPosition() {
  return new THREE.Vector3(
    0,
    isMobile() ? 0.5 : 1,
    isMobile() ? 25 : 18
  );
}

camera.position.copy(getHomeCameraPosition());
camera.lookAt(cameraTarget);

/* =========================================
   WEBGL RENDERER
   ========================================= */

let renderer;

try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });
} catch (error) {
  console.error("TECHNORA WebGL error:", error);

  loadingScreen.innerHTML = `
    <p>3D EXPERIENCE COULD NOT START.</p>
    <p>PLEASE TRY A WEBGL-ENABLED BROWSER.</p>
  `;

  throw error;
}

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

/* =========================================
   LIGHTING
   ========================================= */

scene.add(
  new THREE.AmbientLight(0xffffff, 0.8)
);

const mainLight = new THREE.DirectionalLight(
  0xffffff,
  3
);

mainLight.position.set(5, 8, 10);
scene.add(mainLight);

const blueLight = new THREE.PointLight(
  0x477dff,
  45,
  35
);

blueLight.position.set(-8, 3, 3);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(
  0x9b55ff,
  35,
  35
);

purpleLight.position.set(7, -4, -5);
scene.add(purpleLight);

const cyanLight = new THREE.PointLight(
  0x56e6ff,
  20,
  25
);

cyanLight.position.set(0, 5, 5);
scene.add(cyanLight);

/* REFLECTION ENVIRONMENT */

const pmrem = new THREE.PMREMGenerator(renderer);
const environment = new RoomEnvironment();

scene.environment = pmrem.fromScene(
  environment,
  0.04
).texture;

environment.dispose();
pmrem.dispose();

/* =========================================
   MATERIALS
   ========================================= */

const chromeMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xe6edf7,
  metalness: 1,
  roughness: 0.12,
  clearcoat: 1,
  clearcoatRoughness: 0.08
});

const darkMaterial = new THREE.MeshStandardMaterial({
  color: 0x111827,
  metalness: 0.85,
  roughness: 0.25
});

const blueMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x376dff,
  metalness: 0.8,
  roughness: 0.2,
  emissive: 0x071b55,
  clearcoat: 1
});

const energyMaterial = new THREE.MeshBasicMaterial({
  color: 0x6caaff,
  transparent: true,
  opacity: 0.55,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

/* =========================================
   MAIN UNIVERSE
   ========================================= */

const universe = new THREE.Group();
scene.add(universe);

/* =========================================
   STAR FIELD
   ========================================= */

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 2200; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 120,
    (Math.random() - 0.5) * 85,
    (Math.random() - 0.5) * 100
  );
}

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xc4d8ff,
    size: 0.055,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true
  })
);

scene.add(stars);

/* =========================================
   CENTRAL PORTAL
   ========================================= */

const portal = new THREE.Group();
universe.add(portal);

const mainRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.3, 0.055, 20, 160),
  chromeMaterial
);

const innerRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.85, 0.025, 16, 140),
  blueMaterial
);

const outerRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.65, 0.018, 16, 160),
  chromeMaterial
);

mainRing.rotation.x = 0.35;
innerRing.rotation.x = 0.35;
outerRing.rotation.x = 0.35;

portal.add(mainRing, innerRing, outerRing);

/* ENERGY RING */

const energyRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.95, 0.012, 8, 180),
  energyMaterial
);

energyRing.rotation.x = 0.35;
portal.add(energyRing);

/* PORTAL CORE */

const core = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.75, 2),
  new THREE.MeshPhysicalMaterial({
    color: 0x8eaaff,
    metalness: 0.9,
    roughness: 0.12,
    emissive: 0x132c72,
    emissiveIntensity: 1.2
  })
);

portal.add(core);

/* INNER CORE WIREFRAME */

const coreWire = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.95, 1),
  new THREE.MeshBasicMaterial({
    color: 0x75aaff,
    wireframe: true,
    transparent: true,
    opacity: 0.35
  })
);

portal.add(coreWire);

/* =========================================
   PORTAL GLOW
   ========================================= */

function createGlowTexture() {
  const glowCanvas = document.createElement("canvas");

  glowCanvas.width = 256;
  glowCanvas.height = 256;

  const ctx = glowCanvas.getContext("2d");

  const gradient = ctx.createRadialGradient(
    128, 128, 5,
    128, 128, 128
  );

  gradient.addColorStop(0, "rgba(75,130,255,0.45)");
  gradient.addColorStop(0.35, "rgba(65,100,255,0.18)");
  gradient.addColorStop(1, "rgba(30,50,150,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(glowCanvas);
}

const glowTexture = createGlowTexture();

const portalGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(7, 7),
  new THREE.MeshBasicMaterial({
    map: glowTexture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  })
);

portalGlow.position.z = -0.5;
portal.add(portalGlow);

/* =========================================
   CHROME TECHNORA LOGO
   ========================================= */

const logoGroup = new THREE.Group();
portal.add(logoGroup);

const logoTextureLoader = new THREE.TextureLoader();

logoTextureLoader.load(
  "./assets/technora-chrome-logo.png",

  (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const logoGeometry = new THREE.PlaneGeometry(
      5.8,
      3.2
    );

    /*
      Layered transparent planes create
      a visual depth / extrusion effect.
    */

    for (let i = 4; i >= 1; i--) {
      const depthMaterial = new THREE.MeshBasicMaterial({
        map: texture,
        color: i % 2 === 0 ? 0x3568c9 : 0x162c65,
        transparent: true,
        opacity: 0.22,
        alphaTest: 0.02,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false
      });

      const depthLayer = new THREE.Mesh(
        logoGeometry,
        depthMaterial
      );

      depthLayer.position.set(
        0,
        -i * 0.012,
        0.8 - i * 0.035
      );

      logoGroup.add(depthLayer);
    }

    /* MAIN ORIGINAL LOGO */

    const logoMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.02,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false
    });

    const logoMesh = new THREE.Mesh(
      logoGeometry,
      logoMaterial
    );

    logoMesh.position.set(0, 0, 0.96);
    logoMesh.userData.isLogo = true;

    logoGroup.add(logoMesh);

    /* SOFT BLUE LIGHT BEHIND LOGO */

    const logoGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 3.8),
      new THREE.MeshBasicMaterial({
        map: glowTexture,
        color: 0x4d85ff,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    logoGlow.position.set(0, 0, 0.68);
    logoGroup.add(logoGlow);
  },

  undefined,

  (error) => {
    console.error(
      "TECHNORA chrome logo could not load:",
      error
    );
  }
);

/* =========================================
   3D OBJECT LABELS
   ========================================= */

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
  context.shadowBlur = 22;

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

/* =========================================
   DESTINATION INFORMATION
   ========================================= */

const destinations = {
  ABOUT: {
    title: "ABOUT TECHNORA",
    description:
      "Discover the vision, creativity and technology behind TECHNORA 4.0.",
    details:
      "INNOVATION • CREATIVITY • TECHNOLOGY"
  },

  EVENTS: {
    title: "EVENTS",
    description:
      "Explore the events and experiences of TECHNORA 4.0.",
    details:
      "EVENT INFORMATION WILL BE UPDATED HERE."
  },

  SCHEDULE: {
    title: "SCHEDULE",
    description:
      "Your guide to the TECHNORA 4.0 programme.",
    details:
      "PROGRAMME AND TIMINGS WILL BE ANNOUNCED HERE."
  },

  GALLERY: {
    title: "GALLERY",
    description:
      "A space for moments, memories and highlights.",
    details:
      "EVENT PHOTOS AND VIDEOS WILL APPEAR HERE."
  },

  TEAM: {
    title: "OUR TEAM",
    description:
      "Meet the people working together to create TECHNORA 4.0.",
    details:
      "TEAM DETAILS WILL BE ADDED HERE."
  },

  REGISTER: {
    title: "GET INVOLVED",
    description:
      "Discover how to participate in TECHNORA 4.0.",
    details:
      "REGISTRATION INFORMATION WILL BE ADDED HERE."
  }
};

/* =========================================
   INTERACTIVE 3D DESTINATIONS
   ========================================= */

const objectData = [
  {
    name: "ABOUT",
    geometry: new THREE.IcosahedronGeometry(0.72, 1),
    x: -5.5,
    y: 2.4,
    z: 0
  },
  {
    name: "EVENTS",
    geometry: new THREE.TorusKnotGeometry(0.55, 0.17, 90, 12),
    x: 5.5,
    y: 2.4,
    z: -1
  },
  {
    name: "SCHEDULE",
    geometry: new THREE.OctahedronGeometry(0.85),
    x: -6.3,
    y: -1.8,
    z: -1
  },
  {
    name: "GALLERY",
    geometry: new THREE.DodecahedronGeometry(0.8),
    x: 6.3,
    y: -1.8,
    z: 0
  },
  {
    name: "TEAM",
    geometry: new THREE.TorusGeometry(0.7, 0.22, 18, 60),
    x: -2.8,
    y: -4,
    z: -1
  },
  {
    name: "REGISTER",
    geometry: new THREE.SphereGeometry(0.75, 32, 32),
    x: 2.8,
    y: -4,
    z: 0
  }
];

const clickableObjects = [];

objectData.forEach((item, index) => {
  const group = new THREE.Group();

  group.userData.destination = item.name;

  group.position.set(item.x, item.y, item.z);

  const mesh = new THREE.Mesh(
    item.geometry,
    index % 2 === 0 ? chromeMaterial : blueMaterial
  );

  mesh.userData.destination = item.name;

  group.add(mesh);

  /* ORBIT RING */

  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.018, 8, 80),
    chromeMaterial
  );

  orbit.rotation.x = Math.PI / 2.5;
  group.add(orbit);

  /* LABEL */

  group.add(createLabel(item.name));

  /* ENERGY GLOW */

  const objectGlow = new THREE.PointLight(
    index % 2 === 0 ? 0x6b9cff : 0x8b60ff,
    3,
    5
  );

  objectGlow.position.z = 0.4;
  group.add(objectGlow);

  universe.add(group);
  clickableObjects.push(group);
});

/* =========================================
   FLOATING PARTICLES
   ========================================= */

const particleGeometry = new THREE.BufferGeometry();
const particlePositions = [];

for (let i = 0; i < 600; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 3 + Math.random() * 6;

  particlePositions.push(
    Math.cos(angle) * radius,
    (Math.random() - 0.5) * 10,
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

/* =========================================
   CAMERA RESPONSIVENESS
   ========================================= */

function updateResponsiveLayout() {
  const mobile = isMobile();

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.position.copy(getHomeCameraPosition());

  camera.updateProjectionMatrix();

  if (mobile) {
    const mobilePositions = [
      [-3.3, 5.2, 0],
      [3.3, 5.2, -1],
      [-3.3, 1.2, -1],
      [3.3, 1.2, 0],
      [-2.0, -4.7, -1],
      [2.0, -4.7, 0]
    ];

    clickableObjects.forEach((group, index) => {
      group.position.set(...mobilePositions[index]);
    });
  } else {
    clickableObjects.forEach((group, index) => {
      const item = objectData[index];

      group.position.set(
        item.x,
        item.y,
        item.z
      );
    });
  }

  if (!exploring && !activeTween) {
    cameraTarget.set(0, 0, 0);
    camera.lookAt(cameraTarget);
  }

  renderer.setSize(window.innerWidth, window.innerHeight);

  renderer.setPixelRatio(
    Math.min(
      window.devicePixelRatio || 1,
      mobile ? 1.5 : 2
    )
  );
}

/* =========================================
   CAMERA MOVEMENT SYSTEM
   ========================================= */

let activeTween = null;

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

/* =========================================
   INTERACTION STATE
   ========================================= */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let selectedObject = null;
let entered = false;
let exploring = false;

let pointerX = 0;
let pointerY = 0;

function findDestinationParent(object) {
  let parent = object;

  while (parent && !parent.userData.destination) {
    parent = parent.parent;
  }

  return parent;
}

/* =========================================
   OPEN DESTINATION
   ========================================= */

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
    new THREE.Vector3(
      0,
      1.2,
      isMobile() ? 5.5 : 4
    )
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

/* =========================================
   RETURN TO UNIVERSE
   ========================================= */

function returnToUniverse() {
  exploring = false;
  selectedObject = null;

  insidePanel.classList.remove("open");
  insidePanel.setAttribute("aria-hidden", "true");

  objectHint.style.display = "block";

  setCamera(
    getHomeCameraPosition(),
    new THREE.Vector3(0, 0, 0),
    1100
  );
}

/* =========================================
   ENTER THE UNIVERSE
   ========================================= */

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
    getHomeCameraPosition(),
    new THREE.Vector3(0, 0, 0),
    1600,
    () => {
      loadingScreen.classList.add("hidden");
    }
  );
});

backButton.addEventListener(
  "click",
  returnToUniverse
);

homeButton.addEventListener(
  "click",
  returnToUniverse
);

/* =========================================
   MOUSE AND TOUCH INTERACTION
   ========================================= */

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

  const found = intersects.some((hit) => {
    return Boolean(findDestinationParent(hit.object));
  });

  canvas.style.cursor = found ? "pointer" : "grab";
});

canvas.addEventListener("pointerdown", (event) => {
  if (!entered || exploring) return;

  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const intersects = raycaster.intersectObjects(
    clickableObjects,
    true
  );

  for (const hit of intersects) {
    const group = findDestinationParent(hit.object);

    if (group) {
      openDestination(group);
      break;
    }
  }
});

/* =========================================
   INTRO POSTER PARALLAX
   ========================================= */

if (posterFrame) {
  posterFrame.addEventListener("pointermove", (event) => {
    if (window.innerWidth <= 650) return;

    const rect = posterFrame.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    posterFrame.style.transform = `
      perspective(1400px)
      rotateY(${x * 1.8}deg)
      rotateX(${-y * 1.8}deg)
    `;
  });

  posterFrame.addEventListener("pointerleave", () => {
    posterFrame.style.transform = "";
  });
}

/* =========================================
   KEYBOARD CONTROLS
   ========================================= */

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && exploring) {
    returnToUniverse();
  }
});

/* =========================================
   MAIN ANIMATION LOOP
   ========================================= */

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  /* PORTAL MOVEMENT */

  portal.rotation.y = elapsed * 0.12;

  mainRing.rotation.z = elapsed * 0.18;
  innerRing.rotation.z = -elapsed * 0.24;
  outerRing.rotation.z = elapsed * 0.12;

  energyRing.rotation.z = -elapsed * 0.15;

  /* CORE */

  core.rotation.x = elapsed * 0.25;
  core.rotation.y = elapsed * 0.35;

  coreWire.rotation.x = -elapsed * 0.2;
  coreWire.rotation.y = elapsed * 0.3;

  core.scale.setScalar(
    1 + Math.sin(elapsed * 1.5) * 0.045
  );

  /* LOGO FLOAT */

  logoGroup.position.y =
    Math.sin(elapsed * 1.1) * 0.09;

  logoGroup.rotation.y =
    Math.sin(elapsed * 0.55) * 0.035;

  /* GLOW */

  portalGlow.material.opacity =
    0.75 + Math.sin(elapsed * 1.4) * 0.15;

  /* LIGHT PULSES */

  blueLight.intensity =
    38 + Math.sin(elapsed * 1.5) * 8;

  purpleLight.intensity =
    30 + Math.cos(elapsed * 1.2) * 7;

  cyanLight.intensity =
    18 + Math.sin(elapsed * 2) * 5;

  /* STARS AND PARTICLES */

  stars.rotation.y = elapsed * 0.003;
  particleField.rotation.y = elapsed * 0.035;

  /* FLOATING DESTINATIONS */

  clickableObjects.forEach((group, index) => {
    const speed = 0.35 + index * 0.04;

    group.rotation.y = elapsed * speed;

    group.rotation.x =
      Math.sin(elapsed * 0.6 + index) * 0.15;

    const baseY = isMobile()
      ? [-5.2, -5.2, 1.2, 1.2, -4.7, -4.7][index]
      : objectData[index].y;

    group.position.y =
      baseY + Math.sin(elapsed * 0.8 + index) * 0.16;
  });

  /* UNIVERSE PARALLAX */

  if (entered && !exploring && !activeTween) {
    universe.rotation.y +=
      (pointerX * 0.025 - universe.rotation.y) * 0.025;

    universe.rotation.x +=
      (-pointerY * 0.018 - universe.rotation.x) * 0.025;
  }

  /* CAMERA TWEEN */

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

      if (tween.callback) {
        tween.callback();
      }
    }
  } else {
    camera.lookAt(cameraTarget);
  }

  renderer.render(scene, camera);
}

/* =========================================
   START EXPERIENCE
   ========================================= */

updateResponsiveLayout();

animate();

loadingScreen.classList.add("hidden");

/* =========================================
   RESIZE HANDLING
   ========================================= */

window.addEventListener("resize", () => {
  updateResponsiveLayout();
});

window.addEventListener("orientationchange", () => {
  setTimeout(updateResponsiveLayout, 200);
});
