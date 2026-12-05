import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s) => document.querySelector(s);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const intro = $('#intro');
const speech = $('#robotSpeech');
let robotRig = null;
let robotState = 'idle';
let farewellTimer = null;

function showSpeech(message, duration = 2600) {
  if (!speech) return;
  speech.textContent = message;
  speech.classList.add('show');
  window.clearTimeout(showSpeech.timer);
  showSpeech.timer = window.setTimeout(() => speech.classList.remove('show'), duration);
}

function makeRenderer(canvas) {
  if (!canvas || !window.WebGLRenderingContext) return null;
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    return renderer;
  } catch (error) {
    console.warn('3D renderer could not start:', error);
    return null;
  }
}

function addEnvironment(renderer, scene) {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new RoomEnvironment();
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    env.dispose();
    pmrem.dispose();
  } catch (error) {
    console.warn('Environment reflections unavailable; using studio lights.', error);
  }
}

function createRobot() {
  const canvas = $('#robotCanvas');
  const stage = $('#robotStage');
  const renderer = makeRenderer(canvas);
  if (!renderer || !stage) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.15, 8.8);
  addEnvironment(renderer, scene);

  scene.add(new THREE.HemisphereLight(0xb9dcff, 0x17131a, 2.1));
  const key = new THREE.DirectionalLight(0xffffff, 3.6); key.position.set(4, 6, 7); scene.add(key);
  const blue = new THREE.PointLight(0x168cff, 34, 12); blue.position.set(-3, 1.2, 3); scene.add(blue);
  const gold = new THREE.PointLight(0xe8bd7a, 24, 10); gold.position.set(3, -2, 2); scene.add(gold);
  const rim = new THREE.PointLight(0x4b9dff, 28, 10); rim.position.set(0, 3, -3); scene.add(rim);

  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xcbd6e4, metalness: 0.96, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 });
  const darkChrome = new THREE.MeshPhysicalMaterial({ color: 0x182333, metalness: 0.92, roughness: 0.22, clearcoat: 1 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x050a12, metalness: 0.72, roughness: 0.2, clearcoat: 1 });
  const blueMetal = new THREE.MeshPhysicalMaterial({ color: 0x1678d4, metalness: 0.82, roughness: 0.2, emissive: 0x06284e, emissiveIntensity: 0.55 });
  const goldMetal = new THREE.MeshPhysicalMaterial({ color: 0xc7a16a, metalness: 0.9, roughness: 0.19 });
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x8bd4ff, metalness: 0.28, roughness: 0.08, emissive: 0x168cff, emissiveIntensity: 2.2, clearcoat: 1 });
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9bdcff, emissiveIntensity: 1.8 });

  const root = new THREE.Group(); scene.add(root);
  const torso = new THREE.Group(); torso.position.y = -0.75; root.add(torso);
  const headPivot = new THREE.Group(); headPivot.position.set(0, 1.02, 0); root.add(headPivot);

  function mesh(geometry, material, parent, position, scale, rotation) {
    const item = new THREE.Mesh(geometry, material);
    if (position) item.position.set(...position);
    if (scale) item.scale.set(...scale);
    if (rotation) item.rotation.set(...rotation);
    item.castShadow = true; item.receiveShadow = true; parent.add(item); return item;
  }
  function sphere(parent, material, pos, scale) { return mesh(new THREE.SphereGeometry(1, 32, 24), material, parent, pos, scale); }
  function cylinder(parent, material, pos, radiusTop, radiusBottom, height, rotation = [0,0,0]) { return mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32), material, parent, pos, null, rotation); }
  function torus(parent, material, pos, radius, tube, rotation = [Math.PI/2,0,0]) { return mesh(new THREE.TorusGeometry(radius, tube, 12, 64), material, parent, pos, null, rotation); }

  // Rounded, layered head shell.
  sphere(headPivot, chrome, [0,0.05,0], [1.12,0.91,0.76]);
  sphere(headPivot, black, [0,-0.02,0.57], [0.94,0.66,0.22]);
  const faceFrame = mesh(new THREE.TorusGeometry(0.78,0.045,12,80), goldMetal, headPivot, [0,-0.01,0.67], [1.22,0.82,0.42]);
  faceFrame.rotation.z = 0;
  // Eyes with metallic sockets, luminous iris and highlights.
  const eyes = [];
  for (const x of [-0.39,0.39]) {
    sphere(headPivot, darkChrome, [x,-0.02,0.79], [0.31,0.37,0.12]);
    sphere(headPivot, eyeMat, [x,-0.02,0.895], [0.225,0.275,0.075]);
    sphere(headPivot, black, [x+0.025,-0.015,0.958], [0.105,0.15,0.035]);
    sphere(headPivot, white, [x-0.055,0.105,0.99], [0.055,0.065,0.025]);
    eyes.push({x, group:headPivot});
  }
  // Ear-like audio modules and illuminated rings.
  for (const side of [-1,1]) {
    const pod = new THREE.Group(); pod.position.set(side*1.08,0.02,0); headPivot.add(pod);
    sphere(pod, darkChrome, [side*0.05,0,0], [0.27,0.48,0.35]);
    cylinder(pod, chrome, [side*0.13,0,0], 0.34,0.34,0.18,[0,0,Math.PI/2]);
    torus(pod, blueMetal, [side*0.24,0,0], 0.28,0.035,[0,Math.PI/2,0]);
    torus(pod, goldMetal, [side*0.25,0,0], 0.36,0.018,[0,Math.PI/2,0]);
    // Small swept antenna fins.
    const fin = mesh(new THREE.SphereGeometry(1,24,16), chrome, pod, [side*0.02,0.52,0], [0.13,0.43,0.09], [0,0,-side*0.42]);
    fin.material = chrome;
  }
  sphere(headPivot, goldMetal, [0,0.87,0.02], [0.16,0.12,0.16]);
  cylinder(headPivot, blueMetal, [0,1.03,0.02], 0.045,0.07,0.22);
  sphere(headPivot, eyeMat, [0,1.15,0.02], [0.075,0.075,0.075]);
  // Torso and chest badge.
  sphere(torso, chrome, [0,0,0], [0.78,0.92,0.49]);
  sphere(torso, darkChrome, [0,0.08,0.43], [0.59,0.49,0.16]);
  const chestRim = torus(torso, goldMetal, [0,0.08,0.54], 0.43,0.025,[0,0,0]); chestRim.scale.set(1.18,0.82,1);
  // Logo image is used only as the chest insignia, never as the robot.
  const logoTexture = new THREE.TextureLoader().load('./assets/technora-logo.png', (t) => { t.colorSpace = THREE.SRGBColorSpace; });
  const logoMat = new THREE.MeshBasicMaterial({ map: logoTexture, transparent: true, side: THREE.DoubleSide, toneMapped: false });
  const logoPlate = mesh(new THREE.PlaneGeometry(0.53,0.34), logoMat, torso, [0,0.08,0.705]);
  sphere(torso, blueMetal, [0,-0.62,0.02], [0.45,0.19,0.37]);
  for (let i=0;i<3;i++) sphere(torso, eyeMat, [-0.18+i*0.18,-0.62,0.36], [0.035,0.035,0.025]);
  // Shoulder joints, articulated arms, forearms and fingers.
  const arms = [];
  for (const side of [-1,1]) {
    const shoulder = new THREE.Group(); shoulder.position.set(side*0.72,0.48,0); torso.add(shoulder);
    sphere(shoulder, goldMetal, [0,0,0], [0.27,0.29,0.28]);
    sphere(shoulder, chrome, [side*0.13,-0.28,0.02], [0.22,0.38,0.23]);
    const upper = mesh(new THREE.CapsuleGeometry(0.16,0.38,8,16), chrome, shoulder, [side*0.16,-0.42,0.02], [1,1,1], [0,0,-side*0.18]);
    sphere(shoulder, blueMetal, [side*0.18,-0.68,0.02], [0.2,0.2,0.2]);
    const forearm = new THREE.Group(); forearm.position.set(side*0.18,-0.72,0.02); shoulder.add(forearm);
    mesh(new THREE.CapsuleGeometry(0.145,0.32,8,16), darkChrome, forearm, [side*0.02,-0.22,0], [1,1,1], [0,0,side*0.1]);
    torus(forearm, blueMetal, [side*0.02,-0.1,0], 0.16,0.035,[0,0,0]);
    sphere(forearm, chrome, [side*0.02,-0.47,0.04], [0.19,0.17,0.2]);
    // Palm and four rounded articulated digits.
    const palm = new THREE.Group(); palm.position.set(side*0.02,-0.53,0.13); forearm.add(palm);
    sphere(palm, chrome, [0,-0.02,0], [0.22,0.2,0.13]);
    for (let f=0;f<4;f++) {
      const finger = new THREE.Group(); finger.position.set((f-1.5)*0.105,-0.12,0.02); palm.add(finger);
      mesh(new THREE.CapsuleGeometry(0.045,0.12,5,10), chrome, finger, [0,-0.08,0], [1,1,1], [0,0,(f-1.5)*0.08]);
      sphere(finger, blueMetal, [0,-0.17,0], [0.05,0.055,0.05]);
    }
    const thumb = new THREE.Group(); thumb.position.set(-side*0.2,-0.03,0.03); palm.add(thumb);
    mesh(new THREE.CapsuleGeometry(0.055,0.13,5,10), chrome, thumb, [-side*0.04,-0.07,0], [1,1,1], [0,0,-side*0.8]);
    arms.push({side,shoulder,forearm,palm,upper});
  }
  // Hip, legs, knee caps and boots.
  sphere(torso, darkChrome, [0,-0.91,0], [0.52,0.24,0.38]);
  const legs=[];
  for (const side of [-1,1]) {
    const hip = new THREE.Group(); hip.position.set(side*0.31,-1.02,0); torso.add(hip);
    sphere(hip,goldMetal,[0,0,0],[0.2,0.22,0.22]);
    mesh(new THREE.CapsuleGeometry(0.19,0.48,8,16),chrome,hip,[0,-0.38,0],[1,1,1],[0,0,-side*0.04]);
    sphere(hip,blueMetal,[0,-0.68,0.08],[0.21,0.2,0.21]);
    mesh(new THREE.CapsuleGeometry(0.15,0.37,8,16),darkChrome,hip,[0,-0.94,0.02]);
    sphere(hip,chrome,[0,-1.2,0.17],[0.25,0.16,0.38]);
    legs.push(hip);
  }
  // Floating halo and subtle particles.
  const halo = torus(root, blueMetal, [0,-0.2,-0.2], 1.65,0.012,[Math.PI/2.4,0.15,0]);
  const particles = new THREE.Group(); scene.add(particles);
  for(let i=0;i<34;i++){
    const a=Math.random()*Math.PI*2, r=2.1+Math.random()*1.3;
    const p=sphere(particles,i%4===0?goldMetal:blueMetal,[Math.cos(a)*r,(Math.random()-.5)*3,Math.sin(a)*r],[.012,.012,.012]);
    p.userData.phase=Math.random()*Math.PI*2;
  }
  root.scale.setScalar(1.05);
  robotRig={root,torso,headPivot,arms,legs,renderer,scene,camera,stage,halo,particles};
  let pointerX=0;
  stage.addEventListener('pointermove',(event)=>{const r=stage.getBoundingClientRect();pointerX=((event.clientX-r.left)/r.width-.5)*2;},{passive:true});
  stage.addEventListener('pointerleave',()=>{pointerX=0;},{passive:true});

  const clock=new THREE.Clock();
  function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  resize(); const observer=new ResizeObserver(resize); observer.observe(stage);
  function render(){requestAnimationFrame(render);const t=clock.getElapsedTime();
    const waving=robotState==='welcome'; const leaving=robotState==='goodbye';
    root.position.y=Math.sin(t*1.35)*0.055+(leaving?-0.15:0);
    root.rotation.y+=(pointerX*.18-root.rotation.y)*.035;
    torso.rotation.z=Math.sin(t*.8)*.025;
    headPivot.rotation.y=Math.sin(t*.9)*.12+pointerX*.1;
    headPivot.rotation.x=Math.sin(t*.7)*.025;
    arms.forEach(({side,shoulder,forearm,palm})=>{
      if(side===1){shoulder.rotation.z=THREE.MathUtils.lerp(shoulder.rotation.z,waving?-.9:leaving?-.45:Math.sin(t*1.1)*.08,.06);forearm.rotation.z=THREE.MathUtils.lerp(forearm.rotation.z,waving?-.38:leaving?-.2:0,.06);palm.rotation.x=THREE.MathUtils.lerp(palm.rotation.x,waving?-.3:0,.06);}
      else shoulder.rotation.z=Math.sin(t*1.2)*.055;
    });
    legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(t*1.1+i*Math.PI)*.018;});
    halo.rotation.z=t*.18;
    particles.children.forEach(p=>{p.position.y+=Math.sin(t+p.userData.phase)*.0007;p.material= p.material;});
    renderer.render(scene,camera);
  }
  render();
}

function createHeroScene(){
  const canvas=$('#heroCanvas');const renderer=makeRenderer(canvas);if(!renderer)return;
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(45,1,.1,100);camera.position.set(0,0,8);
  addEnvironment(renderer,scene);scene.add(new THREE.AmbientLight(0x829fc4,1.3));
  const light=new THREE.PointLight(0x168cff,45,18);light.position.set(2,1,4);scene.add(light);
  const warm=new THREE.PointLight(0xd9b477,28,16);warm.position.set(-3,-2,2);scene.add(warm);
  const chrome=new THREE.MeshPhysicalMaterial({color:0xd6e0ed,metalness:.98,roughness:.14,clearcoat:1,envMapIntensity:1.8});
  const dark=new THREE.MeshPhysicalMaterial({color:0x182333,metalness:.9,roughness:.2});
  const orb=new THREE.Group();scene.add(orb);orb.position.set(1.7,0,0);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35,2),chrome);orb.add(core);
  const ring1=new THREE.Mesh(new THREE.TorusGeometry(2.05,.018,12,120),new THREE.MeshStandardMaterial({color:0x56b7ff,emissive:0x1266bb,emissiveIntensity:1.2,metalness:.8,roughness:.25}));ring1.rotation.set(.8,.35,.2);orb.add(ring1);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(1.7,.012,10,120),new THREE.MeshStandardMaterial({color:0xd9b477,emissive:0x7a5426,emissiveIntensity:.7}));ring2.rotation.set(1.2,-.4,.7);orb.add(ring2);
  const dots=new THREE.Group();scene.add(dots);for(let i=0;i<100;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.012+Math.random()*.018,8,8),i%5===0?new THREE.MeshBasicMaterial({color:0xd9b477}):new THREE.MeshBasicMaterial({color:0x4b9fe9}));p.position.set((Math.random()-.5)*12,(Math.random()-.5)*7,(Math.random()-.5)*3);dots.add(p);}
  function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}resize();new ResizeObserver(resize).observe(canvas);
  const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();orb.rotation.y=t*.16;orb.rotation.x=Math.sin(t*.3)*.12;core.rotation.y=t*.12;ring1.rotation.z=t*.12;ring2.rotation.z=-t*.09;orb.position.y=Math.sin(t*.5)*.12;renderer.render(scene,camera);}animate();
}

function setupWelcome(){
  $('#enterButton')?.addEventListener('click',()=>{
    robotState='welcome';showSpeech('WELCOME TO TECHNORA 4.0!',3600);
    $('#enterButton').disabled=true;$('#enterButton').textContent='WELCOME ABOARD ✓';
    window.setTimeout(()=>{intro?.classList.add('is-gone');document.body.classList.remove('locked');robotState='idle';},2200);
  });
  document.body.classList.add('locked');
}
function setupFarewell(){
  const overlay=$('#farewellOverlay');
  $('#goodbyeButton')?.addEventListener('click',()=>{
    robotState='goodbye';showSpeech('SEE YOU AGAIN, EXPLORER!',4000);overlay?.classList.add('active');
    $('#farewellText').textContent='Thanks for exploring TECHNORA 4.0. Until our next adventure!';
  });
  $('#returnButton')?.addEventListener('click',()=>{overlay?.classList.remove('active');robotState='idle';});
}
function setupNavigation(){
  const toggle=$('#menuToggle'),nav=$('#navLinks');
  toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle?.setAttribute('aria-expanded','false');}));
}
function setupReveal(){
  const items=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver'in window)||reducedMotion){items.forEach(el=>el.classList.add('visible'));return;}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.12});
  items.forEach(el=>observer.observe(el));
}
function setupCardLighting(){document.querySelectorAll('.experience-card,.event-card').forEach(card=>card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();card.style.setProperty('--mx',`${e.clientX-r.left}px`);card.style.setProperty('--my',`${e.clientY-r.top}px`);}));}
function setupGame(){
  const start=$('#gameStart'),orb=$('#gameOrb'),area=$('#gameArea'),scoreEl=$('#gameScore'),timeEl=$('#gameTime'),message=$('#gameMessage');
  if(!start||!orb||!area)return;let score=0,time=15,interval=null,running=false;
  function placeOrb(){const maxX=Math.max(36,area.clientWidth-55),maxY=Math.max(90,area.clientHeight-65);orb.style.left=`${20+Math.random()*(maxX-20)}px`;orb.style.top=`${65+Math.random()*(maxY-65)}px`;}
  function finish(){running=false;clearInterval(interval);orb.classList.remove('active');orb.style.display='none';start.style.display='inline-flex';start.textContent='PLAY AGAIN ↗';message.textContent=`Time's up! You caught ${score} glow orbs.`;}
  start.addEventListener('click',()=>{score=0;time=15;running=true;scoreEl.textContent=score;timeEl.textContent=time;message.textContent='Catch the glowing orb!';start.style.display='none';orb.style.display='block';orb.classList.add('active');placeOrb();clearInterval(interval);interval=setInterval(()=>{time--;timeEl.textContent=time;if(time<=0)finish();},1000);});
  orb.addEventListener('click',()=>{if(!running)return;score++;scoreEl.textContent=score;placeOrb();});
}
function setupForm(){
  $('#registrationForm')?.addEventListener('submit',event=>{event.preventDefault();const name=$('#participantName').value.trim();$('#formMessage').textContent=`Thank you, ${name}! This preview does not send or store your details. Official registration details will be announced.`;$('#registrationForm').reset();});
}

createRobot();createHeroScene();setupWelcome();setupFarewell();setupNavigation();setupReveal();setupCardLighting();setupGame();setupForm();
