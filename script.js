import * as THREE from "three";

const canvas = document.querySelector("#world");
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050914, 0.012);
const camera = new THREE.PerspectiveCamera(52, innerWidth/innerHeight, .1, 900);
camera.position.set(0, 5, 22);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

scene.add(new THREE.HemisphereLight(0x9bbdff,0x080914,1.5));
const key = new THREE.DirectionalLight(0xe4f2ff,3.2); key.position.set(-8,14,10); scene.add(key);
const cyanLight = new THREE.PointLight(0x32cfff,65,90); cyanLight.position.set(-8,4,2); scene.add(cyanLight);
const purpleLight = new THREE.PointLight(0x8c4dff,55,90); purpleLight.position.set(9,3,-4); scene.add(purpleLight);
const goldLight = new THREE.PointLight(0xffc879,30,55); goldLight.position.set(0,2,12); scene.add(goldLight);

const starGeo = new THREE.BufferGeometry();
const starPositions = [];
for(let i=0;i<2200;i++){starPositions.push((Math.random()-.5)*260,Math.random()*100-12,-Math.random()*260);}
starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPositions,3));
const stars = new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xd7e8ff,size:.16,transparent:true,opacity:.88}));
scene.add(stars);

const city = new THREE.Group(); scene.add(city);
const buildings=[];
const chrome = new THREE.MeshPhysicalMaterial({color:0x9fb8d1,metalness:1,roughness:.17,clearcoat:1,clearcoatRoughness:.08});
const darkGlass = new THREE.MeshPhysicalMaterial({color:0x08162a,metalness:.72,roughness:.16,transmission:.08,clearcoat:1});
const glowBlue = new THREE.MeshBasicMaterial({color:0x48dfff});
const glowPurple = new THREE.MeshBasicMaterial({color:0x9c68ff});
for(let i=0;i<44;i++){
  const side=i%2===0?-1:1, x=side*(8+Math.random()*30), z=-15-Math.random()*100;
  const h=5+Math.random()*26, w=2+Math.random()*4, d=2+Math.random()*5;
  const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),Math.random()>.25?darkGlass:chrome);
  body.position.y=h/2;g.add(body);
  const edge=new THREE.Mesh(new THREE.BoxGeometry(w+.04,.08,d+.04),Math.random()>.5?glowBlue:glowPurple);
  edge.position.y=h*.72;g.add(edge);
  for(let j=0;j<4;j++){const strip=new THREE.Mesh(new THREE.BoxGeometry(.035,h*.65,.04),j%2?glowBlue:glowPurple);strip.position.set((j-1.5)*w*.22,h*.5,d/2+.025);g.add(strip);}
  g.position.set(x,0,z);city.add(g);buildings.push(g);
}
const floorMat=new THREE.MeshStandardMaterial({color:0x050a15,metalness:.75,roughness:.3});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(180,260),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.12,-65);city.add(floor);
const grid=new THREE.GridHelper(180,70,0x2b8cbd,0x172947);grid.position.set(0,-.08,-65);city.add(grid);

function makeCar(){
 const car=new THREE.Group();
 const bodyMat=new THREE.MeshPhysicalMaterial({color:0x9ea9b8,metalness:1,roughness:.12,clearcoat:1,clearcoatRoughness:.04});
 const glass=new THREE.MeshPhysicalMaterial({color:0x071322,metalness:.55,roughness:.08,transmission:.25,transparent:true,opacity:.92});
 const base=new THREE.Mesh(new THREE.BoxGeometry(5.8,.75,2.6),bodyMat);base.position.y=.9;car.add(base);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(2.1,.35,2.5),bodyMat);hood.position.set(1.65,1.3,0);car.add(hood);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.65,.95,2.1),glass);cabin.position.set(-.55,1.65,0);car.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(2.25,.13,2.15),bodyMat);roof.position.set(-.55,2.15,0);car.add(roof);
 const front=new THREE.Mesh(new THREE.BoxGeometry(.12,.22,2.2),new THREE.MeshBasicMaterial({color:0x9feaff}));front.position.set(2.92,1.02,0);car.add(front);
 const rear=new THREE.Mesh(new THREE.BoxGeometry(.12,.18,2.2),new THREE.MeshBasicMaterial({color:0xff315d}));rear.position.set(-2.92,1.02,0);car.add(rear);
 for(const x of [-1.85,1.85])for(const z of [-1.36,1.36]){
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.34,32),new THREE.MeshStandardMaterial({color:0x08090d,roughness:.85}));
  tire.rotation.x=Math.PI/2;tire.position.set(x,.63,z);car.add(tire);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.36,24),chrome);rim.rotation.x=Math.PI/2;rim.position.copy(tire.position);car.add(rim);
 }
 const under=new THREE.PointLight(0x3acfff,18,9);under.position.set(0,.1,0);car.add(under);
 car.position.set(0,-.3,10);car.rotation.y=-.08;return car;
}
const car=makeCar();scene.add(car);

const portal=new THREE.Group();scene.add(portal);portal.position.set(0,5,-22);
const ringMat=new THREE.MeshPhysicalMaterial({color:0x9defff,metalness:.8,roughness:.12,emissive:0x1266aa,emissiveIntensity:1.5});
for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(5.2+i*.48,.09,12,160),i===1?new THREE.MeshPhysicalMaterial({color:0xc6a4ff,metalness:.9,roughness:.1,emissive:0x5b27ff,emissiveIntensity:1.8}):ringMat);ring.rotation.y=.2+i*.35;portal.add(ring);}
const portalCore=new THREE.Mesh(new THREE.CircleGeometry(4.8,80),new THREE.MeshBasicMaterial({color:0x152d65,transparent:true,opacity:.58,side:THREE.DoubleSide}));portal.add(portalCore);

let mode="arrival", transition=0, pointerX=0,pointerY=0, targetX=0,targetY=0;
addEventListener("pointermove",e=>{targetX=(e.clientX/innerWidth-.5)*1.2;targetY=(e.clientY/innerHeight-.5)*.45;});
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const t=clock.getElapsedTime();
 pointerX+=(targetX-pointerX)*.025;pointerY+=(targetY-pointerY)*.025;
 stars.rotation.y=t*.003;stars.position.y=Math.sin(t*.15)*.7;
 portal.rotation.z=Math.sin(t*.35)*.04;
 portal.children.forEach((o,i)=>{if(o.isMesh&&o.geometry.type==="TorusGeometry")o.rotation.z=t*(i%2?.08:-.06);});
 buildings.forEach((b,i)=>{b.position.y=Math.sin(t*.45+i)*.035;});
 if(mode==="arrival"){
   camera.position.x+=(pointerX*1.5-camera.position.x)*.018;
   camera.position.y+=(5+pointerY-camera.position.y)*.018;
   camera.lookAt(0,2,-14);
   car.position.y=-.3+Math.sin(t*1.3)*.08;
   car.rotation.y=-.08+Math.sin(t*.35)*.025;
   portal.scale.setScalar(.72+Math.sin(t*.8)*.025);
 }else{
   camera.position.x+=(pointerX*2.5-camera.position.x)*.018;
   camera.position.y+=(7+pointerY*2-camera.position.y)*.018;
   camera.lookAt(0,4,-25);
   car.visible=false;
   portal.scale.setScalar(1.05+Math.sin(t*.8)*.025);
 }
 if(transition>0){transition=Math.max(0,transition-.018);camera.position.z-=.35;camera.position.y+=.02;}
 renderer.render(scene,camera);
}
animate();

const arrival=document.querySelector("#arrival"),cityScreen=document.querySelector("#city");
const driveBtn=document.querySelector("#driveBtn");
function enterCity(){
 if(mode!=="arrival")return;mode="transition";transition=1;
 driveBtn.disabled=true;driveBtn.innerHTML="<span class='action-icon'>✦</span><span><b>ENTERING THE GATE</b><small>WELCOME TO TECHNORA</small></span>";
 const overlay=document.createElement("div");overlay.className="warp-flash";document.body.appendChild(overlay);
 setTimeout(()=>{arrival.classList.remove("active");cityScreen.classList.add("active");mode="city";car.visible=false;camera.position.set(0,8,24);camera.lookAt(0,4,-25);driveBtn.disabled=false;overlay.remove();},1450);
}
driveBtn.addEventListener("click",enterCity);
document.querySelector("#brandHome").addEventListener("click",e=>{e.preventDefault();arrival.classList.add("active");cityScreen.classList.remove("active");mode="arrival";car.visible=true;camera.position.set(0,5,22);});

const eventData=[
 ["VR HORROR ROOM","Enter the world of immersive horror!"],
 ["ESCAPE ROOM","Decode clues and escape before time runs out."],
 ["HACKATHON · 24 HOURS","Solve real-world challenges with your coding skills."],
 ["TREASURE HUNT","Solve puzzles and find hidden treasures."],
 ["PAPER PRESENTATION","Showcase your research and ideas."],
 ["EXHIBITION","Code your dreams, innovate your future."],
 ["REEL MAKING","Showcase your creativity through short-form video."],
 ["QUIZ","Test your knowledge and win exciting prizes."],
 ["GAME CENTER","Level up your skills, challenge your rivals, and play for glory!"],
 ["FIFA TOURNEY","Feel the passion, play the game, rule the pitch."],
 ["E-FOOTBALL TOURNEY","Kick off your skills, dominate the pitch, and rewrite the game."],
 ["PUBG TOURNEY","Gear up, drop in, and battle for glory!"]
];
const modal=document.querySelector("#infoModal"),modalTitle=document.querySelector("#modalTitle"),modalBody=document.querySelector("#modalBody"),modalEyebrow=document.querySelector("#modalEyebrow");
function openModal(title,eyebrow,html){modalTitle.textContent=title;modalEyebrow.textContent=eyebrow;modalBody.innerHTML=html;modal.classList.add("open");modal.setAttribute("aria-hidden","false");}
function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");}
document.querySelector("#modalClose").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
document.querySelectorAll(".portal-card").forEach(btn=>btn.addEventListener("click",()=>{
 const dest=btn.dataset.destination;
 if(dest==="events"){
  openModal("EXPLORE THE EVENTS","EVENT DISTRICT",`<div class="event-list">${eventData.map(([n,d])=>`<div class="event-item"><b>${n}</b><span>${d}</span></div>`).join("")}</div>`);
 }else if(dest==="game"){closeModal();gameOverlay.classList.add("open");gameOverlay.setAttribute("aria-hidden","false");}
 else if(dest==="schedule"){openModal("FEST SCHEDULE","INFORMATION HUB",`<div class="info-copy"><p>The official event schedule will be published here once confirmed by the organisers.</p><p><b>TECHNORA 4.0 · NATIONAL TECH FEST 2027</b><br>SAFI Institute of Advanced Study<br>Vazhayoor, Malappuram, Kerala</p></div>`);}
 else if(dest==="about"){openModal("BEYOND BOUNDARIES","ABOUT TECHNORA",`<div class="info-copy"><p>TECHNORA 4.0 is a national-level tech fest organised by the Department of Computer Science and Artificial Intelligence and the Department of Computer Applications at SAFI Institute of Advanced Study.</p><p>Building on the legacy described in the event material, TECHNORA brings together technology, creativity, innovation and competition through technical events, gaming, presentations and interactive experiences.</p><p><b>EXPLORE. INNOVATE. EVOLVE.</b></p></div>`);}
 else if(dest==="register"){openModal("JOIN THE EXPERIENCE","REGISTRATION",`<div class="info-copy"><p>Registration details and official links will be added when released by the organisers.</p><p>Please follow the official TECHNORA announcements for confirmed registration instructions, fees and deadlines.</p></div>`);}
}));

const soundToggle=document.querySelector("#soundToggle");soundToggle.addEventListener("click",()=>{const b=soundToggle.querySelector("b");b.textContent=b.textContent==="OFF"?"ON":"OFF";});
// Small self-contained arcade game
const gameOverlay=document.querySelector("#gameOverlay"),gameCanvas=document.querySelector("#gameCanvas"),ctx=gameCanvas.getContext("2d");
const scoreEl=document.querySelector("#score"),bestEl=document.querySelector("#best"),timeEl=document.querySelector("#time");
let running=false,score=0,timeLeft=30,playerX=360,orbs=[],hazards=[],lastSpawn=0,lastFrame=0,raf=0;
let best=Number(localStorage.getItem("technoraOrbitBest")||0);bestEl.textContent=best;
function resetGame(){running=false;cancelAnimationFrame(raf);score=0;timeLeft=30;playerX=360;orbs=[];hazards=[];lastSpawn=0;scoreEl.textContent=0;timeEl.textContent=30;drawGame();}
function drawGame(){
 const w=gameCanvas.width,h=gameCanvas.height;ctx.clearRect(0,0,w,h);
 const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,"#071b36");grad.addColorStop(1,"#030711");ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle="rgba(80,180,255,.14)";ctx.lineWidth=1;
 for(let x=0;x<w;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
 for(let y=0;y<h;y+=35){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
 for(let i=0;i<45;i++){ctx.fillStyle="rgba(210,235,255,.5)";ctx.fillRect((i*137)%w,(i*71)%h,2,2);}
 orbs.forEach(o=>{ctx.beginPath();ctx.fillStyle="#7cf4ff";ctx.shadowColor="#43dfff";ctx.shadowBlur=18;ctx.arc(o.x,o.y,o.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});
 hazards.forEach(o=>{ctx.beginPath();ctx.fillStyle="#ff557d";ctx.shadowColor="#ff315d";ctx.shadowBlur=18;ctx.moveTo(o.x,o.y-o.r);ctx.lineTo(o.x+o.r,o.y+o.r);ctx.lineTo(o.x-o.r,o.y+o.r);ctx.closePath();ctx.fill();ctx.shadowBlur=0;});
 ctx.save();ctx.translate(playerX,350);ctx.shadowColor="#68eaff";ctx.shadowBlur=24;ctx.fillStyle="#dffaff";ctx.beginPath();ctx.moveTo(0,-25);ctx.lineTo(19,20);ctx.lineTo(0,12);ctx.lineTo(-19,20);ctx.closePath();ctx.fill();ctx.restore();
 if(!running){ctx.fillStyle="rgba(2,6,15,.56)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#eaf7ff";ctx.textAlign="center";ctx.font="bold 24px Arial";ctx.fillText("READY FOR ORBIT RUN?",w/2,h/2-8);ctx.font="14px Arial";ctx.fillStyle="#9eddf0";ctx.fillText("Press START GAME",w/2,h/2+22);}
}
function spawn(){if(Math.random()>.42)orbs.push({x:35+Math.random()*650,y:-10,r:8});else hazards.push({x:35+Math.random()*650,y:-10,r:13});}
function gameLoop(ts){
 if(!running)return;const dt=Math.min((ts-lastFrame)/1000,.04);lastFrame=ts;lastSpawn+=dt;
 if(lastSpawn>.48){spawn();lastSpawn=0;}
 [...orbs].forEach(o=>{o.y+=190*dt;if(Math.hypot(o.x-playerX,o.y-350)<24){score+=10;orbs.splice(orbs.indexOf(o),1);scoreEl.textContent=score;}else if(o.y>440)orbs.splice(orbs.indexOf(o),1);});
 [...hazards].forEach(o=>{o.y+=230*dt;if(Math.hypot(o.x-playerX,o.y-350)<25){running=false;}else if(o.y>440)hazards.splice(hazards.indexOf(o),1);});
 timeLeft-=dt;timeEl.textContent=Math.max(0,Math.ceil(timeLeft));
 if(timeLeft<=0)running=false;
 drawGame();
 if(!running){if(score>best){best=score;localStorage.setItem("technoraOrbitBest",best);bestEl.textContent=best;}ctx.fillStyle="rgba(2,6,15,.72)";ctx.fillRect(0,0,720,420);ctx.textAlign="center";ctx.fillStyle="#fff";ctx.font="bold 30px Arial";ctx.fillText(timeLeft<=0?"RUN COMPLETE":"CRAFT DAMAGED",360,190);ctx.font="18px Arial";ctx.fillStyle="#8feaff";ctx.fillText("SCORE  "+score,360,225);return;}
 raf=requestAnimationFrame(gameLoop);
}
function startGame(){resetGame();running=true;lastFrame=performance.now();raf=requestAnimationFrame(gameLoop);}
document.querySelector("#gameStart").addEventListener("click",startGame);
document.querySelector("#gameAgain").addEventListener("click",startGame);
document.querySelector("#gameClose").addEventListener("click",()=>{running=false;cancelAnimationFrame(raf);gameOverlay.classList.remove("open");gameOverlay.setAttribute("aria-hidden","true");});
function movePlayer(clientX){const r=gameCanvas.getBoundingClientRect();playerX=Math.max(22,Math.min(698,(clientX-r.left)/r.width*720));if(!running)drawGame();}
gameCanvas.addEventListener("pointerdown",e=>{gameCanvas.setPointerCapture(e.pointerId);movePlayer(e.clientX);});
gameCanvas.addEventListener("pointermove",e=>{if(e.buttons||e.pointerType==="touch")movePlayer(e.clientX);});
addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key.toLowerCase()==="a")playerX=Math.max(22,playerX-24);if(e.key==="ArrowRight"||e.key.toLowerCase()==="d")playerX=Math.min(698,playerX+24);});
drawGame();
