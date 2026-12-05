import * as THREE from 'three';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';

const $=s=>document.querySelector(s), isMobile=matchMedia('(max-width:700px)').matches;
const canvas=$('#scene');
let scene,camera,renderer,clock,raycaster,pointer,stars=[],shooting=[],cityObjects=[],portals=[],car,gate,titleGroup;
let state='intro',active=null,started=false,sound=false,audioCtx=null;
let pointerDown=null,dragged=false,lookX=0,lookY=0,targetX=0,targetY=0,transition=null;
const destinations=[
 {name:'EVENTS',desc:'Enter the arena of ideas, skills and competition. Discover technical challenges, creative showcases and experiences created for curious minds.',color:0x76ddff,position:[-7,1,-10],items:[['TECHNICAL EVENTS','CHALLENGE YOUR SKILLS'],['CREATIVE EVENTS','EXPLORE NEW IDEAS'],['WORKSHOPS','LEARN BY DOING']]},
 {name:'SCHEDULE',desc:'Plan your journey through TECHNORA 4.0. Official timings and session details will be published by the organisers.',color:0xe6c68d,position:[-3,3,-17],items:[['OPENING CEREMONY','COMING SOON'],['EVENT SESSIONS','COMING SOON'],['GRAND FINALE','COMING SOON']]},
 {name:'ABOUT TECHNORA',desc:'A national-level technology festival at SAFI Institute of Advanced Study, Kozhikode — bringing curious minds together to explore, innovate and evolve.',color:0xb7a0ff,position:[4,2,-16],items:[['HOST','SAFI INSTITUTE OF ADVANCED STUDY'],['LOCATION','KOZHIKODE · KERALA'],['EDITION','TECHNORA 4.0']]},
 {name:'PLAY ZONE',desc:'A new dimension of arcade challenges and interactive experiences. The gaming zone details will be announced soon.',color:0xff91bd,position:[8,0,-9],items:[['EXPERIENCE','ARCADE CHALLENGES'],['STATUS','COMING SOON']]},
 {name:'REGISTER',desc:'Your journey starts here. Official registration details and participation instructions will be announced by the organisers.',color:0x8be0c4,position:[1,-2,-23],items:[['REGISTRATION','DETAILS TO BE ANNOUNCED'],['PARTICIPATION','OPENING SOON']]}
];
const material=(color,metalness=.8,roughness=.22,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:.45});
function notify(s){let el=$('#message');el.textContent=s;el.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.classList.remove('show'),2300)}
function tone(freq=420){if(!sound)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.connect(g);g.connect(audioCtx.destination);o.frequency.value=freq;g.gain.setValueAtTime(.035,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.22);o.start();o.stop(audioCtx.currentTime+.23)}catch{}}
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x101b35);scene.fog=new THREE.FogExp2(0x10172b,.006);
 camera=new THREE.PerspectiveCamera(57,innerWidth/innerHeight,.1,400);camera.position.set(0,4,24);
 renderer=new THREE.WebGLRenderer({canvas,antialias:!isMobile,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,isMobile?1.35:1.8));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 clock=new THREE.Clock();raycaster=new THREE.Raycaster();pointer=new THREE.Vector2();
 scene.add(new THREE.HemisphereLight(0xb7d9ff,0x17132c,2.1));
 const key=new THREE.DirectionalLight(0xffe6bd,2.5);key.position.set(-10,15,10);scene.add(key);
 const blue=new THREE.PointLight(0x50caff,220,100);blue.position.set(-8,7,-8);scene.add(blue);
 const purple=new THREE.PointLight(0x8b63ff,180,90);purple.position.set(9,3,-25);scene.add(purple);
 makeSky();makeGround();makeStars();makeTitle();makeCar();makeGate();makeCity();
 addEventListener('resize',resize);
 canvas.addEventListener('pointerdown',e=>{pointerDown={x:e.clientX,y:e.clientY};dragged=false});
 canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);
 $('#start').addEventListener('click',beginJourney);$('#return').addEventListener('click',returnCity);
 $('#sound').addEventListener('click',()=>{sound=!sound;$('#sound').textContent=sound?'SOUND ON':'SOUND OFF';tone(560)});
 $('#brand').addEventListener('click',e=>{e.preventDefault();returnCity()});
 new FontLoader().load('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_bold.typeface.json',font=>{
  const geo=new TextGeometry('TECHNORA',{font,size:1.18,height:.2,bevelEnabled:true,bevelThickness:.045,bevelSize:.025,bevelSegments:4});geo.center();
  const mesh=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color:0xe8f5ff,metalness:1,roughness:.16,clearcoat:1,emissive:0x244a70,emissiveIntensity:.65}));titleGroup.add(mesh);
  const sub=new TextGeometry('4.0',{font,size:.52,height:.12,bevelEnabled:true,bevelThickness:.025,bevelSize:.02,bevelSegments:3});sub.center();
  let sm=new THREE.Mesh(sub,new THREE.MeshPhysicalMaterial({color:0xe9c98c,metalness:.95,roughness:.18,emissive:0x5b3b10,emissiveIntensity:.5}));sm.position.y=-.78;titleGroup.add(sm);
  $('#start').disabled=false;$('#start').textContent='TAP TO START JOURNEY  ↗';
 },undefined,()=>{$('#start').disabled=false;$('#start').textContent='TAP TO START JOURNEY  ↗'});
 animate();
}
function makeSky(){
 const dome=new THREE.Mesh(new THREE.SphereGeometry(170,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{},vertexShader:'varying vec3 vP; void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec3 vP; void main(){float h=normalize(vP).y; vec3 a=vec3(0.025,0.035,0.09);vec3 b=vec3(0.12,0.22,0.39);vec3 c=vec3(0.38,0.22,0.48);float t=smoothstep(-.35,.8,h);vec3 col=mix(a,b,t);col=mix(col,c,smoothstep(.25,.9,h)*.38);gl_FragColor=vec4(col,1.0);}' }));scene.add(dome);
 // Soft coloured horizon clouds, made from translucent layered forms.
 for(let i=0;i<15;i++){let cloud=new THREE.Group();let hue=[0x526c9d,0x78639f,0x8b7d91,0x3e7795][i%4];for(let j=0;j<5;j++){let m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:hue,transparent:true,opacity:.055,depthWrite:false}));m.scale.set(2+Math.random()*3,.35+Math.random()*.6,1);m.position.set(j*1.3-2.6,Math.random()*.6,Math.random()*1.5);cloud.add(m)}cloud.position.set((Math.random()-.5)*70,-4+Math.random()*12,-30-Math.random()*65);scene.add(cloud);cloud.userData.drift=Math.random()*.12}
}
function makeStars(){let n=isMobile?1700:3400,arr=new Float32Array(n*3),col=new Float32Array(n*3),colors=[new THREE.Color(0xb9eaff),new THREE.Color(0xc6aaff),new THREE.Color(0xffdfaa),new THREE.Color(0xffffff)];for(let i=0;i<n;i++){let r=35+Math.random()*115,a=Math.random()*Math.PI*2,p=Math.acos(2*Math.random()-1);arr.set([r*Math.sin(p)*Math.cos(a),r*Math.sin(p)*Math.sin(a),r*Math.cos(p)-35],i*3);let c=colors[Math.floor(Math.random()*4)];col.set([c.r,c.g,c.b],i*3)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));let pts=new THREE.Points(g,new THREE.PointsMaterial({size:isMobile?.12:.16,vertexColors:true,transparent:true,opacity:.95}));scene.add(pts);stars.push(pts);
 for(let i=0;i<9;i++){let line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(-2.4,.8,0)]),new THREE.LineBasicMaterial({color:0xc7eaff,transparent:true,opacity:0}));line.position.set((Math.random()-.5)*65,Math.random()*25+3,-Math.random()*90);line.userData={life:0,wait:Math.random()*5,speed:18+Math.random()*20};scene.add(line);shooting.push(line)}}
function makeGround(){let floor=new THREE.Mesh(new THREE.PlaneGeometry(300,300),new THREE.MeshStandardMaterial({color:0x101a2c,metalness:.75,roughness:.35}));floor.rotation.x=-Math.PI/2;floor.position.y=-4.2;scene.add(floor);let grid=new THREE.GridHelper(260,90,0x4d9ec0,0x253c5b);grid.position.y=-4.17;grid.material.transparent=true;grid.material.opacity=.24;scene.add(grid)}
function makeTitle(){titleGroup=new THREE.Group();titleGroup.position.set(0,3,-7);scene.add(titleGroup)}
function buildCar(){
 let group=new THREE.Group();let body=new THREE.Mesh(new THREE.BoxGeometry(3.9,.58,7.3),new THREE.MeshPhysicalMaterial({color:0xc8d6e4,metalness:1,roughness:.14,clearcoat:1,clearcoatRoughness:.08}));body.position.y=.25;group.add(body);
 let hood=new THREE.Mesh(new THREE.BoxGeometry(3.65,.22,2.2),material(0xe6edf4,1,.12));hood.position.set(0,.62,-2.05);group.add(hood);
 let cabin=new THREE.Mesh(new THREE.BoxGeometry(2.65,1.05,3.0),new THREE.MeshPhysicalMaterial({color:0x142b43,metalness:.8,roughness:.12,transparent:true,opacity:.88,clearcoat:1}));cabin.position.set(0,1.02,.35);group.add(cabin);
 let roof=new THREE.Mesh(new THREE.BoxGeometry(2.55,.13,2.65),material(0x9baec1,1,.13));roof.position.set(0,1.6,.4);group.add(roof);
 let bumper=new THREE.Mesh(new THREE.BoxGeometry(3.7,.2,.25),material(0x6ecfff,1,.18,0x1c83bb));bumper.position.set(0,.22,-3.68);group.add(bumper);
 let rear=new THREE.Mesh(new THREE.BoxGeometry(3.7,.2,.25),material(0xe0b879,1,.2,0x9c531b));rear.position.set(0,.22,3.68);group.add(rear);
 for(let x of [-1.95,1.95])for(let z of [-2.35,2.35]){let wheel=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,.32,24),material(0x151b25,.5,.35));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.0,z);group.add(wheel);let hub=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,.34,20),material(0xb7d4e9,1,.15));hub.rotation.z=Math.PI/2;hub.position.set(x,.0,z);group.add(hub)}
 for(let x of [-1.25,1.25]){let lamp=new THREE.Mesh(new THREE.BoxGeometry(.75,.15,.08),new THREE.MeshBasicMaterial({color:0x9eeaff}));lamp.position.set(x,.45,-3.7);group.add(lamp)}
 let under=new THREE.PointLight(0x53caff,12,10);under.position.set(0,-.2,0);group.add(under);return group
}
function makeCar(){car=buildCar();car.position.set(0,-3.3,9);car.rotation.y=Math.PI;scene.add(car)}
function makeGate(){gate=new THREE.Group();gate.position.set(0,1,-34);scene.add(gate);let ring=new THREE.Mesh(new THREE.TorusGeometry(6,.42,24,120),new THREE.MeshPhysicalMaterial({color:0xb5d7ed,metalness:1,roughness:.12,emissive:0x247ac5,emissiveIntensity:.7,clearcoat:1}));gate.add(ring);let inner=new THREE.Mesh(new THREE.TorusGeometry(5.4,.12,12,100),new THREE.MeshBasicMaterial({color:0x9b7bff}));gate.add(inner);let disk=new THREE.Mesh(new THREE.CircleGeometry(5.35,64),new THREE.MeshBasicMaterial({color:0x273c83,transparent:true,opacity:.5,side:THREE.DoubleSide}));gate.add(disk);for(let i=0;i<3;i++){let r=new THREE.Mesh(new THREE.TorusGeometry(6.8+i*.55,.035,8,120),new THREE.MeshBasicMaterial({color:i===1?0xe8c68b:0x71d8ff,transparent:true,opacity:.7}));r.rotation.y=i*.25;gate.add(r)}let light=new THREE.PointLight(0x67cfff,150,30);gate.add(light)}
function makeCity(){
 // A distant skyline of reflective towers creates the city silhouette.
 const palette=[0x8da8c0,0x6e82a5,0xb4a0d5,0xc8b78f];
 for(let i=0;i<46;i++){let h=3+Math.random()*15,w=1+Math.random()*2.4,d=1+Math.random()*2.5;let x=(Math.random()-.5)*65,z=-25-Math.random()*45;let mat=new THREE.MeshPhysicalMaterial({color:palette[i%4],metalness:.92,roughness:.19,transparent:true,opacity:.85,clearcoat:1});let b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.position.set(x,-4.2+h/2,z);scene.add(b);cityObjects.push(b);let edges=new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry),new THREE.LineBasicMaterial({color:i%3===0?0x6fdfff:0x9d8aff,transparent:true,opacity:.32}));edges.position.copy(b.position);scene.add(edges);for(let k=0;k<Math.floor(h/2);k++){let win=new THREE.Mesh(new THREE.BoxGeometry(w*.7,.035,.025),new THREE.MeshBasicMaterial({color:i%2?0x6fcfff:0xe7c98e,transparent:true,opacity:.55}));win.position.set(x,-4.2+k*1.8+1,z+d/2+.02);scene.add(win)}}
 // A luminous boulevard and chrome arches.
 let road=new THREE.Mesh(new THREE.PlaneGeometry(18,100),new THREE.MeshStandardMaterial({color:0x101c2b,metalness:.8,roughness:.26}));road.rotation.x=-Math.PI/2;road.position.set(0,-4.12,-42);scene.add(road);
 for(let z=-15;z>-75;z-=10){let arch=new THREE.Mesh(new THREE.TorusGeometry(9,.13,10,80,Math.PI),material(0x8bbad3,1,.17,0x1e77a8));arch.rotation.z=Math.PI;arch.position.set(0,-3.9,z);scene.add(arch)}
 destinations.forEach((d,i)=>makePortal(d,i));
}
function makePortal(d,i){let group=new THREE.Group();group.position.set(...d.position);group.userData.dest=d;let color=new THREE.Color(d.color);
 let base=new THREE.Mesh(new THREE.CylinderGeometry(1.7,2.05,.28,48),material(0x7f93a9,1,.2));base.position.y=-1.7;group.add(base);
 let ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,.105,16,90),new THREE.MeshPhysicalMaterial({color,metalness:1,roughness:.13,emissive:color,emissiveIntensity:.6,clearcoat:1}));group.add(ring);
 let inner=new THREE.Mesh(new THREE.TorusGeometry(1.52,.025,8,90),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8}));inner.rotation.set(.45,.2,0);group.add(inner);
 let core=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,1),new THREE.MeshPhysicalMaterial({color:color.clone().multiplyScalar(.5),metalness:.8,roughness:.15,emissive:color,emissiveIntensity:.35,transparent:true,opacity:.9}));group.add(core);
 let glow=new THREE.Mesh(new THREE.SphereGeometry(1.85,20,16),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.055,side:THREE.BackSide}));group.add(glow);
 let hit=new THREE.Mesh(new THREE.SphereGeometry(2.05,18,14),new THREE.MeshBasicMaterial({transparent:true,opacity:0}));hit.userData.dest=d;group.add(hit);
 let label=makeLabel(d.name,d.color);label.position.y=-2.55;group.add(label);
 let orbit=new THREE.Mesh(new THREE.TorusGeometry(2.05,.018,6,100),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.6}));orbit.rotation.x=1.15;group.add(orbit);
 let beam=new THREE.Mesh(new THREE.CylinderGeometry(.025,.55,3.5,20,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.09,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=-.2;group.add(beam);
 scene.add(group);portals.push(group)
}
function makeLabel(text,color){let c=document.createElement('canvas');c.width=768;c.height=150;let x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.font='bold 52px Arial';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#000';x.shadowBlur=12;x.fillStyle='#ffffff';x.fillText(text,384,65);x.font='24px Arial';x.shadowColor='#70dfff';x.shadowBlur=14;x.fillStyle='#'+new THREE.Color(color).getHexString();x.fillText('TOUCH TO ENTER',384,118);let tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;let s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));s.scale.set(4.2,.82,1);return s}
function pointerMove(e){if(pointerDown&&state==='city'){let dx=e.clientX-pointerDown.x,dy=e.clientY-pointerDown.y;if(Math.abs(dx)+Math.abs(dy)>5)dragged=true;if(dragged){targetX-=dx*.003;targetY=Math.max(-.22,Math.min(.22,targetY+dy*.002));pointerDown={x:e.clientX,y:e.clientY}}}}
function pointerUp(e){if(!pointerDown)return;let wasDrag=dragged;pointerDown=null;dragged=false;if(wasDrag||state!=='city')return;pointer.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);raycaster.setFromCamera(pointer,camera);let hits=raycaster.intersectObjects(portals,true);if(hits.length){let obj=hits[0].object,d=obj.userData.dest||obj.parent?.userData.dest;if(d)enterDestination(d)}}
function beginJourney(){if(state!=='intro'||started)return;started=true;state='drive';$('#start').textContent='JOURNEY IN PROGRESS…';tone(300);notify('Journey initiated — approaching the galaxy gate');transition={start:performance.now(),duration:5200};}
function enterDestination(d){if(state!=='city')return;active=d;state='entering';let i=destinations.indexOf(d)+1;$('#dest-kicker').textContent='CITY DISTRICT 0'+i;$('#dest-title').textContent=d.name;$('#dest-desc').textContent=d.desc;$('#dest-mark').innerHTML='0'+i+' <span>/ 05</span>';let box=$('#dest-info');box.innerHTML='';d.items.forEach(pair=>{let row=document.createElement('div');row.className='info-row';let a=document.createElement('span'),b=document.createElement('span');a.textContent=pair[0];b.textContent=pair[1];row.append(a,b);box.append(row)});if(d.name==='REGISTER'){let a=document.createElement('a');a.className='info-row';a.href='mailto:REPLACE-WITH-OFFICIAL-EMAIL@example.com?subject=TECHNORA%204.0%20Enquiry';a.innerHTML='<span>CONTACT ORGANISERS</span><span>OPEN EMAIL ↗</span>';box.append(a)}
 $('#destination').classList.remove('hidden');$('#city-ui').classList.add('hidden');tone(660);transition={start:performance.now(),duration:1000,kind:'portal',target:new THREE.Vector3(...d.position)}}
function returnCity(){if(state==='intro'||state==='drive')return;if(state==='city')return;state='returning';$('#destination').classList.add('hidden');$('#city-ui').classList.remove('hidden');transition={start:performance.now(),duration:900,kind:'return',from:camera.position.clone()};active=null}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,isMobile?1.35:1.8));renderer.setSize(innerWidth,innerHeight)}
function smooth(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;stars.forEach(s=>s.rotation.y+=dt*.004);shooting.forEach(s=>{let u=s.userData;if(u.wait>0){u.wait-=dt;return}u.life+=dt;s.material.opacity=Math.min(.8,u.life*3)*(1-Math.max(0,u.life-.55)*2);s.position.x-=u.speed*dt;s.position.y-=u.speed*.48*dt;if(u.life>1){u.life=0;u.wait=Math.random()*5+1;s.position.set((Math.random()-.5)*65,Math.random()*25+4,-Math.random()*85)}});titleGroup.rotation.y=Math.sin(t*.35)*.08;titleGroup.position.y=3+Math.sin(t*.7)*.12;car.position.y=-3.3+Math.sin(t*2)*.025;gate.rotation.z=Math.sin(t*.18)*.025;gate.children.forEach((o,i)=>{if(o.geometry?.type==='TorusGeometry')o.rotation.z+=dt*(i%2?.12:-.08)});portals.forEach((p,i)=>{p.rotation.y+=dt*.14;p.children[1].rotation.z+=dt*.2;p.children[2].rotation.y+=dt*.35;p.children[3].rotation.y-=dt*.25;p.scale.setScalar(1+Math.sin(t*1.4+i)*.035)});
 if(state==='intro'){camera.position.set(Math.sin(t*.12)*.35,4+Math.sin(t*.25)*.15,24);camera.lookAt(0,1,-7)}
 if(state==='drive'&&transition){let k=smooth(Math.min(1,(performance.now()-transition.start)/transition.duration));car.position.z=9-42*k;car.position.y=-3.3+Math.sin(k*Math.PI)*.25;car.rotation.y=Math.PI+Math.sin(k*Math.PI)*.035;camera.position.set(0,3.2+Math.sin(k*Math.PI)*.5,24-28*k);camera.lookAt(0,1,-8-25*k);gate.scale.setScalar(1+2.2*k);if(k>=1){state='city';transition=null;gate.scale.setScalar(1);$('#intro').classList.add('hidden');$('#city-ui').classList.remove('hidden');$('#location').textContent='TECHNORA CITY';camera.position.set(0,5,18);camera.lookAt(0,0,-15);notify('Welcome to TECHNORA city — choose a glowing portal')}} 
 if(state==='city'){camera.position.x+=(targetX*5-camera.position.x)*.035;camera.position.y+=(5-targetY*10-camera.position.y)*.035;camera.lookAt(-targetX*2,0,-15)}
 if(state==='entering'&&transition){let k=smooth(Math.min(1,(performance.now()-transition.start)/transition.duration));let p=transition.target;camera.position.lerpVectors(new THREE.Vector3(0,5,18),new THREE.Vector3(p.x,p.y+1,p.z+5),k);camera.lookAt(p);if(k>=1){state='destination';transition=null}}
 if(state==='destination'&&active){camera.lookAt(new THREE.Vector3(...active.position))}
 if(state==='returning'&&transition){let k=smooth(Math.min(1,(performance.now()-transition.start)/transition.duration));camera.position.lerpVectors(transition.from,new THREE.Vector3(0,5,18),k);camera.lookAt(0,0,-15);if(k>=1){state='city';transition=null}}
 renderer.render(scene,camera)
}
init();