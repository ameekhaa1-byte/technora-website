import * as THREE from "three";

const $ = (s) => document.querySelector(s);
const progress = $("#progressBar");
const menu = $("#menu");
$("#menuButton").addEventListener("click", () => menu.classList.toggle("open"));
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => menu.classList.remove("open")));

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let scrollY = 0, targetScroll = 0;
addEventListener("scroll", () => {
  targetScroll = scrollY = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${max ? scrollY / max * 100 : 0}%`;
}, {passive:true});

/* One shared WebGL scene: scroll moves the camera through a continuous universe. */
const canvas = $("#universe");
let renderer, scene, camera, starField, portal, planet, rings = [], shards = [];
try {
  renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1 : 1.35));
  renderer.setSize(innerWidth,innerHeight,false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,250);
  camera.position.set(0,0,13);
  scene.add(new THREE.AmbientLight(0x9fc8e8,1.4));
  const key = new THREE.PointLight(0x65caff,100,90); key.position.set(-5,5,10); scene.add(key);
  const warm = new THREE.PointLight(0xd6b982,70,70); warm.position.set(6,-4,-20); scene.add(warm);

  const starGeo = new THREE.BufferGeometry(), starCount = innerWidth < 700 ? 850 : 1600;
  const pos = new Float32Array(starCount*3);
  for(let i=0;i<starCount;i++){pos[i*3]=(Math.random()-.5)*90;pos[i*3+1]=(Math.random()-.5)*65;pos[i*3+2]=-Math.random()*105+15;}
  starGeo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  starField = new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xc6e8ff,size:.055,transparent:true,opacity:.85}));
  scene.add(starField);

  const chrome = new THREE.MeshStandardMaterial({color:0x9db7c9,metalness:.95,roughness:.19});
  const blue = new THREE.MeshStandardMaterial({color:0x258ac4,metalness:.8,roughness:.2,emissive:0x06233d,emissiveIntensity:.7});
  const gold = new THREE.MeshStandardMaterial({color:0xbca274,metalness:.9,roughness:.24});
  portal = new THREE.Group(); portal.position.set(0,-1,-7);
  for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(3.2-i*.32,.045-i*.006,8,120),i%2?blue:chrome);m.rotation.z=i*.2;portal.add(m);rings.push(m);}
  const core = new THREE.Mesh(new THREE.CircleGeometry(2.55,64),new THREE.MeshBasicMaterial({color:0x071b2c,transparent:true,opacity:.86}));
  portal.add(core); scene.add(portal);
  planet = new THREE.Mesh(new THREE.IcosahedronGeometry(2.3,3),new THREE.MeshStandardMaterial({color:0x526a7d,metalness:.8,roughness:.38}));
  planet.position.set(5,1,-31);scene.add(planet);
  const planetRing = new THREE.Mesh(new THREE.TorusGeometry(3.4,.035,8,120),gold);planetRing.position.copy(planet.position);planetRing.rotation.set(1.1,.2,.3);scene.add(planetRing);
  for(let i=0;i<22;i++){const geo=i%2?new THREE.OctahedronGeometry(.25+Math.random()*.5):new THREE.BoxGeometry(.4,.4,.4);const mesh=new THREE.Mesh(geo,i%3?chrome:gold);mesh.position.set((Math.random()-.5)*18,(Math.random()-.5)*12,-12-Math.random()*55);mesh.userData.phase=Math.random()*6;scene.add(mesh);shards.push(mesh);}
} catch(e){ console.warn("3D scene unavailable; CSS background remains active.",e); }

function resize(){if(!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1:1.35));renderer.setSize(innerWidth,innerHeight,false);}
addEventListener("resize",resize);
let pointerX=0,pointerY=0;
addEventListener("pointermove",e=>{pointerX=(e.clientX/innerWidth-.5)*2;pointerY=(e.clientY/innerHeight-.5)*2;},{passive:true});
let last=0;
function animate(now){
  requestAnimationFrame(animate);
  if(!renderer)return;
  const t=now*.001;
  const max=document.documentElement.scrollHeight-innerHeight;
  const p=max?scrollY/max:0;
  /* The camera continuously travels through the 3D world as the page scrolls. */
  const travel=p*43;
  camera.position.z=13-travel;
  camera.position.x+=(pointerX*1.0-camera.position.x*.0)*.025;
  camera.position.y+=(-pointerY*.65-camera.position.y*.0)*.025;
  camera.lookAt(pointerX*.45,-pointerY*.3,-travel-8);
  portal.rotation.z=t*.12; portal.rotation.y=Math.sin(t*.3)*.12;
  portal.scale.setScalar(1+Math.sin(t*1.4)*.025);
  planet.rotation.y=t*.12; planet.rotation.x=t*.04;
  rings.forEach((r,i)=>{r.rotation.z+=.001*(i%2?1:-1);});
  shards.forEach((o,i)=>{o.rotation.x=t*.18+o.userData.phase;o.rotation.y=t*.25+o.userData.phase;o.position.y+=Math.sin(t+o.userData.phase)*.0015;});
  starField.rotation.z=t*.002;
  renderer.render(scene,camera);
}
if(!reduced) requestAnimationFrame(animate); else if(renderer) renderer.render(scene,camera);

/* Reveal dimension cards with a restrained scroll entrance. */
const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add("in-view");}
}),{threshold:.15});
document.querySelectorAll(".dimension-card,.world-copy,.dimension-heading,.game-copy,.schedule-copy,.register-copy").forEach(el=>observer.observe(el));

/* Small touch-friendly arcade challenge. */
const board=$("#gameBoard"), player=$("#player"), scoreEl=$("#score"), bestEl=$("#best"), timeEl=$("#time"), message=$("#gameMessage");
let running=false,score=0,time=30,playerX=50,objects=[],spawnTimer=0,lastTime=0,raf=0;
let best=Number(localStorage.getItem("technoraBest")||0);bestEl.textContent=String(best).padStart(3,"0");
function updatePlayer(){player.style.left=playerX+"%";}
function clearGame(){objects.forEach(o=>o.el.remove());objects=[];}
function endGame(){running=false;cancelAnimationFrame(raf);message.hidden=false;message.textContent=`SIMULATION ENDED · SCORE ${score} · TAP RESTART`;if(score>best){best=score;localStorage.setItem("technoraBest",best);bestEl.textContent=String(best).padStart(3,"0");}}
function spawn(){const hazard=Math.random()<.34,el=document.createElement("i");el.className="game-object"+(hazard?" hazard":"");el.style.left=(5+Math.random()*90)+"%";el.style.top="-20px";board.append(el);objects.push({el,y:-20,x:parseFloat(el.style.left),hazard});}
function loop(ts){if(!running)return;const dt=Math.min((ts-lastTime)/1000,.04);lastTime=ts;time-=dt;spawnTimer+=dt;if(spawnTimer>.55){spawn();spawnTimer=0;}objects.forEach(o=>{o.y+=dt*175;o.el.style.top=o.y+"px";if(o.y>board.clientHeight+30)o.removeMe=true;const px=playerX/100*board.clientWidth,ox=o.x/100*board.clientWidth;if(Math.abs(px-ox)<23&&o.y>board.clientHeight*.76&&o.y<board.clientHeight*.9){if(o.hazard){endGame();}else{score+=10;scoreEl.textContent=String(score).padStart(3,"0");o.removeMe=true;}}});objects=objects.filter(o=>{if(o.removeMe){o.el.remove();return false;}return true;});timeEl.textContent=String(Math.max(0,Math.ceil(time)));if(time<=0){endGame();return;}raf=requestAnimationFrame(loop);}
function start(){cancelAnimationFrame(raf);clearGame();score=0;time=30;playerX=50;scoreEl.textContent="000";timeEl.textContent="30";updatePlayer();message.hidden=true;running=true;lastTime=performance.now();raf=requestAnimationFrame(loop);}
$("#startGame").addEventListener("click",start);
function move(e){if(!running)return;const r=board.getBoundingClientRect();playerX=Math.max(5,Math.min(95,(e.clientX-r.left)/r.width*100));updatePlayer();}
board.addEventListener("pointerdown",e=>{board.setPointerCapture?.(e.pointerId);move(e);});
board.addEventListener("pointermove",e=>{if(e.buttons||e.pointerType==="touch")move(e);});
addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key.toLowerCase()==="a"){playerX=Math.max(5,playerX-5);updatePlayer();}if(e.key==="ArrowRight"||e.key.toLowerCase()==="d"){playerX=Math.min(95,playerX+5);updatePlayer();}});
