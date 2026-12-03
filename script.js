import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/* =========================================
   TECHNORA 4.0 — RESPONSIVE 3D ENGINE
   ========================================= */

const $ = (id) => document.getElementById(id);

const canvas = $("universe");
const intro = $("intro");
const posterFrame = $("posterFrame");
const enterButton = $("enterButton");
const backButton = $("backButton");
const homeButton = $("homeButton");

const insidePanel = $("insidePanel");
const objectHint = $("objectHint");
const navigation = $("universeNavigation");
const loadingScreen = $("loadingScreen");

const panelTitle = $("panelTitle");
const panelEyebrow = $("panelEyebrow");
const panelDescription = $("panelDescription");
const panelDetails = $("panelDetails");

if (!canvas || !intro || !enterButton) {
  throw new Error("TECHNORA: Required HTML elements are missing.");
}

/* =========================================
   RESPONSIVE SCREEN INFORMATION
   ========================================= */

const screen = {
  width: window.innerWidth,
  height: window.innerHeight,
  aspect: window.innerWidth / window.innerHeight,
  mobile: window.innerWidth <= 650
};

function updateScreenInfo() {
  screen.width = window.innerWidth;
  screen.height = window.innerHeight;
  screen.aspect = screen.width / screen.height;
  screen.mobile = screen.width <= 650;
}

const isMobile = () => screen.mobile;

const isPortrait = () => screen.height > screen.width;

/* =========================================
   SCENE AND CAMERA
   ========================================= */

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x030407);
scene.fog = new THREE.FogExp2(0x030407, 0.009);

const camera = new THREE.PerspectiveCamera(
  55,
  screen.aspect,
  0.1,
  250
);

const cameraTarget = new THREE.Vector3();

function getHomeCameraPosition() {
  const aspect = screen.aspect;

  let distance;

  if (aspect < 0.65) {
    distance = 34;
  } else if (aspect < 0.9) {
    distance = 29;
  } else if (aspect < 1.35) {
    distance = 23;
  } else {
    distance = 18;
  }

  return new THREE.Vector3(
    0,
    aspect < 0.8 ? 0 : 0.5,
    distance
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

  if (loadingScreen) {
    loadingScreen.textContent =
      "3D EXPERIENCE COULD NOT START. PLEASE TRY A WEBGL-ENABLED BROWSER.";
  }

  throw error;
}

renderer.setSize(screen.width, screen.height);

renderer.setPixelRatio(
  Math.min(
    window.devicePixelRatio || 1,
    isMobile() ? 1.5 : 2
  )
);

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

/* =========================================
   LIGHTING
   ========================================= */

scene.add(new THREE.AmbientLight(0xffffff, 0.8));

const mainLight = new THREE.DirectionalLight(0xffffff, 3);
mainLight.position.set(5, 8, 10);
scene.add(mainLight);

const blueLight = new THREE.PointLight(0x477dff, 45, 35);
blueLight.position.set(-8, 3, 3);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(0x9b55ff, 35, 35);
purpleLight.position.set(7, -4, -5);
scene.add(purpleLight);

const cyanLight = new THREE.PointLight(0x56e6ff, 20, 25);
cyanLight.position.set(0, 5, 5);
scene.add(cyanLight);

/* =========================================
   REFLECTION ENVIRONMENT
   ========================================= */

const pmrem = new THREE.PMREMGenerator(renderer);
const environment = new RoomEnvironment();

scene.environment = pmrem.fromScene(environment, 0.04).texture;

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
   UNIVERSE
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
    opacity: 0.8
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
   GLOW TEXTURE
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
   TECHNORA CHROME LOGO
   ========================================= */

const logoGroup = new THREE.Group();
portal.add(logoGroup);

const logoTextureLoader = new THREE.TextureLoader();

let logoWidth = 5.8;
let logoHeight = 3.2;

logoTextureLoader.load(
  "./assets/technora-logo.png",

  (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;

    texture.anisotropy =
      renderer.capabilities.getMaxAnisotropy();

    const imageAspect =
      texture.image.width / texture.image.height;

    const maxWidth = 5.8;
    const maxHeight = 3.2;

    if (imageAspect > maxWidth / maxHeight) {
      logoWidth = maxWidth;
      logoHeight = maxWidth / imageAspect;
    } else {
      logoHeight = maxHeight;
      logoWidth = maxHeight * imageAspect;
    }

    const logoGeometry = new THREE.PlaneGeometry(
      logoWidth,
      logoHeight
    );

    /* DEPTH LAYERS */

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

      const layer = new THREE.Mesh(
        logoGeometry,
        depthMaterial
      );

      layer.position.set(
        0,
        -i * 0.012,
        0.8 - i * 0.035
      );

      logoGroup.add(layer);
    }

    /* ORIGINAL LOGO */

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

    logoMesh.position.z = 0.96;
    logoGroup.add(logoMesh);

    /* LOGO GLOW */

    const logoGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(
        logoWidth * 1.2,
        logoHeight * 1.2
      ),
      new THREE.MeshBasicMaterial({
        map: glowTexture,
        color: 0x4d85ff,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    logoGlow.position.z = 0.68;
    logoGroup.add(logoGlow);
  },

  undefined,

  (error) => {
    console.error("TECHNORA logo could not load:", error);
  }
);

/* =========================================
   LABELS
   ========================================= */

function createLabel(text) {
  const labelCanvas = document.createElement("canvas");

  labelCanvas.width = 512;
  labelCanvas.height = 128;

  const context = labelCanvas.getContext("2d");

  context.font = "bold 43px Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#ffffff";
  context.shadowColor = "#6c8dff";
  context.shadowBlur = 22;

  context.fillText(text, 256, 64);

  const texture = new THREE.CanvasTexture(labelCanvas);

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
   DESTINATION CONTENT
   ========================================= */

const destinations = {
  ABOUT: {
    title: "ABOUT TECHNORA",
    description:
      "Discover the vision, creativity and technology behind TECHNORA 4.0.",
    details: "INNOVATION • CREATIVITY • TECHNOLOGY"
  },

  EVENTS: {
    title: "EVENTS",
    description:
      "Explore the events and experiences of TECHNORA 4.0.",
    details: "EVENT INFORMATION WILL BE UPDATED HERE."
  },

  SCHEDULE: {
    title: "SCHEDULE",
    description:
      "Your guide to the TECHNORA 4.0 programme.",
    details: "PROGRAMME AND TIMINGS WILL BE ANNOUNCED HERE."
  },

  GALLERY: {
    title: "GALLERY",
    description:
      "A space for moments, memories and highlights.",
    details: "EVENT PHOTOS AND VIDEOS WILL APPEAR HERE."
  },

  TEAM: {
    title: "OUR TEAM",
    description:
      "Meet the people working together to create TECHNORA 4.0.",
    details: "TEAM DETAILS WILL BE ADDED HERE."
  },

  REGISTER: {
    title: "GET INVOLVED",
    description:
      "Discover how to participate in TECHNORA 4.0.",
    details: "REGISTRATION INFORMATION WILL BE ADDED HERE."
  }
};

/* =========================================
   3D DESTINATION OBJECTS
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

  const mesh = new THREE.Mesh(
    item.geometry,
    index % 2 === 0 ? chromeMaterial : blueMaterial
  );

  group.add(mesh);

  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.018, 8, 80),
    chromeMaterial
  );

  orbit.rotation.x = Math.PI / 2.5;
  group.add(orbit);

  group.add(createLabel(item.name));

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
   RESPONSIVE OBJECT POSITIONS
   ========================================= */

function getResponsivePositions() {
  const aspect = screen.aspect;

  if (aspect < 0.55) {
    return [
      [-2.0, 6.2, 0],
      [2.0, 6.2, -1],
      [-2.0, 2.4, -1],
      [2.0, 2.4, 0],
      [-1.8, -3.0, -1],
      [1.8, -3.0, 0]
    ];
  }

  if (aspect < 0.8) {
    return [
      [-2.7, 5.7, 0],
      [2.7, 5.7, -1],
      [-2.7, 1.7, -1],
      [2.7, 1.7, 0],
      [-2.0, -4.3, -1],
      [2.0, -4.3, 0]
    ];
  }

  if (aspect < 1.1) {
    return [
      [-4.0, 5.0, 0],
      [4.0, 5.0, -1],
      [-4.0, 0.5, -1],
      [4.0, 0.5, 0],
      [-2.5, -4.8, -1],
      [2.5, -4.8, 0]
    ];
  }

  if (aspect < 1.5) {
    return [
      [-5.0, 3.7, 0],
      [5.0, 3.7, -1],
      [-5.0, -1.1, -1],
      [5.0, -1.1, 0],
      [-2.6, -4.7, -1],
      [2.6, -4.7, 0]
    ];
  }

  return objectData.map((item) => [
    item.x,
    item.y,
    item.z
  ]);
}

/* =========================================
   PARTICLES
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
   CAMERA STATE
   ========================================= */

let activeTween = null;
let entered = false;
let exploring = false;
let selectedObject = null;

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

/* =========================================
   RESPONSIVE CAMERA AND LAYOUT
   ========================================= */

function updateResponsiveLayout() {
  updateScreenInfo();

  camera.aspect = screen.aspect;

  /*
    Adjust field of view on narrow screens
    so more of the scene remains visible.
  */

  camera.fov = screen.aspect < 0.65 ? 62 : 55;

  camera.updateProjectionMatrix();

  const positions = getResponsivePositions();

  clickableObjects.forEach((group, index) => {
    group.position.set(...positions[index]);
  });

  /*
    Scale the universe slightly for narrow
    screens while keeping objects clickable.
  */

  let universeScale = 1;

  if (screen.aspect < 0.55) {
    universeScale = 0.78;
  } else if (screen.aspect < 0.8) {
    universeScale = 0.88;
  } else if (screen.aspect < 1.1) {
    universeScale = 0.94;
  }

  universe.scale.setScalar(universeScale);

  if (!exploring && !activeTween) {
    camera.position.copy(getHomeCameraPosition());
    cameraTarget.set(0, 0, 0);
    camera.lookAt(cameraTarget);
  }

  renderer.setSize(screen.width, screen.height);

  renderer.setPixelRatio(
    Math.min(
      window.devicePixelRatio || 1,
      isMobile() ? 1.5 : 2
    )
  );
}

/* =========================================
   DESTINATION INTERACTION
   ========================================= */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function findDestinationParent(object) {
  let parent = object;

  while (parent && !parent.userData.destination) {
    parent = parent.parent;
  }

  return parent;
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
    new THREE.Vector3(
      0,
      1.2,
      isMobile() ? 6.5 : 4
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

function returnToUniverse() {
  if (!exploring) return;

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
   ENTER EXPERIENCE
   ========================================= */

enterButton.addEventListener("click", () => {
  if (entered) return;

  entered = true;

  intro.classList.add("leaving");
  document.body.classList.add("entered");

  setTimeout(() => {
    if (navigation) navigation.style.opacity = "1";
    if (objectHint) objectHint.style.opacity = "1";
  }, 700);

  setCamera(
    getHomeCameraPosition(),
    new THREE.Vector3(0, 0, 0),
    1600,
    () => {
      if (loadingScreen) {
        loadingScreen.classList.add("hidden");
      }
    }
  );
});

backButton?.addEventListener("click", returnToUniverse);
homeButton?.addEventListener("click", returnToUniverse);

/* =========================================
   POINTER AND TOUCH CONTROLS
   ========================================= */

canvas.addEventListener("pointermove", (event) => {
  pointerX = (event.clientX / screen.width - 0.5) * 2;
  pointerY = (event.clientY / screen.height - 0.5) * 2;

  pointer.x = pointerX;
  pointer.y = -pointerY;

  if (!entered || exploring) return;

  raycaster.setFromCamera(pointer, camera);

  const intersects = raycaster.intersectObjects(
    clickableObjects,
    true
  );

  const found = intersects.some((hit) =>
    Boolean(findDestinationParent(hit.object))
  );

  canvas.style.cursor = found ? "pointer" : "grab";
});

canvas.addEventListener("pointerdown", (event) => {
  if (!entered || exploring) return;

  pointer.x = (event.clientX / screen.width) * 2 - 1;
  pointer.y = -(event.clientY / screen.height) * 2 + 1;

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
   POSTER PARALLAX
   ========================================= */

if (posterFrame) {
  posterFrame.addEventListener("pointermove", (event) => {
    if (isMobile()) return;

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
   KEYBOARD
   ========================================= */

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && exploring) {
    returnToUniverse();
  }
});

/* =========================================
   ANIMATION LOOP
   ========================================= */

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  /* PORTAL */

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

  /* LOGO */

  logoGroup.position.y =
    Math.sin(elapsed * 1.1) * 0.09;

  logoGroup.rotation.y =
    Math.sin(elapsed * 0.55) * 0.035;

  /* GLOW */

  portalGlow.material.opacity =
    0.75 + Math.sin(elapsed * 1.4) * 0.15;

  /* LIGHTS */

  blueLight.intensity =
    38 + Math.sin(elapsed * 1.5) * 8;

  purpleLight.intensity =
    30 + Math.cos(elapsed * 1.2) * 7;

  cyanLight.intensity =
    18 + Math.sin(elapsed * 2) * 5;

  /* PARTICLES */

  stars.rotation.y = elapsed * 0.003;
  particleField.rotation.y = elapsed * 0.035;

  /* DESTINATIONS */

  clickableObjects.forEach((group, index) => {
    const speed = 0.35 + index * 0.04;

    group.rotation.y = elapsed * speed;

    group.rotation.x =
      Math.sin(elapsed * 0.6 + index) * 0.15;

    const positions = getResponsivePositions();
    const baseY = positions[index][1];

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

  /* CAMERA TRANSITION */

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
   START
   ========================================= */

updateResponsiveLayout();
animate();

if (loadingScreen) {
  loadingScreen.classList.add("hidden");
}

/* =========================================
   RESIZE AND ROTATION
   ========================================= */

let resizeTimeout;

function handleResize() {
  clearTimeout(resizeTimeout);

  resizeTimeout = setTimeout(() => {
    updateResponsiveLayout();
  }, 120);
}

window.addEventListener("resize", handleResize);

window.addEventListener(
  "orientationchange",
  handleResize
);
