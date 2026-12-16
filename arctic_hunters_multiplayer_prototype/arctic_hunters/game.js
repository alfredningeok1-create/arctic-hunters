import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const mount = document.querySelector("#game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db8c2);
scene.fog = new THREE.FogExp2(0x9db8c2, 0.0025);
const camera = new THREE.PerspectiveCamera(72, innerWidth/innerHeight, .1, 900);
camera.position.set(0,3,0);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.1;
mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f4ff,0x425f68,2));
const sun=new THREE.DirectionalLight(0xfff4dc,2.4);sun.position.set(-80,100,30);sun.castShadow=true;scene.add(sun);

const waterGeo=new THREE.PlaneGeometry(700,700,100,100);
const waterMat=new THREE.MeshStandardMaterial({color:0x285867,roughness:.34,metalness:.18,flatShading:true});
const water=new THREE.Mesh(waterGeo,waterMat);water.rotation.x=-Math.PI/2;water.position.y=-.8;scene.add(water);
const waterPos=waterGeo.attributes.position;
for(let i=0;i<waterPos.count;i++){const x=waterPos.getX(i),y=waterPos.getY(i);waterPos.setZ(i,Math.sin(x*.12)*.24+Math.cos(y*.16)*.18);}
waterGeo.computeVertexNormals();

function makeIce(x,z,sx,sz,rot=0){
 const g=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(1,1.15,.7,7),new THREE.MeshStandardMaterial({color:0xd7e5e4,roughness:.9}));base.scale.set(sx,.7,sz);base.position.y=-.15;base.rotation.y=rot;base.castShadow=true;base.receiveShadow=true;g.add(base);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.88,1,.22,7),new THREE.MeshStandardMaterial({color:0xf2f6ef,roughness:1}));cap.scale.set(sx,.7,sz);cap.position.y=.27;cap.rotation.y=rot;g.add(cap);g.position.set(x,0,z);scene.add(g);return g;
}
for(let i=0;i<100;i++){let a=i*2.399,r=35+(i%9)*12;makeIce(Math.cos(a)*r,Math.sin(a)*r,2+(i%4)*1.7,2+(i%3)*1.5,a);}

function makeBoat(color=0xd2d6c9){
 const g=new THREE.Group();
 const hull=new THREE.Mesh(new THREE.BoxGeometry(2.5,.65,5.5),new THREE.MeshStandardMaterial({color,metalness:.45,roughness:.42}));hull.position.y=.1;hull.castShadow=true;g.add(hull);
 const bow=new THREE.Mesh(new THREE.ConeGeometry(1.25,2,4),new THREE.MeshStandardMaterial({color,metalness:.35,roughness:.5}));bow.rotation.x=Math.PI/2;bow.position.set(0,.1,-3.3);bow.scale.set(1,.7,1);g.add(bow);
 const rim=new THREE.Mesh(new THREE.BoxGeometry(2.25,.32,4.7),new THREE.MeshStandardMaterial({color:0x34464a,metalness:.4,roughness:.6,wireframe:true}));rim.position.y=.48;g.add(rim);
 const seat=new THREE.Mesh(new THREE.BoxGeometry(1.1,.35,.6),new THREE.MeshStandardMaterial({color:0x263a40}));seat.position.set(0,.75,.7);g.add(seat);
 const console=new THREE.Mesh(new THREE.BoxGeometry(.8,.65,.35),new THREE.MeshStandardMaterial({color:0x40575c}));console.position.set(0,.85,-.5);g.add(console);
 return g;
}
const boat=makeBoat();scene.add(boat);boat.position.set(0,-.3,0);
const otherBoats=new Map();
const sealMeshes=new Map();
function makeSeal(x,z){
 const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.7,16,12),new THREE.MeshStandardMaterial({color:0x596c70,roughness:.8}));body.scale.set(.7,.48,1.25);g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.36,14,10),new THREE.MeshStandardMaterial({color:0x6d8183}));head.position.set(0,.13,-.85);g.add(head);
 const eyeMat=new THREE.MeshBasicMaterial({color:0x10191b});for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),eyeMat);eye.position.set(side*.25,.22,-1.02);g.add(eye);}
 g.position.set(x,-.1,z);scene.add(g);return g;
}
const localSeals=[];
for(let i=0;i<12;i++){let a=i*2.4,r=45+(i%3)*12;const s=makeSeal(Math.cos(a)*r,Math.sin(a)*r);s.userData.id="seal-"+i;localSeals.push(s);sealMeshes.set("seal-"+i,s);}

let yaw=0,pitch=0,started=false,locked=false;
const keys={};let velocity=0,steer=0,lastSend=0;
const toastEl=document.querySelector("#toast");
function toast(msg){toastEl.textContent=msg;toastEl.classList.add("show");setTimeout(()=>toastEl.classList.remove("show"),1900);}
function connect(){
 const proto=location.protocol==="https:"?"wss":"ws";
 const ws=new WebSocket(`${proto}://${location.host}`);
 let myId=null;
 ws.addEventListener("open",()=>document.querySelector("#connection").textContent="ONLINE");
 ws.addEventListener("close",()=>document.querySelector("#connection").textContent="OFFLINE");
 ws.addEventListener("message",e=>{
  const m=JSON.parse(e.data);
  if(m.type==="welcome"){myId=m.id;applySnapshot(m.snapshot);}
  if(m.type==="snapshot")applySnapshot(m);
  if(m.type==="playerState"||m.type==="join"){const p=m.player;if(p.id!==myId)updateOther(p);}
  if(m.type==="leave"){const b=otherBoats.get(m.id);if(b){scene.remove(b.group);otherBoats.delete(m.id);}}
  if(m.type==="event"&&m.playerId!==myId)toast(`CREW ACTION: ${m.action.toUpperCase()}`);
  if(m.type==="full")toast("EXPEDITION FULL — 16 PLAYERS");
 });
 function applySnapshot(s){(s.players||[]).forEach(p=>{if(p.id!==myId)updateOther(p)});document.querySelector("#crew").textContent=`${(s.players||[]).length} / 16`;}
 function updateOther(p){let item=otherBoats.get(p.id);if(!item){const group=makeBoat(0x8bb9b4);scene.add(group);item={group};otherBoats.set(p.id,item);}item.group.position.set(p.x,-.3,p.z);item.group.rotation.y=p.rot||0;item.name=p.name;}
 return {send:(m)=>{if(ws.readyState===1)ws.send(JSON.stringify(m));},id:()=>myId};
}
let net=null;
document.querySelector("#launch").addEventListener("click",()=>{
 if(started)return;started=true;document.querySelector("#intro").classList.add("hidden");document.querySelector("#hud").classList.remove("hidden");
 net=connect();renderer.domElement.requestPointerLock?.();toast("EXPEDITION STARTED");
});
document.addEventListener("pointerlockchange",()=>locked=document.pointerLockElement===renderer.domElement);
document.addEventListener("mousemove",e=>{if(!locked)return;yaw-=e.movementX*.0022;pitch=Math.max(-.55,Math.min(.55,pitch-e.movementY*.0018));});
document.addEventListener("keydown",e=>{keys[e.code]=true;if(!started)return;
 if(e.code==="KeyF"){net?.send({type:"action",action:"flare"});toast("FLARE LAUNCHED — CREW NOTIFIED");}
 if(e.code==="KeyE"){const target=nearestSeal();if(target){document.querySelector("#objective").textContent="Wildlife sighted · observation logged";toast("WILDLIFE SCANNED — OBSERVATION LOGGED");net?.send({type:"action",action:"harpoon",target:target.userData.id});}else toast("NO WILDLIFE IN SCAN RANGE");}
 if(e.code==="KeyH"){document.querySelector("#objective").textContent="Expedition sample recorded";toast("SAMPLE KIT LOGGED — NON-LETHAL FIELD STUDY");net?.send({type:"action",action:"harvest"});}
 if(e.code==="Escape"&&locked)document.exitPointerLock();
});
document.addEventListener("keyup",e=>keys[e.code]=false);
renderer.domElement.addEventListener("click",()=>{if(started&&!locked)renderer.domElement.requestPointerLock?.();});
function nearestSeal(){let best=null,d=1e9;for(const s of localSeals){const q=s.position.distanceTo(boat.position);if(q<d){d=q;best=s;}}return d<22?best:null;}
function animate(t){
 requestAnimationFrame(animate);const dt=Math.min(.04,(t-(animate.last||t))/1000);animate.last=t;
 if(started){
  const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),turn=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  velocity+=(forward*.9-velocity*.6)*dt;velocity=Math.max(-3,Math.min(10,velocity));
  yaw+=turn*dt*(.75+Math.abs(velocity)*.05);
  boat.position.x-=Math.sin(yaw)*velocity*dt;boat.position.z-=Math.cos(yaw)*velocity*dt;boat.rotation.y=yaw;
  boat.position.y=-.3+Math.sin(t*.0018)*.07;
  camera.position.set(boat.position.x,boat.position.y+2.1,boat.position.z);
  camera.rotation.order="YXZ";camera.rotation.set(pitch,yaw,0);
  waterMat.color.setHSL(.53,.42,.22+Math.sin(t*.0004)*.012);
  for(let i=0;i<localSeals.length;i++){const s=localSeals[i];s.position.y=-.15+Math.sin(t*.001+i)*.12;s.rotation.y=Math.sin(t*.0004+i)*.2;}
  if(net&&t-lastSend>90){net.send({type:"state",name:document.querySelector("#callsign").value||"Explorer",x:boat.position.x,z:boat.position.z,rot:yaw,boat:"Aluminum Skiff"});lastSend=t;}
 }
 renderer.render(scene,camera);
}
animate(0);
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
