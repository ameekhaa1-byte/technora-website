/* ==========================================
   TECHNORA 4.0 — INTERACTIVE WORLD ENGINE
========================================== */

// 1. LOADING SCREEN

window.addEventListener("load", () => {
  const loader = document.getElementById("loading-screen");

  if (loader) {
    setTimeout(() => {
      loader.classList.add("hide");
    }, 1200);
  }
});


// 2. MOBILE NAVIGATION

const menuButton = document.getElementById("menu-toggle");
const navigation = document.getElementById("main-navigation");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    navigation.classList.toggle("open");
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
    });
  });
}


// 3. ENTER THE WORLD BUTTON

const enterButton = document.getElementById("enter-world");

if (enterButton) {
  enterButton.addEventListener("click", () => {
    document.getElementById("world").scrollIntoView({
      behavior: "smooth"
    });
  });
}


// 4. TECHNORA EVENT MISSIONS

const events = [
  {
    number: "01",
    name: "VR HORROR ROOM",
    description: "Enter the unknown. Experience fear."
  },
  {
    number: "02",
    name: "24-HOUR HACKATHON",
    description: "Build something extraordinary."
  },
  {
    number: "03",
    name: "GAME CENTER",
    description: "Enter the arena. Play to win."
  },
  {
    number: "04",
    name: "PAPER PRESENTATION",
    description: "Present ideas that inspire change."
  },
  {
    number: "05",
    name: "EXHIBITION",
    description: "Discover innovation and creativity."
  },
  {
    number: "06",
    name: "ESCAPE ROOM",
    description: "Solve clues. Beat the clock."
  },
  {
    number: "07",
    name: "TREASURE HUNT",
    description: "Follow the clues. Find the treasure."
  },
  {
    number: "08",
    name: "REEL MAKING",
    description: "Create. Capture. Tell your story."
  },
  {
    number: "09",
    name: "QUIZ",
    description: "Challenge your knowledge."
  },
  {
    number: "10",
    name: "FIFA TOURNAMENT",
    description: "Show your football skills."
  },
  {
    number: "11",
    name: "E-FOOTBALL",
    description: "Compete for digital glory."
  },
  {
    number: "12",
    name: "PUBG TOURNAMENT",
    description: "Squad up. Enter the battle."
  }
];

const eventContainer = document.getElementById("event-container");

if (eventContainer) {
  eventContainer.innerHTML = events.map(event => `
    <article class="mission-card">
      <span class="number">MISSION // ${event.number}</span>
      <h3>${event.name}</h3>
      <p>${event.description}</p>
    </article>
  `).join("");
}


// 5. SCROLL REVEAL ANIMATIONS

const revealElements = document.querySelectorAll(
  ".mission-card, .world-stats, .about-section, .details-section"
);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
}


// 6. THREE.JS CITY ENVIRONMENT

function createCity() {

  const cityHost = document.getElementById("city-scene");

  if (!cityHost || !window.THREE) {
    console.warn("Three.js unavailable. CSS background remains active.");
    return;
  }

  const THREE = window.THREE;

  const scene = new THREE.Scene();

  scene.fog = new THREE.FogExp2(0x101b29, 0.025);

  const camera = new THREE.PerspectiveCamera(
    50,
    cityHost.clientWidth / cityHost.clientHeight,
    0.1,
    200
  );

  camera.position.set(0, 8, 24);
  camera.lookAt(0, 4, 0);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );

  renderer.setSize(
    cityHost.clientWidth,
    cityHost.clientHeight
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  renderer.domElement.style.position = "absolute";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.pointerEvents = "none";

  cityHost.appendChild(renderer.domElement);


  // LIGHTING

  const ambientLight = new THREE.AmbientLight(
    0x9bb4cf,
    1.5
  );

  scene.add(ambientLight);

  const moonLight = new THREE.DirectionalLight(
    0xb4d3e8,
    2
  );

  moonLight.position.set(-10, 20, 10);
  scene.add(moonLight);

  const neonLight = new THREE.PointLight(
    0xa6ff4d,
    25,
    55
  );

  neonLight.position.set(0, 7, 8);
  scene.add(neonLight);


  // BUILDING MATERIALS

  const buildingMaterials = [
    new THREE.MeshStandardMaterial({
      color: 0x17283a,
      metalness: 0.4,
      roughness: 0.7
    }),

    new THREE.MeshStandardMaterial({
      color: 0x26384b,
      metalness: 0.3,
      roughness: 0.8
    }),

    new THREE.MeshStandardMaterial({
      color: 0x101d2b,
      metalness: 0.5,
      roughness: 0.65
    })
  ];


  // CITY BUILDINGS

  const city = new THREE.Group();

  scene.add(city);

  const buildingCount = window.innerWidth < 600 ? 32 : 65;

  for (let i = 0; i < buildingCount; i++) {

    const width = 1.2 + Math.random() * 1.5;
    const height = 3 + Math.random() * 10;
    const depth = 1.2 + Math.random() * 1.5;

    const geometry = new THREE.BoxGeometry(
      width,
      height,
      depth
    );

    const material = buildingMaterials[
      Math.floor(Math.random() * buildingMaterials.length)
    ];

    const building = new THREE.Mesh(
      geometry,
      material
    );

    const side = i % 2 === 0 ? -1 : 1;

    building.position.set(
      side * (5 + Math.random() * 9),
      height / 2 - 1,
      -Math.random() * 16
    );

    city.add(building);


    // BUILDING ROOFTOP LIGHTS

    const rooftop = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.5, 0.08, depth * 0.5),
      new THREE.MeshBasicMaterial({
        color: 0xa6ff4d
      })
    );

    rooftop.position.set(
      building.position.x,
      height - 0.9,
      building.position.z
    );

    city.add(rooftop);


    // RANDOM LIT WINDOWS

    for (let w = 0; w < 3; w++) {

      const windowLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.18, 0.035),

        new THREE.MeshBasicMaterial({
          color: Math.random() > 0.5
            ? 0xa6ff4d
            : 0x8bb6e8
        })
      );

      windowLight.position.set(
        building.position.x,
        Math.random() * height,
        building.position.z + depth / 2 + 0.025
      );

      city.add(windowLight);
    }

  }


  // ROAD

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(45, 35),

    new THREE.MeshStandardMaterial({
      color: 0x080c13,
      roughness: 0.9
    })
  );

  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -1, 4);

  scene.add(road);


  // ROAD DIVIDERS

  const roadLineMaterial = new THREE.MeshBasicMaterial({
    color: 0xa6ff4d
  });

  for (let i = -4; i <= 4; i++) {

    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.025, 1.3),
      roadLineMaterial
    );

    line.position.set(
      i * 2,
      -0.96,
      4
    );

    scene.add(line);
  }


  // 7. SIMPLE 3D SPORTS CAR

  const car = new THREE.Group();

  scene.add(car);


  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x283f48,
    metalness: 0.8,
    roughness: 0.25
  });

  const carBody = new THREE.Mesh(
    new THREE.BoxGeometry(4, 0.65, 1.7),
    bodyMaterial
  );

  carBody.position.y = 0.45;
  car.add(carBody);


  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.65, 1.35),

    new THREE.MeshStandardMaterial({
      color: 0x10232d,
      metalness: 0.7,
      roughness: 0.2
    })
  );

  cabin.position.set(0.2, 1.05, 0);
  car.add(cabin);


  // WHEELS

  const wheels = [];

  for (const x of [-1.3, 1.3]) {
    for (const z of [-0.9, 0.9]) {

      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(
          0.48,
          0.48,
          0.25,
          20
        ),

        new THREE.MeshStandardMaterial({
          color: 0x050609,
          roughness: 0.9
        })
      );

      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.1, z);

      car.add(wheel);
      wheels.push(wheel);
    }
  }


  // HEADLIGHTS

  const headlightMaterial = new THREE.MeshBasicMaterial({
    color: 0xe5ffc5
  });

  for (const z of [-0.58, 0.58]) {

    const light = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.2, 0.35),
      headlightMaterial
    );

    light.position.set(2.04, 0.55, z);
    car.add(light);
  }

  const carLight = new THREE.PointLight(
    0xcfff9d,
    12,
    12
  );

  carLight.position.set(3, 0.5, 0);
  car.add(carLight);

  car.position.set(-1, -0.35, 5);


  // CAMERA MOVEMENT

  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener("pointermove", event => {

    mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (event.clientY / window.innerHeight - 0.5) * 2;

  }, { passive: true });


  // ANIMATION

  const clock = new THREE.Clock();

  function animate() {

    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    camera.position.x += (
      mouseX * 1.5 - camera.position.x
    ) * 0.015;

    camera.position.y += (
      8 + mouseY - camera.position.y
    ) * 0.015;

    camera.lookAt(0, 4, 0);

    car.position.x = -1 + Math.sin(elapsed * 0.35) * 3;

    car.position.y = -0.35 + Math.sin(elapsed * 1.5) * 0.025;

    wheels.forEach(wheel => {
      wheel.rotation.z = elapsed * 1.5;
    });

    renderer.render(scene, camera);

  }

  animate();


  // RESPONSIVE RESIZE

  window.addEventListener("resize", () => {

    const width = cityHost.clientWidth;
    const height = cityHost.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

  });

}


// START THE 3D WORLD

createCity();

console.log("TECHNORA 4.0 — World engine initialized.");
