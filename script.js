import * as THREE from "three";

const host = document.querySelector("#world-canvas");
const loading = document.querySelector("#loading");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let scene, camera, renderer, car, city, roadMarks, particles;
let raf = 0, startTime = 0, introSkipped = false, entered = false;
let audioCtx = null, masterGain = null, engineOsc = null, engineGain = null, soundEnabled = false;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = t => t * t * (3 - 2 * t);

function mat(color, metalness = .4, roughness = .35, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity });
}

function createCar() {
  const root = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x101d2a, metalness: .92, roughness: .19, clearcoat: 1, clearcoatRoughness: .12 });
  const darkGlass = new THREE.MeshPhysicalMaterial({ color: 0x06111b, metalness: .7, roughness: .12, transparent: true, opacity: .9, clearcoat: 1 });
  const rubber = mat(0x05070a, .05, .92);
  const chrome = mat(0x8da7b8, .92, .2);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xb8f5ff });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff234e });
  const add = (geometry, material, x, y, z, parent = root) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  // Low, wide sculpted body assembled from overlapping forms.
  add(new THREE.BoxGeometry(4.25, .48, 1.92), paint, 0, .62, 0);
  add(new THREE.BoxGeometry(3.45, .2, 1.86), paint, .05, .88, 0);
  add(new THREE.BoxGeometry(1.65, .22, 1.9), paint, 1.28, .73, 0);
  add(new THREE.BoxGeometry(1.25, .18, 1.86), paint, -1.45, .75, 0);
  const cabin = add(new THREE.BoxGeometry(2.12, .68, 1.48), darkGlass, -.2, 1.16, 0);
  cabin.scale.set(1, 1, 1);
  add(new THREE.BoxGeometry(1.38, .1, 1.53), paint, -.2, 1.55, 0);
  // Front splitter and rear diffuser.
  add(new THREE.BoxGeometry(.42, .09, 2.02), mat(0x05090e, .6, .28), 2.12, .37, 0);
  add(new THREE.BoxGeometry(.35, .12, 1.92), mat(0x05090e, .6, .28), -2.12, .38, 0);
  // Headlights and rear light strips.
  add(new THREE.BoxGeometry(.08, .12, .58), headMat, 2.14, .65, -.57);
  add(new THREE.BoxGeometry(.08, .12, .58), headMat, 2.14, .65, .57);
  add(new THREE.BoxGeometry(.07, .1, .55), tailMat, -2.14, .67, -.58);
  add(new THREE.BoxGeometry(.07, .1, .55), tailMat, -2.14, .67, .58);
  // Wheels, rims and hubs.
  const wheels = [];
  for (const x of [-1.35, 1.35]) for (const z of [-.99, .99]) {
    const wheel = add(new THREE.CylinderGeometry(.43, .43, .24, 32), rubber, x, .4, z);
    wheel.rotation.x = Math.PI / 2;
    wheels.push(wheel);
    const rim = add(new THREE.CylinderGeometry(.25, .25, .255, 24), chrome, x, .4, z);
    rim.rotation.x = Math.PI / 2;
    const hub = add(new THREE.CylinderGeometry(.09, .09, .265, 16), mat(0x111820, .8, .2), x, .4, z);
    hub.rotation.x = Math.PI / 2;
  }
  root.userData.wheels = wheels;

  // Headlight beams are real scene lights, with matching luminous lenses.
  const beamLeft = new THREE.SpotLight(0x9deeff, 0, 65, Math.PI / 8, .55, 1.2);
  beamLeft.position.set(2.15, .68, -.58);
  beamLeft.target.position.set(3, -.4, -42);
  root.add(beamLeft, beamLeft.target);
  const beamRight = beamLeft.clone();
  beamRight.position.z = .58;
  beamRight.target.position.z = -42;
  root.add(beamRight, beamRight.target);
  root.userData.beams = [beamLeft, beamRight];
  root.scale.setScalar(.82);
  return root;
}

function createCity() {
  const group = new THREE.Group();
  const windowMaterial = new THREE.MeshBasicMaterial({ color: 0x70cce9, transparent: true, opacity: .55 });
  for (let i = 0; i < 76; i++) {
    const side = i % 2 ? 1 : -1;
    const row = Math.floor(i / 2);
    const width = 3.5 + Math.random() * 5.5;
    const depth = 3 + Math.random() * 5;
    const height = 6 + Math.random() * 24;
    const x = side * (9 + Math.random() * 13);
    const z = -row * 5.4 - 8;
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      mat(i % 5 === 0 ? 0x142d3b : 0x091724, .78, .4, 0x082235, .45)
    );
    building.position.set(x, height / 2 - 1.2, z);
    group.add(building);

    // A handful of vertical illuminated facade strips.
    if (i % 3 === 0) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(.055, height * .82, .04), new THREE.MeshBasicMaterial({ color: 0x5dc8e9, transparent: true, opacity: .6 }));
      strip.position.set(x + width * .22, height * .41 - 1.2, z - depth / 2 - .03);
      group.add(strip);
    }
    // Sparse lit windows on the face towards the camera.
    const rows = Math.min(10, Math.floor(height / 2.2));
    const cols = Math.min(4, Math.floor(width / 1.15));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (Math.random() > .56) continue;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(.22, .42), windowMaterial);
      win.position.set(x - width / 2 + .6 + c * 1.1, .2 + r * 1.9, z - depth / 2 - .025);
      group.add(win);
    }
  }
  return group;
}

function initScene() {
  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030811);
    scene.fog = new THREE.FogExp2(0x071421, .014);
    camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, .1, 260);
    camera.position.set(0, 3.2, 18);

    renderer = new THREE.WebGLRenderer({ antialias: innerWidth > 650, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 650 ? 1.35 : 1.7));
    renderer.setSize(innerWidth, innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0x9ccde7, 0x05070b, 1.1));
    const moon = new THREE.DirectionalLight(0x9bc9e6, 1.5);
    moon.position.set(-8, 15, 8);
    scene.add(moon);
    const skylineGlow = new THREE.PointLight(0x1aa8d4, 45, 90);
    skylineGlow.position.set(0, 8, -40);
    scene.add(skylineGlow);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), mat(0x080d13, .58, .32));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -1.25, -45);
    scene.add(ground);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(11, 190), mat(0x111a24, .5, .34));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, -1.235, -45);
    scene.add(road);

    roadMarks = new THREE.Group();
    for (let i = 0; i < 30; i++) {
      const mark = new THREE.Mesh(new THREE.PlaneGeometry(.12, 2.8), new THREE.MeshBasicMaterial({ color: 0x8ac8dc, transparent: true, opacity: .5 }));
      mark.rotation.x = -Math.PI / 2;
      mark.position.set(0, -1.21, 15 - i * 6);
      roadMarks.add(mark);
    }
    scene.add(roadMarks);

    city = createCity();
    scene.add(city);

    const starPositions = new Float32Array(2400 * 3);
    for (let i = 0; i < 2400; i++) {
      starPositions[i * 3] = (Math.random() - .5) * 180;
      starPositions[i * 3 + 1] = Math.random() * 65 + 4;
      starPositions[i * 3 + 2] = -Math.random() * 180;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    particles = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xc4efff, size: .11, transparent: true, opacity: .75 }));
    scene.add(particles);

    car = createCar();
    car.position.set(0, -1.15, 6);
    car.rotation.y = Math.PI;
    car.scale.setScalar(.82);
    scene.add(car);

    // Initial lights stay dark. The cinematic sequence brings them up dramatically.
    car.userData.beams.forEach(light => light.intensity = 0);

    addEventListener("resize", resize);
    loading.classList.add("hidden");
    startTime = performance.now();
    if (reducedMotion) {
      setIntroProgress(1);
      introSkipped = true;
      $("introCopy").classList.add("show");
      $("enterWorld").classList.add("show");
      renderer.render(scene, camera);
    } else {
      animate();
    }
  } catch (err) {
    console.error("Unable to initialize 3D scene:", err);
    loading.classList.add("hidden");
    $("sceneCaption").textContent = "3D MODE UNAVAILABLE — CONTINUE TO EXPLORE";
    $("introCopy").classList.add("show");
    $("enterWorld").classList.add("show");
  }
}

function resize() {
  if (!renderer || !camera) return;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 650 ? 1.35 : 1.7));
  renderer.setSize(innerWidth, innerHeight);
}

function setIntroProgress(p) {
  $("progressBar").style.width = `${Math.round(p * 100)}%`;
}

function animate() {
  raf = requestAnimationFrame(animate);
  if (!renderer) return;
  const elapsed = (performance.now() - startTime) / 1000;
  const t = introSkipped ? 10 : elapsed;
  const reveal = smooth(clamp((t - 1.0) / 2.6, 0, 1));
  const drive = smooth(clamp((t - 3.0) / 4.2, 0, 1));
  const titleAt = t > 5.2;
  const arrived = t > 8.8;

  // Dark start, headlight reveal, then a controlled cinematic approach.
  const lightPower = smooth(clamp((t - .8) / 1.5, 0, 1)) * 34;
  car.userData.beams.forEach(light => light.intensity = lightPower);
  car.position.z = 6 - drive * 8.5;
  car.position.y = -1.15 + Math.sin(t * 2.3) * .025;
  car.rotation.y = Math.PI + Math.sin(t * .65) * .018;
  car.userData.wheels.forEach(w => { w.rotation.z = -drive * t * 1.5; });

  camera.position.z = 18 - drive * 4.5;
  camera.position.y = 3.2 - drive * .75 + Math.sin(t * .3) * .08;
  camera.position.x = Math.sin(t * .23) * .24;
  camera.lookAt(0, .15, -9 - drive * 3);

  if (particles) particles.rotation.y = t * .006;
  if (roadMarks) roadMarks.position.z = (t * (introSkipped ? 0 : drive * 3)) % 6;

  if (!introSkipped) {
    if (titleAt) $("introCopy").classList.add("show");
    if (arrived) {
      $("arrivalCopy").classList.add("show");
      $("sceneCaption").textContent = "SAFI INSTITUTE OF ADVANCED STUDY · KERALA";
    } else if (t > 3.2) {
      $("sceneCaption").textContent = "THE FUTURE IS IN MOTION";
    } else if (t > 1.2) {
      $("sceneCaption").textContent = "A NEW WORLD EMERGES";
    }
    setIntroProgress(clamp(t / 10, 0, 1));
    if (arrived) $("enterWorld").classList.add("show");
  }
  renderer.render(scene, camera);
}

function skipIntro() {
  introSkipped = true;
  $("introCopy").classList.add("show");
  $("arrivalCopy").classList.add("show");
  $("enterWorld").classList.add("show");
  $("sceneCaption").textContent = "A NEW WORLD OF TECHNOLOGY AWAITS";
  setIntroProgress(1);
  if (car) {
    car.position.z = -2.5;
    car.userData.beams.forEach(light => light.intensity = 34);
  }
  if (camera) {
    camera.position.set(0, 2.45, 13.5);
    camera.lookAt(0, .15, -12);
  }
}

function enterWorld() {
  if (entered) return;
  entered = true;
  document.body.classList.add("world-entered");
  document.body.classList.remove("intro-active");
  document.querySelector(".cinematic").classList.add("entered");
  document.querySelector("#world").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
}

function replayIntro() {
  entered = false;
  introSkipped = false;
  document.body.classList.remove("world-entered");
  document.body.classList.add("intro-active");
  document.querySelector(".cinematic").classList.remove("entered");
  $("introCopy").classList.remove("show");
  $("arrivalCopy").classList.remove("show");
  $("enterWorld").classList.remove("show");
  $("sceneCaption").textContent = "A NEW WORLD OF TECHNOLOGY AWAITS";
  setIntroProgress(0);
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  startTime = performance.now();
}

async function toggleSound() {
  soundEnabled = !soundEnabled;
  const button = $("soundToggle");
  const label = $("soundLabel");
  button.setAttribute("aria-pressed", String(soundEnabled));
  label.textContent = soundEnabled ? "SOUND ON" : "SOUND OFF";
  document.querySelector(".sound-control").classList.toggle("active", soundEnabled);
  if (!soundEnabled) {
    if (masterGain) masterGain.gain.setTargetAtTime(0, audioCtx.currentTime, .15);
    return;
  }
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    await audioCtx.resume();
    if (!masterGain) {
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(audioCtx.destination);

      // Soft synthesized atmospheric bed; no audio starts before user interaction.
      const low = audioCtx.createOscillator();
      const lowGain = audioCtx.createGain();
      low.type = "sine";
      low.frequency.value = 48;
      lowGain.gain.value = .035;
      low.connect(lowGain);
      lowGain.connect(masterGain);
      low.start();

      const shimmer = audioCtx.createOscillator();
      const shimmerGain = audioCtx.createGain();
      shimmer.type = "triangle";
      shimmer.frequency.value = 164;
      shimmerGain.gain.value = .008;
      shimmer.connect(shimmerGain);
      shimmerGain.connect(masterGain);
      shimmer.start();

      // Gentle filtered noise layer for cinematic air/engine texture.
      const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * .18;
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 170;
      const noiseGain = audioCtx.createGain();
      noiseGain.gain.value = .08;
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(masterGain);
      noise.start();
    }
    masterGain.gain.setTargetAtTime(.65, audioCtx.currentTime, .4);
  } catch (e) {
    label.textContent = "AUDIO UNAVAILABLE";
    soundEnabled = false;
    button.setAttribute("aria-pressed", "false");
    document.querySelector(".sound-control").classList.remove("active");
  }
}

$("skipIntro").addEventListener("click", skipIntro);
$("enterWorld").addEventListener("click", enterWorld);
$("replayIntro").addEventListener("click", replayIntro);
$("soundToggle").addEventListener("click", toggleSound);
$("registrationLink").addEventListener("click", event => {
  if ($("registrationLink").getAttribute("href") === "#") {
    event.preventDefault();
    $("registrationNote").textContent = "The official registration form link will be added here soon.";
  }
});

initScene();
window.addEventListener("pagehide", () => {
  if (raf) cancelAnimationFrame(raf);
  if (renderer) renderer.dispose();
});
