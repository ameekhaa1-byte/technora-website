import * as THREE from "three";

const $ = (s) => document.querySelector(s);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Three.js cinematic universe ---------- */
function createUniverse(canvas, intensity = 1) {
  if (!canvas) return null;
  let renderer, scene, camera, frame = 0, resizeObserver, active = false, inView = false;
  let pointerX = 0, pointerY = 0;
  const isAllowed = () => {
    if (canvas.id === "universeCanvas") return !$("#gateScreen")?.classList.contains("entered");
    if (canvas.id === "heroCanvas") return $("#mainSite")?.classList.contains("unlocked");
    if (canvas.id === "exitCanvas") return $("#exitScreen")?.classList.contains("active");
    return true;
  };
  const stop = () => { active = false; if (frame) cancelAnimationFrame(frame); frame = 0; };
  const start = () => {
    if (active || !inView || document.visibilityState !== "visible" || !isAllowed()) return;
    active = true;
    clock.start();
    frame = requestAnimationFrame(animate);
  };
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power", depth: true, stencil: false });
    const pixelCap = matchMedia("(max-width: 700px)").matches ? 1.05 : 1.35;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelCap));
    renderer.setSize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(48, 1, 0.1, 150);
    camera.position.set(0, 0, 15);
    scene.add(new THREE.AmbientLight(0x9ebbd0, 1.2));
    const key = new THREE.PointLight(0xb9dfff, 90, 55); key.position.set(-5, 5, 8); scene.add(key);
    const rim = new THREE.PointLight(0x668eb4, 100, 50); rim.position.set(6, -3, -4); scene.add(rim);
    const warm = new THREE.PointLight(0xb9a27a, 30, 35); warm.position.set(0, -5, 5); scene.add(warm);

    const starGeo = new THREE.BufferGeometry();
    const count = Math.round(430 * intensity);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i*3] = (Math.random() - .5) * 55;
      positions[i*3+1] = (Math.random() - .5) * 35;
      positions[i*3+2] = (Math.random() - .5) * 45;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xc9e4f5, size: .045, transparent: true, opacity: .85 }));
    scene.add(stars);

    const universe = new THREE.Group(); scene.add(universe);
    const chrome = new THREE.MeshStandardMaterial({ color: 0x9baab4, metalness: .96, roughness: .2 });
    const darkChrome = new THREE.MeshStandardMaterial({ color: 0x202b35, metalness: .9, roughness: .28 });
    const blueGlass = new THREE.MeshPhysicalMaterial({ color: 0x4e9bc8, metalness: .55, roughness: .12, transparent: true, opacity: .72, clearcoat: 1 });
    const gold = new THREE.MeshStandardMaterial({ color: 0x9d8966, metalness: .88, roughness: .25 });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x9bd8ff });
    const planet = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 3), new THREE.MeshStandardMaterial({ color: 0x536573, metalness: .78, roughness: .48 }));
    planet.position.set(3.9, -.4, -4); universe.add(planet);
    const planetGlow = new THREE.Mesh(new THREE.SphereGeometry(2.32, 32, 32), new THREE.MeshBasicMaterial({ color: 0x4d9bd0, transparent: true, opacity: .08, side: THREE.BackSide }));
    planetGlow.position.copy(planet.position); universe.add(planetGlow);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.1, .025, 6, 96), new THREE.MeshStandardMaterial({ color: 0x8abbdc, metalness: .8, roughness: .24, emissive: 0x18354b, emissiveIntensity: .4 }));
    ring.position.copy(planet.position); ring.rotation.set(1.1, .2, .25); universe.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.6, .012, 5, 96), gold);
    ring2.position.copy(planet.position); ring2.rotation.set(1.18, .15, .1); universe.add(ring2);

    const objects = [];
    for (let i = 0; i < 8; i++) {
      const g = new THREE.Group();
      const size = .25 + Math.random() * .55;
      const geo = i % 3 === 0 ? new THREE.OctahedronGeometry(size, 0) : new THREE.BoxGeometry(size, size * (1 + Math.random()), size);
      const mesh = new THREE.Mesh(geo, i % 4 === 0 ? gold : (i % 2 ? chrome : darkChrome));
      mesh.rotation.set(Math.random(), Math.random(), Math.random());
      g.add(mesh);
      const edge = new THREE.Mesh(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x8fc9ef, transparent: true, opacity: .35 }));
      g.add(edge);
      g.position.set((Math.random() - .5) * 19, (Math.random() - .5) * 11, -2 - Math.random() * 10);
      universe.add(g); objects.push(g);
    }

    const portalGroup = new THREE.Group();
    const torus = new THREE.Mesh(new THREE.TorusGeometry(3.2, .09, 10, 100), chrome);
    portalGroup.add(torus);
    const innerTorus = new THREE.Mesh(new THREE.TorusGeometry(2.85, .025, 6, 100), blueGlass);
    portalGroup.add(innerTorus);
    const portalCore = new THREE.Mesh(new THREE.CircleGeometry(2.72, 48), new THREE.MeshBasicMaterial({ color: 0x0c1a28, transparent: true, opacity: .72 }));
    portalGroup.add(portalCore);
    const portalLight = new THREE.PointLight(0x6bb8ee, 70, 14); portalLight.position.z = 1; portalGroup.add(portalLight);
    portalGroup.position.set(-4.2, .1, -3);
    portalGroup.rotation.z = -.12;
    universe.add(portalGroup);

    const clock = new THREE.Clock();
    const resize = () => {
      const w = Math.max(1, canvas.clientWidth || innerWidth);
      const h = Math.max(1, canvas.clientHeight || innerHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resizeObserver = new ResizeObserver(resize); resizeObserver.observe(canvas);
    const onMove = (e) => {
      pointerX = (e.clientX / innerWidth - .5) * .55;
      pointerY = (e.clientY / innerHeight - .5) * .3;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const animate = () => {
      if (!active) return;
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      stars.rotation.y = t * .008;
      planet.rotation.y = t * .055; planet.rotation.x = Math.sin(t * .12) * .07;
      ring.rotation.z = t * .06; ring2.rotation.z = -t * .045;
      portalGroup.rotation.z = -.12 + Math.sin(t * .3) * .03;
      portalGroup.scale.setScalar(1 + Math.sin(t * .8) * .018);
      objects.forEach((o, i) => {
        o.rotation.x = t * (.07 + i * .002);
        o.rotation.y = t * .09;
        o.position.y = o.userData.baseY + Math.sin(t * .5 + i) * .12;
      });
      camera.position.x += (pointerX - camera.position.x) * .025;
      camera.position.y += (-pointerY - camera.position.y) * .025;
      camera.lookAt(0, 0, -1);
      renderer.render(scene, camera);
    };
    objects.forEach(o => { o.userData.baseY = o.position.y; });
    const visibilityObserver = new IntersectionObserver(entries => {
      inView = entries[0]?.isIntersecting ?? false;
      if (inView) start(); else stop();
    }, { threshold: 0.01 });
    visibilityObserver.observe(canvas);
    const onVisibility = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return {
      setActive(allowed) { if (allowed) start(); else stop(); },
      destroy() {
        stop();
        visibilityObserver.disconnect();
        resizeObserver?.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", onVisibility);
        renderer.dispose();
      }
    };
  } catch (error) {
    console.warn("3D background unavailable; CSS fallback remains active.", error);
    return null;
  }
}

const gateUniverse = createUniverse($("#universeCanvas"), .8);
const heroUniverse = createUniverse($("#heroCanvas"), .55);
const exitUniverse = createUniverse($("#exitCanvas"), .4);
heroUniverse?.setActive(false);
exitUniverse?.setActive(false);

/* ---------- Sliding / swiping gate ---------- */
const gate = $("#gateScreen"), portal = $("#portal"), slider = $("#gateSlider");
const sliderArrow = $(".slider-arrow"), sliderShell = $("#sliderShell");
const gateHint = $("#gateHint"), mainSite = $("#mainSite");
let gateOpened = false, pointerStart = null, swipeAmount = 0;

function updateGate(value) {
  const v = Math.max(0, Math.min(100, value));
  slider.value = v;
  sliderArrow.style.left = `calc(${v}% - ${42 * v / 100}px + 5px)`;
  if (v > 8) portal.style.setProperty("--gate-progress", v / 100);
  if (v >= 100) openGate();
}
function openGate() {
  if (gateOpened) return;
  gateOpened = true;
  portal.classList.add("open");
  $("#gateFlash").classList.add("burst");
  gateHint.textContent = "PORTAL OPEN — MOVING THROUGH THE DIMENSION";

  // First the shutters retract, then the viewpoint rushes through the circular aperture.
  const passThrough = reducedMotion ? 80 : 650;
  const revealDelay = reducedMotion ? 180 : 2250;
  window.setTimeout(() => {
    gate.classList.add("traversing");
  }, passThrough);
  window.setTimeout(() => {
    gate.classList.add("entered");
    mainSite.inert = false;
    mainSite.classList.add("unlocked");
    gateUniverse?.setActive(false);
    heroUniverse?.setActive(true);
    document.body.classList.remove("locked");
    window.scrollTo({ top: 0, behavior: "instant" });
  }, revealDelay);
}
slider?.addEventListener("input", () => updateGate(Number(slider.value)));
sliderShell?.addEventListener("pointerdown", (e) => { pointerStart = e.clientX; swipeAmount = Number(slider.value); sliderShell.setPointerCapture?.(e.pointerId); });
sliderShell?.addEventListener("pointermove", (e) => {
  if (pointerStart === null || gateOpened) return;
  const dx = e.clientX - pointerStart;
  const range = Math.max(140, sliderShell.clientWidth - 50);
  updateGate(swipeAmount + dx / range * 100);
});
["pointerup","pointercancel","lostpointercapture"].forEach(evt => sliderShell?.addEventListener(evt, () => { pointerStart = null; }));
const portalSwipe = $("#portal");
let swipeStart = null;
portalSwipe?.addEventListener("touchstart", e => { swipeStart = e.touches[0].clientX; }, { passive: true });
portalSwipe?.addEventListener("touchmove", e => {
  if (swipeStart === null || gateOpened) return;
  const dx = Math.abs(e.touches[0].clientX - swipeStart);
  if (dx > 25) updateGate(Math.min(100, Number(slider.value) + dx * .24));
  swipeStart = e.touches[0].clientX;
}, { passive: true });
portalSwipe?.addEventListener("touchend", () => { swipeStart = null; }, { passive: true });

/* ---------- Navigation, reveal and depth ---------- */
const menuToggle = $("#menuToggle"), navLinks = $("#navLinks");
menuToggle?.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => navLinks.classList.remove("open")));
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add("visible"); revealObserver.unobserve(entry.target); }
}), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#scrollProgress").style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
}, { passive: true });
document.querySelectorAll(".event-card").forEach(card => {
  card.addEventListener("pointermove", e => {
    if (matchMedia("(pointer: coarse)").matches) return;
    const r = card.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    card.style.transform = `translateY(-7px) rotateX(${-y*5}deg) rotateY(${x*5}deg)`;
  });
  card.addEventListener("pointerleave", () => card.style.transform = "");
});

/* ---------- Chrome Run mini game ---------- */
const gameCanvas = $("#gameCanvas"), ctx = gameCanvas?.getContext("2d");
const scoreEl = $("#gameScore"), timeEl = $("#gameTime"), levelEl = $("#gameLevel");
const overlay = $("#gameOverlay"), startBtn = $("#gameStart"), pauseBtn = $("#gamePause");
const bestEl = $("#bestScore");
let game = { active:false, paused:false, score:0, time:30, player:450, orbs:[], hazards:[], particles:[], keys:{}, last:0, spawn:0, raf:0, best:0 };
try { game.best = Number(localStorage.getItem("technoraChromeBest") || 0); } catch {}
bestEl.textContent = game.best;
function resizeGame() {
  if (!gameCanvas) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = gameCanvas.clientWidth || 900, h = w * 440 / 900;
  gameCanvas.width = Math.round(w*dpr); gameCanvas.height = Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
resizeGame(); window.addEventListener("resize", resizeGame);
function drawGame() {
  const w = gameCanvas.clientWidth || 900, h = w*440/900;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle="rgba(130,190,230,.09)";ctx.lineWidth=1;
  for(let x=0;x<w;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
  for(let y=0;y<h;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
  const glow=ctx.createRadialGradient(w/2,h,0,w/2,h,Math.max(w,h)*.8);glow.addColorStop(0,"rgba(57,130,180,.13)");glow.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  game.orbs.forEach(o=>{ctx.save();ctx.shadowBlur=20;ctx.shadowColor="#bde8ff";ctx.fillStyle="#dff5ff";ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,Math.PI*2);ctx.fill();ctx.restore()});
  game.hazards.forEach(o=>{ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rot);ctx.shadowBlur=12;ctx.shadowColor="#6c8497";ctx.fillStyle="#202b35";ctx.strokeStyle="#a8bac6";ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<6;i++){let a=i*Math.PI/3;let rr=o.r*(i%2?0.75:1.15);ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()});
  game.particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1});
  const py=h-48, px=game.player;
  ctx.save();ctx.shadowBlur=24;ctx.shadowColor="#8bcfff";ctx.fillStyle="#d9e9f2";ctx.strokeStyle="#7dbfe8";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py-19);ctx.lineTo(px+17,py+10);ctx.lineTo(px,py+5);ctx.lineTo(px-17,py+10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.fillStyle="rgba(168,204,227,.5)";ctx.fillRect(0,h-17,w,1);
}
function spawnGameObject() {
  const w=gameCanvas.clientWidth||900;
  if(Math.random()<.64) game.orbs.push({x:25+Math.random()*(w-50),y:-15,r:5+Math.random()*3,s:2.2+Math.random()*1.5});
  else game.hazards.push({x:25+Math.random()*(w-50),y:-20,r:10+Math.random()*5,s:2.1+Math.random()*1.4,rot:0});
}
function burst(x,y,color="#bde8ff"){for(let i=0;i<9;i++)game.particles.push({x,y,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,life:1,r:1+Math.random()*2,color})}
function updateGame(dt) {
  const w=gameCanvas.clientWidth||900,h=w*440/900,py=h-48;
  if(game.keys.ArrowLeft||game.keys.a||game.keys.A)game.player-=dt*.42;
  if(game.keys.ArrowRight||game.keys.d||game.keys.D)game.player+=dt*.42;
  game.player=Math.max(16,Math.min(w-16,game.player));
  game.spawn+=dt;if(game.spawn>Math.max(280,720-game.score*5)){spawnGameObject();game.spawn=0}
  game.orbs.forEach(o=>{o.y+=o.s*dt*.06;if(Math.hypot(o.x-game.player,o.y-py)<o.r+17){game.score+=10;burst(o.x,o.y);o.dead=true}});
  game.hazards.forEach(o=>{o.y+=o.s*dt*.06;o.rot+=dt*.002;if(Math.hypot(o.x-game.player,o.y-py)<o.r+13){game.time=Math.max(0,game.time-2);burst(o.x,o.y,"#91a4b3");o.dead=true}});
  game.orbs=game.orbs.filter(o=>!o.dead&&o.y<h+20);game.hazards=game.hazards.filter(o=>!o.dead&&o.y<h+20);
  game.particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life-=dt*.002});game.particles=game.particles.filter(p=>p.life>0);
  game.time-=dt/1000;
  scoreEl.textContent=String(game.score).padStart(3,"0");timeEl.textContent=String(Math.ceil(game.time)).padStart(2,"0");levelEl.textContent=String(1+Math.floor(game.score/100)).padStart(2,"0");
  if(game.time<=0)endGame();
}
function gameLoop(now) {
  if(!game.active||game.paused)return;
  const dt=Math.min(40,now-game.last||16);game.last=now;updateGame(dt);drawGame();
  if(game.active)game.raf=requestAnimationFrame(gameLoop);
}
function startGame() {
  cancelAnimationFrame(game.raf);game={...game,active:true,paused:false,score:0,time:30,player:(gameCanvas.clientWidth||900)/2,orbs:[],hazards:[],particles:[],last:performance.now(),spawn:0};
  overlay.classList.add("hidden");pauseBtn.disabled=false;pauseBtn.textContent="PAUSEⅡ";drawGame();game.raf=requestAnimationFrame(gameLoop);
}
function endGame() {
  game.active=false;cancelAnimationFrame(game.raf);pauseBtn.disabled=true;
  if(game.score>game.best){game.best=game.score;bestEl.textContent=game.best;try{localStorage.setItem("technoraChromeBest",game.best)}catch{}}
  $("#gameTitle").innerHTML=`MISSION<br><span>COMPLETE.</span>`;
  $("#gameDescription").textContent=`You collected ${game.score} energy points. Want another run?`;
  startBtn.textContent="PLAY AGAIN ↗";overlay.classList.remove("hidden");drawGame();
}
startBtn?.addEventListener("click",startGame);
pauseBtn?.addEventListener("click",()=>{if(!game.active)return;game.paused=!game.paused;if(game.paused){cancelAnimationFrame(game.raf);pauseBtn.textContent="RESUME ▶"}else{game.last=performance.now();pauseBtn.textContent="PAUSEⅡ";game.raf=requestAnimationFrame(gameLoop)}});
window.addEventListener("keydown",e=>{game.keys[e.key]=true;if(["ArrowLeft","ArrowRight"," "].includes(e.key)&&$("#game").contains(document.activeElement))e.preventDefault()});
window.addEventListener("keyup",e=>game.keys[e.key]=false);
let draggingGame=false;
gameCanvas?.addEventListener("pointerdown",e=>{draggingGame=true;gameCanvas.setPointerCapture(e.pointerId);movePlayer(e)});
gameCanvas?.addEventListener("pointermove",e=>{if(draggingGame)movePlayer(e)});
gameCanvas?.addEventListener("pointerup",()=>draggingGame=false);
gameCanvas?.addEventListener("pointercancel",()=>draggingGame=false);
function movePlayer(e){const r=gameCanvas.getBoundingClientRect();game.player=(e.clientX-r.left)/r.width*(gameCanvas.clientWidth||900)}

/* ---------- Preview registration form ---------- */
$("#registrationForm")?.addEventListener("submit",e=>{e.preventDefault();$("#formMessage").textContent="Thank you! This preview has validated your details, but no information has been sent or stored.";$("#formMessage").style.color="#b9d8ec";});

/* ---------- Farewell gate ---------- */
const exitScreen=$("#exitScreen"), goodbyeButton=$("#goodbyeButton"), returnButton=$("#returnButton");
goodbyeButton?.addEventListener("click",()=>{
  exitScreen.classList.add("active");
  exitScreen.setAttribute("aria-hidden","false");
  heroUniverse?.setActive(false);
  exitUniverse?.setActive(true);
  document.body.classList.add("locked");
});
returnButton?.addEventListener("click",()=>{
  exitScreen.classList.remove("active");
  exitScreen.setAttribute("aria-hidden","true");
  exitUniverse?.setActive(false);
  heroUniverse?.setActive(true);
  document.body.classList.remove("locked");
  window.scrollTo({top:0,behavior:"smooth"});
});
window.addEventListener("beforeunload",()=>{/* Browsers do not allow a reliable farewell animation after a tab closes. */});
drawGame();
