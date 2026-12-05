/* ==========================================
   TECHNORA 4.0
   CINEMATIC OPEN-WORLD EXPERIENCE
========================================== */

(() => {
  "use strict";

  const THREE = window.THREE;

  if (!THREE) {
    console.error("Three.js was not loaded.");
    return;
  }

  // ------------------------------------------
  // 1. WEBSITE INTERACTIONS
  // ------------------------------------------

  window.addEventListener("load", () => {
    const loader = document.getElementById("loading-screen");

    if (loader) {
      setTimeout(() => loader.classList.add("hide"), 1500);
    }
  });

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

  const enterButton = document.getElementById("enter-world");

  if (enterButton) {
    enterButton.addEventListener("click", () => {
      document.getElementById("world")?.scrollIntoView({
        behavior: "smooth"
      });
    });
  }

  // ------------------------------------------
  // 2. EVENT MISSIONS
  // ------------------------------------------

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

  const eventContainer = document.getElementById("event-container");

  if (eventContainer) {
    eventContainer.innerHTML = events.map(event => `
      <article class="mission-card">
        <span class="number">MISSION // ${event[0]}</span>
        <h3>${event[1]}</h3>
        <p>${event[2]}</p>
      </article>
    `).join("");
  }

  // ------------------------------------------
  // 3. CITY SCENE SETUP
  // ------------------------------------------

  const host = document.getElementById("city-scene");

  if (!host) {
    console.error("The #city-scene element is missing.");
    return;
  }

  host.innerHTML = "";

  host.style.position = "relative";
  host.style.width = "100%";
  host.style.minHeight = "520px";
  host.style.overflow = "hidden";
  host.style.background = "#050910";

  const scene = new THREE.Scene();

  scene.background = new THREE.Color(0x050910);
  scene.fog = new THREE.FogExp2(0x101b2a, 0.012);

  const camera = new THREE.PerspectiveCamera(
    55,
    host.clientWidth / host.clientHeight,
    0.1,
    250
  );

  camera.position.set(0, 7, 19);
  camera.lookAt(0, 3, -8);

  const renderer = new THREE.WebGLRenderer({
    antialias: window.innerWidth > 600,
    alpha: false,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  renderer.setSize(host.clientWidth, host.clientHeight);

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  host.appendChild(renderer.domElement);

  // ------------------------------------------
  // 4. CINEMATIC LIGHTING
  // ------------------------------------------

  scene.add(new THREE.HemisphereLight(
    0x9bb8dc,
    0x10121c,
    2
  ));

  const moon = new THREE.DirectionalLight(0xb6d7ff, 2.5);

  moon.position.set(-15, 25, 12);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);

  scene.add(moon);

  const greenGlow = new THREE.PointLight(
    0xa6ff4d,
    45,
    55
  );

  greenGlow.position.set(-7, 8, 2);
  scene.add(greenGlow);

  const blueGlow = new THREE.PointLight(
    0x268dff,
    40,
    60
  );

  blueGlow.position.set(8, 8, -10);
  scene.add(blueGlow);

  // ------------------------------------------
  // 5. MATERIALS
  // ------------------------------------------

  const concrete = new THREE.MeshStandardMaterial({
    color: 0x202b39,
    roughness: 0.85
  });

  const darkGlass = new THREE.MeshPhysicalMaterial({
    color: 0x101d2b,
    metalness: 0.65,
    roughness: 0.18,
    clearcoat: 1
  });

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x10151c,
    metalness: 0.25,
    roughness: 0.28
  });

  const neonGreen = new THREE.MeshBasicMaterial({
    color: 0xa6ff4d
  });

  const neonBlue = new THREE.MeshBasicMaterial({
    color: 0x318fff
  });

  // ------------------------------------------
  // 6. CITY GROUND AND ROADS
  // ------------------------------------------

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 180),
    new THREE.MeshStandardMaterial({
      color: 0x111820,
      roughness: 0.8
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.08, -35);
  ground.receiveShadow = true;

  scene.add(ground);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 160),
    roadMaterial
  );

  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, -35);
  road.receiveShadow = true;

  scene.add(road);

  // Road markings

  for (let z = 15; z > -100; z -= 8) {
    const marking = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.025, 3),
      new THREE.MeshBasicMaterial({
        color: 0xc8d3df
      })
    );

    marking.position.set(0, 0.025, z);
    scene.add(marking);
  }

  // ------------------------------------------
  // 7. CITY BUILDINGS
  // ------------------------------------------

  function createBuilding(x, z, width, height, depth, side) {

    const building = new THREE.Group();

    const structure = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      concrete
    );

    structure.position.y = height / 2;
    structure.castShadow = true;
    structure.receiveShadow = true;

    building.add(structure);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(
        width * 0.82,
        height * 0.94,
        depth * 0.82
      ),
      darkGlass
    );

    glass.position.y = height / 2;
    building.add(glass);

    // Illuminated windows

    const rows = Math.floor(height / 1.5);
    const columns = Math.max(2, Math.floor(width / 0.8));

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {

        if (Math.random() > 0.72) continue;

        const windowMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.32, 0.035),
          new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5
              ? 0x9fc9ed
              : 0xa6ff4d
          })
        );

        windowMesh.position.set(
          -width / 2 + 0.5 + col * 0.75,
          1 + row * 1.5,
          depth / 2 + 0.025
        );

        building.add(windowMesh);
      }
    }

    // Rooftop neon detail

    const rooftop = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.6, 0.12, 0.15),
      side < 0 ? neonGreen : neonBlue
    );

    rooftop.position.set(0, height + 0.08, depth / 2);
    building.add(rooftop);

    building.position.set(x, 0, z);

    scene.add(building);
  }

  for (let i = 0; i < 26; i++) {

    const z = 12 - i * 4.8;

    const heightLeft = 9 + Math.random() * 18;
    const heightRight = 10 + Math.random() * 20;

    createBuilding(
      -10 - Math.random() * 4,
      z,
      4 + Math.random() * 2,
      heightLeft,
      4,
      -1
    );

    createBuilding(
      10 + Math.random() * 4,
      z - 2,
      4 + Math.random() * 2,
      heightRight,
      4,
      1
    );
  }

  // ------------------------------------------
  // 8. NEON CITY SIGNS
  // ------------------------------------------

  function createNeonSign(x, y, z, color, width) {

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.12, 0.12),
      color
    );

    sign.position.set(x, y, z);
    scene.add(sign);

    const light = new THREE.PointLight(
      color.color,
      12,
      15
    );

    light.position.set(x, y, z + 1);
    scene.add(light);
  }

  createNeonSign(-8, 9, -9, neonGreen, 3);
  createNeonSign(8, 12, -22, neonBlue, 4);
  createNeonSign(-9, 14, -42, neonBlue, 3);

  // ------------------------------------------
  // 9. DETAILED SPORTS CAR
  // ------------------------------------------

  const car = new THREE.Group();

  scene.add(car);

  const carPaint = new THREE.MeshPhysicalMaterial({
    color: 0x253c45,
    metalness: 0.85,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.08
  });

  const black = new THREE.MeshStandardMaterial({
    color: 0x080b10,
    metalness: 0.5,
    roughness: 0.25
  });

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x102536,
    metalness: 0.5,
    roughness: 0.12,
    transmission: 0.15,
    transparent: true,
    opacity: 0.9
  });

  // Main body

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.65, 4.5),
    carPaint
  );

  body.position.y = 0.65;
  body.castShadow = true;
  car.add(body);

  // Front hood

  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(2.18, 0.16, 1.3),
    carPaint
  );

  hood.position.set(0, 1.02, -1.45);
  car.add(hood);

  // Roof and cabin

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.7, 2),
    glassMaterial
  );

  roof.position.set(0, 1.35, 0.1);
  car.add(roof);

  // Roof top

  const roofTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.09, 1.9),
    carPaint
  );

  roofTop.position.set(0, 1.72, 0.1);
  car.add(roofTop);

  // Front bumper

  const bumper = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 0.25, 0.25),
    black
  );

  bumper.position.set(0, 0.4, -2.25);
  car.add(bumper);

  // Rear spoiler

  const spoiler = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.12, 0.35),
    black
  );

  spoiler.position.set(0, 1.35, 2.1);
  car.add(spoiler);

  // Wheels and rims

  const wheels = [];

  for (const x of [-1.15, 1.15]) {
    for (const z of [-1.45, 1.45]) {

      const wheel = new THREE.Group();

      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.47, 0.47, 0.28, 32),
        black
      );

      tire.rotation.z = Math.PI / 2;
      wheel.add(tire);

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.25, 0.3, 24),
        new THREE.MeshStandardMaterial({
          color: 0x9ca9b6,
          metalness: 0.9,
          roughness: 0.2
        })
      );

      rim.rotation.z = Math.PI / 2;
      wheel.add(rim);

      wheel.position.set(x, 0.47, z);
      car.add(wheel);
      wheels.push(wheel);
    }
  }

  // Headlights and taillights

  for (const x of [-0.78, 0.78]) {

    const headlight = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.15, 0.06),
      new THREE.MeshBasicMaterial({
        color: 0xeaffd5
      })
    );

    headlight.position.set(x, 0.88, -2.28);
    car.add(headlight);

    const tailLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.12, 0.06),
      new THREE.MeshBasicMaterial({
        color: 0xff182c
      })
    );

    tailLight.position.set(x, 0.85, 2.28);
    car.add(tailLight);
  }

  // Headlight beams

  const leftHeadlight = new THREE.SpotLight(
    0xdfffcc,
    65,
    45,
    Math.PI / 5,
    0.6,
    1.5
  );

  leftHeadlight.position.set(-0.7, 0.9, -2);
  leftHeadlight.target.position.set(-1, 0, -22);

  car.add(leftHeadlight);
  car.add(leftHeadlight.target);

  const rightHeadlight = leftHeadlight.clone();

  rightHeadlight.position.x = 0.7;
  rightHeadlight.target.position.x = 1;

  car.add(rightHeadlight);
  car.add(rightHeadlight.target);

  car.position.set(0, 0, 7);

  // ------------------------------------------
  // 10. WET ROAD REFLECTION LIGHTS
  // ------------------------------------------

  for (let i = 0; i < 18; i++) {

    const reflection = new THREE.Mesh(
      new THREE.PlaneGeometry(
        0.4 + Math.random() * 1.8,
        1 + Math.random() * 4
      ),

      new THREE.MeshBasicMaterial({
        color: Math.random() > 0.5
          ? 0x547c9a
          : 0x7caa42,
        transparent: true,
        opacity: 0.15
      })
    );

    reflection.rotation.x = -Math.PI / 2;

    reflection.position.set(
      (Math.random() - 0.5) * 9,
      0.018,
      Math.random() * -65 + 5
    );

    scene.add(reflection);
  }

  // ------------------------------------------
  // 11. NIGHT SKY PARTICLES
  // ------------------------------------------

  const starGeometry = new THREE.BufferGeometry();
  const starPositions = [];

  for (let i = 0; i < 500; i++) {
    starPositions.push(
      (Math.random() - 0.5) * 100,
      10 + Math.random() * 35,
      -Math.random() * 100
    );
  }

  starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
  );

  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: 0xaac8e8,
      size: 0.12
    })
  );

  scene.add(stars);

  // ------------------------------------------
  // 12. CINEMATIC CAMERA
  // ------------------------------------------

  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener("pointermove", event => {

    pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 2;

  }, { passive: true });

  const clock = new THREE.Clock();

  function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    camera.position.x += (
      pointerX * 1.2 - camera.position.x
    ) * 0.018;

    camera.position.y += (
      7 + pointerY * 0.45 - camera.position.y
    ) * 0.018;

    camera.lookAt(0, 3, -8);

    // Gentle car movement

    car.position.x = Math.sin(time * 0.3) * 0.35;
    car.position.y = Math.sin(time * 1.8) * 0.025;

    car.rotation.y = Math.sin(time * 0.35) * 0.025;

    wheels.forEach(wheel => {
      wheel.rotation.x = time * 0.5;
    });

    greenGlow.intensity = 40 + Math.sin(time * 2) * 5;

    renderer.render(scene, camera);
  }

  animate();

  // ------------------------------------------
  // 13. MOBILE RESIZE
  // ------------------------------------------

  window.addEventListener("resize", () => {

    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5)
    );
  });

  console.log("TECHNORA cinematic world loaded.");
})();
