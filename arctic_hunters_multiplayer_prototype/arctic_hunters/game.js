import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const mount=document.querySelector("#game"),scene=new THREE.Scene();scene.background=new THREE.Color(0x9db8c2);scene.fog=new THREE.FogExp2(0x9db8c2,.0025);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,900);const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f4ff,0x425f68,2));const sun=new THREE.DirectionalLight(0xfff4dc,2.4);sun.position.set(-80,100,30);sun.castShadow=true;scene.add(sun);
const waterGeo=new THREE.PlaneGeometry(900,900,180,180),waterMat=new THREE.MeshStandardMaterial({color:0x234c5b,roughness:.26,metalness:.22,flatShading:false}),water=new THREE.Mesh(waterGeo,waterMat);water.rotation.x=-Math.PI/2;water.position.y=-.8;scene.add(water);const wp=waterGeo.attributes.position,waterBase=[];for(let i=0;i<wp.count;i++)waterBase.push([wp.getX(i),wp.getY(i)]);
function oceanWave(x,z,t){return Math.sin(x*.045+t*.00062)*.34+Math.cos(z*.061-t*.00048)*.27+Math.sin((x+z)*.027+t*.00077)*.16+Math.cos((x-z)*.014+t*.00031)*.1;}

const iceBaseMat=new THREE.MeshStandardMaterial({color:0x9ebfc7,roughness:.82,metalness:.04}),iceTopMat=new THREE.MeshStandardMaterial({color:0xe7f1ef,roughness:.96}),iceBlueMat=new THREE.MeshStandardMaterial({color:0x6d9eae,roughness:.72});
function makeIce(x,z,sx,sz,r=0){const g=new THREE.Group(),base=new THREE.Mesh(new THREE.CylinderGeometry(1,1.12,.85,9,1),iceBaseMat),top=new THREE.Mesh(new THREE.CylinderGeometry(.94,1,.22,9,1),iceTopMat);base.scale.set(sx,.72,sz);base.position.y=-.2;base.rotation.y=r;base.castShadow=true;base.receiveShadow=true;top.scale.set(sx*.94,.8,sz*.94);top.position.y=.27;top.rotation.y=r+.08;top.castShadow=true;g.add(base,top);for(let k=0;k<3;k++){const chunk=new THREE.Mesh(new THREE.DodecahedronGeometry(.55+(k%2)*.25,0),k===1?iceBlueMat:iceTopMat);chunk.scale.set(.8+Math.random()*.8,.28+Math.random()*.35,.7+Math.random()*.8);chunk.position.set((Math.random()-.5)*sx*1.2,.28+Math.random()*.1,(Math.random()-.5)*sz*1.2);chunk.rotation.set(Math.random()*.25,Math.random()*Math.PI,Math.random()*.2);chunk.castShadow=true;g.add(chunk);}g.position.set(x,0,z);g.userData={phase:Math.random()*6.28,baseY:0,homeX:x,homeZ:z};scene.add(g);return g;}
const iceFields=[];
const icePatchCenters=[[-92,-48],[-35,94],[76,-78],[105,62]];
for(let i=0;i<92;i++){
 let x,z,a,sx,sz;
 if(i<68){
  const patch=icePatchCenters[i%icePatchCenters.length],angle=i*2.399,spread=10+(i%5)*3;
  x=patch[0]+Math.cos(angle)*spread+(Math.random()-.5)*5;
  z=patch[1]+Math.sin(angle)*spread*.78+(Math.random()-.5)*5;
 }else{
  const angle=i*2.399,r=125+(i%9)*15;
  x=Math.cos(angle)*r;z=Math.sin(angle)*r;
 }
 a=i*1.731;
 const sizeClass=i%7;
 if(sizeClass===0){sx=13+(i%3)*2.5;sz=10+(i%4)*2;}
 else if(sizeClass===1||sizeClass===2){sx=7+(i%3)*1.4;sz=6+(i%4)*1.2;}
 else{sx=2.6+(i%4)*1.2;sz=2.3+(i%3)*1.1;}
 const group=makeIce(x,z,sx,sz,a);
 iceFields.push({x,z,sx,sz,rotation:a,radius:Math.max(sx,sz)+2,group,phase:group.userData.phase,driftX:Math.sin(a)*.018,driftZ:Math.cos(a)*.014,homeX:x,homeZ:z});
}
function makeOpenBowheadSkiff(){
 const g=new THREE.Group(),al=new THREE.MeshStandardMaterial({color:0xbecbce,metalness:.72,roughness:.34}),inside=new THREE.MeshStandardMaterial({color:0x87999c,metalness:.32,roughness:.55}),orange=new THREE.MeshStandardMaterial({color:0xb96b31,roughness:.58}),dark=new THREE.MeshStandardMaterial({color:0x273940,metalness:.55,roughness:.4});
 const hull=new THREE.Mesh(new THREE.BoxGeometry(2.25,.52,5.7),al);hull.position.y=.08;g.add(hull);
 const bow=new THREE.Mesh(new THREE.ConeGeometry(1.13,1.9,4),al);bow.rotation.x=Math.PI/2;bow.position.set(0,.08,-3.0);bow.scale.set(1,.6,1);g.add(bow);
 const floor=new THREE.Mesh(new THREE.BoxGeometry(1.92,.09,5.05),inside);floor.position.set(0,.38,-.02);g.add(floor);
 for(const side of [-1,1]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.12,.17,5.5),orange);rail.position.set(side*1.08,.45,0);g.add(rail);const cap=new THREE.Mesh(new THREE.BoxGeometry(.06,.08,5.55),al);cap.position.set(side*1.14,.55,0);g.add(cap);}
 for(const z of [-1.55,-.05,1.35]){const seat=new THREE.Mesh(new THREE.BoxGeometry(1.95,.22,.48),inside);seat.position.set(0,.72,z);g.add(seat);const lip=new THREE.Mesh(new THREE.BoxGeometry(1.98,.045,.52),al);lip.position.set(0,.84,z);g.add(lip);}
 for(const side of [-1,1]){const cleat=new THREE.Mesh(new THREE.BoxGeometry(.22,.07,.08),dark);cleat.position.set(side*.83,.57,2.25);g.add(cleat);const handle=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.62,8),al);handle.position.set(side*1.02,.82,-2.25);handle.rotation.z=Math.PI/2;g.add(handle);}
 const console=new THREE.Mesh(new THREE.BoxGeometry(.55,.32,.4),dark);console.position.set(0,.92,-2.08);g.add(console);const wheel=new THREE.Mesh(new THREE.TorusGeometry(.19,.025,8,20),dark);wheel.position.set(0,1.13,-1.85);g.add(wheel);
 const transom=new THREE.Mesh(new THREE.BoxGeometry(2.2,.48,.16),al);transom.position.set(0,.2,2.78);g.add(transom);
 const motor=new THREE.Mesh(new THREE.BoxGeometry(.48,.88,.5),dark);motor.position.set(0,.22,3.05);g.add(motor);
 const motorTop=new THREE.Mesh(new THREE.BoxGeometry(.52,.18,.52),dark);motorTop.position.set(0,.72,3.05);g.add(motorTop);
 return g;
}
function makeCabinBowheadBoat(){
 const g=new THREE.Group(),hullMat=new THREE.MeshStandardMaterial({color:0xaebfc3,metalness:.68,roughness:.38}),cabinMat=new THREE.MeshStandardMaterial({color:0x243b48,roughness:.62}),trim=new THREE.MeshStandardMaterial({color:0xd6e0df,metalness:.45,roughness:.4}),glass=new THREE.MeshStandardMaterial({color:0x8ebac3,metalness:.35,roughness:.18,transparent:true,opacity:.68}),roofMat=new THREE.MeshStandardMaterial({color:0x101d31,roughness:.48}),orange=new THREE.MeshStandardMaterial({color:0xe4772c,roughness:.6}),flagMat=new THREE.MeshStandardMaterial({color:0x11b6b1,side:THREE.DoubleSide});
 const hull=new THREE.Mesh(new THREE.BoxGeometry(2.75,.58,6.5),hullMat);hull.position.y=.08;g.add(hull);
 const bow=new THREE.Mesh(new THREE.ConeGeometry(1.38,2.0,4),hullMat);bow.rotation.x=Math.PI/2;bow.position.set(0,.08,-3.45);bow.scale.set(1,.58,1);g.add(bow);
 const deck=new THREE.Mesh(new THREE.BoxGeometry(2.42,.12,6.0),trim);deck.position.set(0,.42,0);g.add(deck);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.25,1.35,2.85),cabinMat);cabin.position.set(0,1.13,-.55);g.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(2.55,.16,3.12),roofMat);roof.position.set(0,1.9,-.55);g.add(roof);
 for(const side of [-1,1]){const win=new THREE.Mesh(new THREE.BoxGeometry(.035,.65,1.95),glass);win.position.set(side*1.14,1.28,-.6);g.add(win);const rail=new THREE.Mesh(new THREE.BoxGeometry(.1,.12,6.1),trim);rail.position.set(side*1.3,.55,0);g.add(rail);}
 const frontWin=new THREE.Mesh(new THREE.BoxGeometry(1.9,.62,.04),glass);frontWin.position.set(0,1.35,-.9);g.add(frontWin);
 const rearBench=new THREE.Mesh(new THREE.BoxGeometry(2.1,.22,.48),trim);rearBench.position.set(0,.68,2.35);g.add(rearBench);
 const hatch=new THREE.Mesh(new THREE.BoxGeometry(.72,.16,.48),orange);hatch.position.set(0,2.04,-.55);g.add(hatch);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.55,8),trim);pole.position.set(.82,2.72,-.72);g.add(pole);
 const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.62),flagMat);flag.position.set(1.28,3.15,-.72);flag.rotation.y=.15;g.add(flag);
 const motor=new THREE.Mesh(new THREE.BoxGeometry(.5,.95,.58),new THREE.MeshStandardMaterial({color:0x1c2930,metalness:.55}));motor.position.set(0,.2,3.4);g.add(motor);
 return g;
}
function makeBoat(kind="lund",color=null){
 if(kind==="bowhead-skiff")return makeOpenBowheadSkiff();
 if(kind==="bowhead-cabin")return makeCabinBowheadBoat();
 const g=new THREE.Group();
 const hullMat=new THREE.MeshStandardMaterial({color:color??0xc5c7b5,metalness:.48,roughness:.48});
 const innerMat=new THREE.MeshStandardMaterial({color:0x77868a,metalness:.24,roughness:.72});
 const floorMat=new THREE.MeshStandardMaterial({color:0x77766d,metalness:.38,roughness:.78});
 const trimMat=new THREE.MeshStandardMaterial({color:0x9da8a5,metalness:.72,roughness:.34});
 const darkMat=new THREE.MeshStandardMaterial({color:0x202b2e,metalness:.18,roughness:.88});
 const seatMat=new THREE.MeshStandardMaterial({color:0x30383a,roughness:.94});
 const woodMat=new THREE.MeshStandardMaterial({color:0x62584a,roughness:.95});
 const hull=new THREE.Mesh(new THREE.BoxGeometry(2.48,.62,5.55),hullMat);
 hull.position.y=.08;hull.castShadow=true;hull.receiveShadow=true;g.add(hull);
 const bow=new THREE.Mesh(new THREE.ConeGeometry(1.23,1.75,4),hullMat);
 bow.rotation.x=Math.PI/2;bow.position.set(0,.08,-2.88);bow.scale.set(1,.64,1);bow.castShadow=true;g.add(bow);
 // Open passenger deck: ribbed, worn aluminum floor and raised inner gunwales.
 const floor=new THREE.Mesh(new THREE.BoxGeometry(2.12,.12,4.9),floorMat);
 floor.position.set(0,.43,-.02);floor.receiveShadow=true;g.add(floor);
 for(let i=0;i<13;i++){const rib=new THREE.Mesh(new THREE.BoxGeometry(.018,.025,4.55),trimMat);rib.position.set(-.98+i*.163,.505,.02);g.add(rib);}
 for(const side of [-1,1]){
  const panel=new THREE.Mesh(new THREE.BoxGeometry(.09,.7,5.15),innerMat);
  panel.position.set(side*1.08,.78,.02);panel.rotation.z=side*.055;panel.receiveShadow=true;g.add(panel);
  const upper=new THREE.Mesh(new THREE.BoxGeometry(.16,.09,5.38),trimMat);
  upper.position.set(side*1.13,1.14,.02);g.add(upper);
  const innerLip=new THREE.Mesh(new THREE.BoxGeometry(.055,.045,4.95),hullMat);
  innerLip.position.set(side*.99,.52,.02);g.add(innerLip);
 }
 // Wide two-person bench across the forward cockpit, with a padded backrest.
 const frontBench=new THREE.Mesh(new THREE.BoxGeometry(1.94,.18,.58),seatMat);
 frontBench.position.set(0,.72,-1.72);frontBench.castShadow=true;g.add(frontBench);
 const frontBenchCushion=new THREE.Mesh(new THREE.BoxGeometry(1.88,.075,.54),new THREE.MeshStandardMaterial({color:0x454e50,roughness:.96}));
 frontBenchCushion.position.set(0,.845,-1.72);g.add(frontBenchCushion);
 const frontBenchBack=new THREE.Mesh(new THREE.BoxGeometry(1.94,.52,.14),seatMat);
 frontBenchBack.position.set(0,1.02,-1.43);frontBenchBack.castShadow=true;g.add(frontBenchBack);
 const frontBenchBackPad=new THREE.Mesh(new THREE.BoxGeometry(1.86,.43,.055),new THREE.MeshStandardMaterial({color:0x454e50,roughness:.96}));
 frontBenchBackPad.position.set(0,1.03,-1.345);g.add(frontBenchBackPad);
 const frontBenchBase=new THREE.Mesh(new THREE.BoxGeometry(1.72,.2,.46),darkMat);
 frontBenchBase.position.set(0,.57,-1.72);g.add(frontBenchBase);
 // Two subtle seat divisions show the side-by-side passenger positions.
 const seatSeam=new THREE.Mesh(new THREE.BoxGeometry(.025,.018,.48),trimMat);
 seatSeam.position.set(0,.89,-1.72);g.add(seatSeam);
 // Rear driver position with padded seat and backrest, behind the passenger area.
 const driverBase=new THREE.Mesh(new THREE.BoxGeometry(.88,.16,.62),seatMat);
 driverBase.position.set(-.12,.73,1.45);g.add(driverBase);
 const driverBack=new THREE.Mesh(new THREE.BoxGeometry(.88,.58,.16),seatMat);
 driverBack.position.set(-.12,1.02,1.72);g.add(driverBack);
 const driverPedestal=new THREE.Mesh(new THREE.BoxGeometry(.18,.26,.2),darkMat);
 driverPedestal.position.set(-.12,.58,1.48);g.add(driverPedestal);
 // Low passenger cross-bench on the opposite side of the aft cockpit.
 const aftBench=new THREE.Mesh(new THREE.BoxGeometry(.86,.15,.48),innerMat);
 aftBench.position.set(.55,.64,2.12);g.add(aftBench);
 const benchEdge=new THREE.Mesh(new THREE.BoxGeometry(.88,.045,.5),trimMat);
 benchEdge.position.set(.55,.73,2.12);g.add(benchEdge);
 for(const side of [-1,1]){
  const cleat=new THREE.Mesh(new THREE.BoxGeometry(.2,.055,.08),darkMat);cleat.position.set(side*.9,.57,2.35);g.add(cleat);
  const grab=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.48,8),trimMat);grab.position.set(side*1.04,.87,-2.45);grab.rotation.z=Math.PI/2;g.add(grab);
 }
 // Stern transom and a detailed outboard with a tiller arm extending to the driver's hand.
 const transom=new THREE.Mesh(new THREE.BoxGeometry(2.35,.42,.15),hullMat);transom.position.set(0,.18,2.78);g.add(transom);
 const motorMount=new THREE.Mesh(new THREE.BoxGeometry(.64,.22,.32),darkMat);motorMount.position.set(0,.49,2.91);g.add(motorMount);
 const motorLeg=new THREE.Mesh(new THREE.BoxGeometry(.16,.72,.18),trimMat);motorLeg.position.set(0,.02,3.04);g.add(motorLeg);
 const motor=new THREE.Mesh(new THREE.BoxGeometry(.55,.78,.5),darkMat);motor.position.set(0,.55,3.13);g.add(motor);
 const motorCowling=new THREE.Mesh(new THREE.BoxGeometry(.62,.34,.56),new THREE.MeshStandardMaterial({color:0x18252c,metalness:.52,roughness:.34}));motorCowling.position.set(0,1.08,3.1);g.add(motorCowling);
 const motorStripe=new THREE.Mesh(new THREE.BoxGeometry(.63,.045,.57),trimMat);motorStripe.position.set(0,1.02,3.1);g.add(motorStripe);
 const tillerPivot=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.18,12),darkMat);tillerPivot.position.set(.22,1.12,2.98);tillerPivot.rotation.z=Math.PI/2;g.add(tillerPivot);
 const tiller=new THREE.Mesh(new THREE.BoxGeometry(.82,.075,.12),darkMat);
 tiller.position.set(-.25,1.19,2.65);tiller.rotation.y=-.18;g.add(tiller);
 const tillerGrip=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.24,10),seatMat);
 tillerGrip.position.set(-.65,1.2,2.57);tillerGrip.rotation.z=Math.PI/2;g.add(tillerGrip);
 const tillerControl=new THREE.Mesh(new THREE.BoxGeometry(.16,.1,.12),trimMat);
 tillerControl.position.set(-.62,1.26,2.57);g.add(tillerControl);
 const prop=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.18,10),darkMat);prop.position.set(0,-.43,3.13);g.add(prop);
 return g;
}
let selectedBoat="lund",boat=makeBoat(selectedBoat);scene.add(boat);boat.position.set(0,-.3,0);
const wakeGroup=new THREE.Group();scene.add(wakeGroup);const wakeMeshes=[];
for(let i=0;i<3;i++){const foam=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshBasicMaterial({color:0xd9e8e8,transparent:true,opacity:.0,depthWrite:false}));foam.rotation.x=-Math.PI/2;foam.scale.set(.36+i*.22,1.3+i*.75,1);foam.position.set((i-1)*.42,-.69,-3.05-i*.72);wakeGroup.add(foam);wakeMeshes.push(foam);}

document.querySelectorAll(".boat-option").forEach(el=>el.addEventListener("click",()=>{selectedBoat=el.dataset.boat;document.querySelectorAll(".boat-option").forEach(x=>x.classList.toggle("selected",x===el));document.querySelector("#vesselName").textContent=el.dataset.label||selectedBoat.toUpperCase().replaceAll("-"," ");if(!started){scene.remove(boat);boat=makeBoat(selectedBoat);scene.add(boat);boat.position.set(0,-.3,0);}}));
const otherBoats=new Map(),sealMeshes=new Map(),localSeals=[];
function makeSeal(x,z,id){
 const g=new THREE.Group(),skin=new THREE.MeshStandardMaterial({color:0x56666a,roughness:.94}),pale=new THREE.MeshStandardMaterial({color:0x879391,roughness:.98}),dark=new THREE.MeshStandardMaterial({color:0x172023,roughness:.72}),whiskerMat=new THREE.MeshStandardMaterial({color:0xc4c9bd,roughness:.88});
 const body=new THREE.Mesh(new THREE.SphereGeometry(.78,32,22),skin);body.scale.set(.7,.48,1.42);body.castShadow=true;g.add(body);
 const belly=new THREE.Mesh(new THREE.SphereGeometry(.58,24,16),pale);belly.scale.set(.78,.43,1.05);belly.position.set(0,-.19,-.05);g.add(belly);
 const shoulder=new THREE.Mesh(new THREE.SphereGeometry(.48,20,14),skin);shoulder.scale.set(1,.8,.95);shoulder.position.set(0,.02,-.7);g.add(shoulder);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.39,28,20),skin);head.scale.set(.94,.88,1.08);head.position.set(0,.15,-1.02);head.castShadow=true;g.add(head);
 const muzzle=new THREE.Mesh(new THREE.SphereGeometry(.24,20,14),pale);muzzle.scale.set(1,.72,.82);muzzle.position.set(0,.015,-1.32);g.add(muzzle);
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.085,12,8),dark);nose.scale.set(1,.7,.8);nose.position.set(0,.055,-1.51);g.add(nose);
 const mouth=new THREE.Mesh(new THREE.TorusGeometry(.09,.012,6,16,Math.PI),dark);mouth.position.set(0,-.09,-1.48);mouth.rotation.z=Math.PI;g.add(mouth);
 const eyes=[];
 for(const side of [-1,1]){
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.052,12,10),dark);eye.position.set(side*.285,.245,-1.27);g.add(eye);eyes.push(eye);
  const glint=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),new THREE.MeshBasicMaterial({color:0xe8eee6}));glint.position.set(side*.3,.265,-1.305);g.add(glint);
  const nostril=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),dark);nostril.position.set(side*.075,.095,-1.49);g.add(nostril);
  const flipper=new THREE.Mesh(new THREE.SphereGeometry(.27,18,12),skin);flipper.scale.set(.48,.16,1.45);flipper.position.set(side*.48,-.2,.08);flipper.rotation.y=side*.23;flipper.rotation.z=side*.08;g.add(flipper);
  for(let j=0;j<5;j++){const whisker=new THREE.Mesh(new THREE.CylinderGeometry(.006,.003,.34,5),whiskerMat);whisker.position.set(side*(.13+j*.035),.015,-1.47);whisker.rotation.z=side*(.42+j*.14);whisker.rotation.x=Math.PI/2;g.add(whisker);}
 }
 // Subtle mottled coat spots give the seal a less toy-like, natural surface.
 const spotMat=new THREE.MeshStandardMaterial({color:0x899393,roughness:1});
 for(let i=0;i<22;i++){const a=i*2.399,spot=new THREE.Mesh(new THREE.SphereGeometry(.035+(i%3)*.012,7,5),spotMat);spot.scale.set(1,.45,1);spot.position.set(Math.sin(a)*.48,.22+Math.cos(a*1.7)*.16,Math.cos(a)*.78);g.add(spot);}
 const tail=new THREE.Mesh(new THREE.ConeGeometry(.18,.52,10),skin);tail.rotation.x=Math.PI/2;tail.position.set(0,-.02,1.27);g.add(tail);
 // Keep the torso, flippers and tail submerged while surfaced; reveal them on dives.
 const submergedParts=[body,belly,shoulder,...g.children.filter(part=>part.geometry&&part.geometry.type==="SphereGeometry"&&part!==head&&part!==muzzle&&part!==nose&&part!==mouth)];
 const lengthFeet=6;g.scale.setScalar(1);g.position.set(x,-.8,z);submergedParts.forEach(part=>part.visible=false);g.userData={id,state:"swimming",head,body,eyes,submergedParts,lengthFeet,health:2,maxHealth:2,homeX:x,homeZ:z,phase:Math.random()*Math.PI*2,speed:.7+Math.random()*.55,fleeBlend:0};scene.add(g);sealMeshes.set(id,g);localSeals.push(g);return g;
}
// Keep a steady population in the world and replace seals after they sink.
// The population is continuously replenished, so the total number encountered over a
// session is unlimited while the number alive at once stays controlled.
const sealSpawnPatches=[[-92,-48],[-35,94],[76,-78],[105,62]];
let nextSealSpawnId=0;
function randomSealSpawn(){
 let x=0,z=0;
 for(let attempt=0;attempt<24;attempt++){
  const patch=sealSpawnPatches[Math.floor(Math.random()*sealSpawnPatches.length)];
  const angle=Math.random()*Math.PI*2,radius=28+Math.random()*52;
  x=patch[0]+Math.cos(angle)*radius;
  z=patch[1]+Math.sin(angle)*radius*.86;
  if(!boat||Math.hypot(x-boat.position.x,z-boat.position.z)>72)break;
 }
 return {x,z};
}
function spawnReplacementSeal(){
 const {x,z}=randomSealSpawn();
 return makeSeal(x,z,"seal-respawn-"+(nextSealSpawnId++));
}
const INITIAL_SEAL_POPULATION=8;
for(let i=0;i<INITIAL_SEAL_POPULATION;i++)spawnReplacementSeal();
// Beluga pods: rounded white bodies, bulbous melons, small pectoral flippers and tail flukes.
const localBelugas=[];
function makeBeluga(x,z,id,size=1){
 const g=new THREE.Group();
 const white=new THREE.MeshStandardMaterial({color:0xe9e9df,roughness:.78});
 const pale=new THREE.MeshStandardMaterial({color:0xd5ddd8,roughness:.84});
 const dark=new THREE.MeshStandardMaterial({color:0x172326,roughness:.5});
 const body=new THREE.Mesh(new THREE.SphereGeometry(1,32,22),white);
 body.scale.set(.78,.78,2.05);body.position.y=0;body.castShadow=true;g.add(body);
 const melon=new THREE.Mesh(new THREE.SphereGeometry(.66,28,20),white);
 melon.scale.set(1,.9,.9);melon.position.set(0,.22,1.55);g.add(melon);
 const beak=new THREE.Mesh(new THREE.SphereGeometry(.28,20,14),pale);
 beak.scale.set(.82,.62,1.05);beak.position.set(0,-.02,2.02);g.add(beak);
 const mouth=new THREE.Mesh(new THREE.TorusGeometry(.19,.018,6,20,Math.PI),dark);
 mouth.position.set(0,-.16,2.18);mouth.rotation.x=Math.PI/2;g.add(mouth);
 const eyes=[];
 for(const side of [-1,1]){
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.055,12,10),dark);
  eye.position.set(side*.57,.28,1.78);g.add(eye);eyes.push(eye);
  const flipper=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),pale);
  flipper.scale.set(.48,.14,1.05);flipper.position.set(side*.72,-.28,.25);flipper.rotation.y=side*.18;g.add(flipper);
 }
 const tailRoot=new THREE.Group();tailRoot.position.set(0,0,-1.82);g.add(tailRoot);
 const fluke=new THREE.Mesh(new THREE.SphereGeometry(.52,18,12),white);
 fluke.scale.set(1.9,.12,.48);fluke.position.set(0,0,-.28);tailRoot.add(fluke);
 for(const side of [-1,1]){
  const lobe=new THREE.Mesh(new THREE.SphereGeometry(.34,16,10),white);
  lobe.scale.set(1.35,.12,.62);lobe.position.set(side*.48,0,-.3);lobe.rotation.y=side*.25;tailRoot.add(lobe);
 }
 const mist=new THREE.Group();
 const mistMat=new THREE.MeshBasicMaterial({color:0xf3fbff,transparent:true,opacity:0,depthWrite:false});
 for(let i=0;i<3;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.12+i*.025,10,8),mistMat);puff.position.set((i-1)*.12,.08+i*.055,0);puff.scale.set(1.4,.7,1);mist.add(puff);}
 mist.position.set(0,.82,1.55);g.add(mist);
 g.scale.setScalar(size);
 g.position.set(x,-2.05*size,z);
 g.userData={id,body,tailRoot,eyes,mist,mistMat,size,phase:Math.random()*Math.PI*2,speed:(.85+Math.random()*.35)*(size<.7?1.12:1),turn:Math.random()*6.28};
 scene.add(g);localBelugas.push(g);return g;
}
const belugaPodStarts=[[-12,-128],[-132,18],[18,132],[132,-18]];
for(let pod=0;pod<4;pod++){
 const c=belugaPodStarts[pod];
 const podSizes=[1.08,.82,.58];
 for(let j=0;j<3;j++)makeBeluga(c[0]+(j-1)*5,c[1]+(j%2?4:-4),"beluga-"+pod+"-"+j,podSizes[j]);
}
const localWalruses=[],walrusMeshes=new Map();
function makeWalrus(x,z,id){
 const g=new THREE.Group(),skin=new THREE.MeshStandardMaterial({color:0x76513d,roughness:.94}),muzzleMat=new THREE.MeshStandardMaterial({color:0x543c32,roughness:1}),ivory=new THREE.MeshStandardMaterial({color:0xe7ddc8,roughness:.42}),eyeMat=new THREE.MeshStandardMaterial({color:0x111414});
 const body=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),skin);body.scale.set(.78,.58,1.35);body.position.y=.42;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.46,18,14),skin);head.position.set(0,.6,1.04);g.add(head);
 const muzzle=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),muzzleMat);muzzle.scale.set(1,.68,.75);muzzle.position.set(0,.43,1.38);g.add(muzzle);
 for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.05,8,8),eyeMat);eye.position.set(side*.3,.77,1.25);g.add(eye);const tusk=new THREE.Mesh(new THREE.ConeGeometry(.075,.64,10),ivory);tusk.position.set(side*.18,.08,1.5);tusk.rotation.x=-.12;g.add(tusk);for(let j=0;j<3;j++){const whisker=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.27,5),ivory);whisker.position.set(side*(.2+j*.04),.48,1.63);whisker.rotation.z=side*(.45+j*.16);whisker.rotation.x=Math.PI/2;g.add(whisker);}const flipper=new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),muzzleMat);flipper.scale.set(.55,.16,1.25);flipper.position.set(side*.63,.17,-.38);g.add(flipper);}
 g.position.set(x,.42,z);g.userData={id,state:"swimming",phase:Math.random()*6.28,baseY:.42,homeX:x,homeZ:z,head,flippers:g.children.filter((o)=>o.geometry?.type==="SphereGeometry"&&o!==body&&o!==head&&o!==muzzle)};scene.add(g);localWalruses.push(g);walrusMeshes.set(id,g);return g;
}
for(let i=0;i<4;i++){const ice=iceFields[(i*19+11)%iceFields.length];makeWalrus(ice.x+(i%2?-.55:.55),ice.z+(i%3-.8)*.42,"walrus-"+i);}

let yaw=0,pitch=0,boatHeading=0,lookYaw=0,started=false,locked=false,velocity=0,rudderAngle=0,lastSend=0,onFoot=false,gunnerSeat=false;const playerPosition=new THREE.Vector3(),keys={},toastEl=document.querySelector("#toast");
const weapon=new THREE.Group();const gunMat=new THREE.MeshStandardMaterial({color:0x26343a,metalness:.72,roughness:.32}),woodMat=new THREE.MeshStandardMaterial({color:0x71543a,roughness:.72});
const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.78,16),gunMat);barrel.rotation.x=Math.PI/2;barrel.position.set(0,.02,-.42);weapon.add(barrel);const muzzleBrake=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.12,12),gunMat);muzzleBrake.rotation.x=Math.PI/2;muzzleBrake.position.set(0,.02,-.84);weapon.add(muzzleBrake);const foregrip=new THREE.Mesh(new THREE.BoxGeometry(.12,.13,.22),woodMat);foregrip.position.set(0,-.09,-.37);weapon.add(foregrip);const magazine=new THREE.Mesh(new THREE.BoxGeometry(.11,.22,.16),gunMat);magazine.position.set(0,-.18,-.1);weapon.add(magazine);const triggerGuard=new THREE.Mesh(new THREE.TorusGeometry(.065,.012,6,14),gunMat);triggerGuard.position.set(0,-.12,.01);weapon.add(triggerGuard);const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.18,8),gunMat);bolt.rotation.z=Math.PI/2;bolt.position.set(.1,.025,-.1);weapon.add(bolt);
const receiver=new THREE.Mesh(new THREE.BoxGeometry(.16,.15,.32),gunMat);receiver.position.set(0,-.025,-.12);weapon.add(receiver);
const stock=new THREE.Mesh(new THREE.BoxGeometry(.13,.13,.36),woodMat);stock.position.set(0,-.07,.18);weapon.add(stock);
const sight=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,.16),gunMat);sight.position.set(0,.11,-.27);weapon.add(sight);
const scopeTube=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.38,16),new THREE.MeshStandardMaterial({color:0x17252b,metalness:.85,roughness:.22}));scopeTube.rotation.x=Math.PI/2;scopeTube.position.set(0,.16,-.34);weapon.add(scopeTube);const scopeLens=new THREE.Mesh(new THREE.CircleGeometry(.066,20),new THREE.MeshStandardMaterial({color:0x6f9da2,metalness:.55,roughness:.12,transparent:true,opacity:.72}));scopeLens.position.set(0,.16,-.535);weapon.add(scopeLens);weapon.position.set(.42,-.34,-.58);camera.add(weapon);scene.add(camera);let aiming=false;const scopeOverlay=document.querySelector("#scopeOverlay");function setAiming(value){aiming=!!value;scopeOverlay?.classList.toggle("active",aiming);}
const muzzle=new THREE.PointLight(0xffc36b,0,5);muzzle.position.set(0,.02,-.84);weapon.add(muzzle);
document.addEventListener("pointerlockchange",()=>{locked=document.pointerLockElement===renderer.domElement;});
document.addEventListener("mousemove",e=>{if(!started||!locked)return;const sensitivity=.0024;lookYaw-=e.movementX*sensitivity;pitch=Math.max(-1.25,Math.min(1.15,pitch-e.movementY*sensitivity));if(boatRole==="passenger")passengerViewYaw=lookYaw;});
let audioCtx=null,engineOsc=null,engineGain=null,engineRumble=null,engineRumbleGain=null,enginePulse=null,enginePulseFilter=null,enginePulseGain=null,engineHarmonic=null,engineHarmonicGain=null,iceNoise=null,iceFilter=null,iceGain=null,iceLfo=null,iceLfoGain=null;
function initAudio(){if(audioCtx){audioCtx.resume();return;}audioCtx=new (window.AudioContext||window.webkitAudioContext)();engineOsc=audioCtx.createOscillator();engineOsc.type="triangle";engineOsc.frequency.value=22;engineGain=audioCtx.createGain();engineGain.gain.value=.0001;const engineLowpass=audioCtx.createBiquadFilter();engineLowpass.type="lowpass";engineLowpass.frequency.value=260;engineOsc.connect(engineLowpass).connect(engineGain).connect(audioCtx.destination);engineOsc.start();enginePulse=audioCtx.createOscillator();enginePulse.type="sawtooth";enginePulse.frequency.value=22;enginePulseFilter=audioCtx.createBiquadFilter();enginePulseFilter.type="bandpass";enginePulseFilter.frequency.value=520;enginePulseFilter.Q.value=.8;enginePulseGain=audioCtx.createGain();enginePulseGain.gain.value=.0001;enginePulse.connect(enginePulseFilter).connect(enginePulseGain).connect(audioCtx.destination);enginePulse.start();engineHarmonic=audioCtx.createOscillator();engineHarmonic.type="square";engineHarmonic.frequency.value=44;engineHarmonicGain=audioCtx.createGain();engineHarmonicGain.gain.value=.0001;const harmonicFilter=audioCtx.createBiquadFilter();harmonicFilter.type="lowpass";harmonicFilter.frequency.value=1050;engineHarmonic.connect(harmonicFilter).connect(engineHarmonicGain).connect(audioCtx.destination);engineHarmonic.start();engineRumble=audioCtx.createOscillator();engineRumble.type="triangle";engineRumble.frequency.value=26;engineRumbleGain=audioCtx.createGain();engineRumbleGain.gain.value=.0001;engineRumble.connect(engineRumbleGain).connect(audioCtx.destination);engineRumble.start();scheduleSealCall();const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate),samples=buffer.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(.35+Math.random()*.65);iceNoise=audioCtx.createBufferSource();iceNoise.buffer=buffer;iceNoise.loop=true;iceFilter=audioCtx.createBiquadFilter();iceFilter.type="bandpass";iceFilter.frequency.value=850;iceFilter.Q.value=.7;iceGain=audioCtx.createGain();iceGain.gain.value=.0001;iceNoise.connect(iceFilter).connect(iceGain).connect(audioCtx.destination);iceNoise.start();iceLfo=audioCtx.createOscillator();iceLfo.type="sine";iceLfo.frequency.value=3.2;iceLfoGain=audioCtx.createGain();iceLfoGain.gain.value=230;iceLfo.connect(iceLfoGain).connect(iceFilter.frequency);iceLfo.start();audioCtx.resume();}

let sealCallTimer=null;
function playSealCall(){if(!audioCtx||!started)return;const now=audioCtx.currentTime,duration=.45+Math.random()*.5,base=125+Math.random()*90,osc=audioCtx.createOscillator(),harm=audioCtx.createOscillator(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain(),vib=audioCtx.createOscillator(),vibGain=audioCtx.createGain();osc.type="sawtooth";harm.type="sine";osc.frequency.setValueAtTime(base,now);osc.frequency.exponentialRampToValueAtTime(base*.72,now+duration);harm.frequency.setValueAtTime(base*.5,now);harm.frequency.exponentialRampToValueAtTime(base*.42,now+duration);vib.frequency.value=6;vibGain.gain.value=base*.025;vib.connect(vibGain).connect(osc.frequency);filter.type="lowpass";filter.frequency.value=700;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.025,now+.07);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(filter);harm.connect(filter);filter.connect(gain).connect(audioCtx.destination);osc.start(now);harm.start(now);vib.start(now);osc.stop(now+duration+.02);harm.stop(now+duration+.02);vib.stop(now+duration+.02);}
function scheduleSealCall(){if(sealCallTimer)clearTimeout(sealCallTimer);sealCallTimer=setTimeout(()=>{if(!started||!audioCtx)return;let nearest=1e6;for(const s of localSeals){if(s.visible&&s.userData.state==="swimming")nearest=Math.min(nearest,s.position.distanceTo(camera.position));}if(nearest<105)playSealCall();scheduleSealCall();},5000+Math.random()*6500);}

function soundShot(){
 if(!audioCtx)return;
 const now=audioCtx.currentTime,ctx=audioCtx,sampleRate=ctx.sampleRate;
 // Layered, synthesized bolt-action report: sharp muzzle crack, low-frequency body thump,
 // short outdoor tail and a subtle mechanical action sound.
 const makeNoise=(duration,decayPower)=>{const buffer=ctx.createBuffer(1,Math.floor(sampleRate*duration),sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++){const p=i/data.length;data[i]=(Math.random()*2-1)*Math.pow(1-p,decayPower);}return buffer;};
 const crack=ctx.createBufferSource(),crackFilter=ctx.createBiquadFilter(),crackGain=ctx.createGain();
 crack.buffer=makeNoise(.19,3.8);crackFilter.type="highpass";crackFilter.frequency.setValueAtTime(950,now);crackFilter.frequency.exponentialRampToValueAtTime(260,now+.12);
 crackGain.gain.setValueAtTime(.0001,now);crackGain.gain.exponentialRampToValueAtTime(.78,now+.003);crackGain.gain.exponentialRampToValueAtTime(.0001,now+.19);
 crack.connect(crackFilter).connect(crackGain).connect(ctx.destination);crack.start(now);
 const thump=ctx.createOscillator(),thumpGain=ctx.createGain(),thumpFilter=ctx.createBiquadFilter();
 thump.type="sine";thump.frequency.setValueAtTime(92,now);thump.frequency.exponentialRampToValueAtTime(34,now+.16);thumpFilter.type="lowpass";thumpFilter.frequency.value=180;
 thumpGain.gain.setValueAtTime(.0001,now);thumpGain.gain.exponentialRampToValueAtTime(.52,now+.006);thumpGain.gain.exponentialRampToValueAtTime(.0001,now+.22);
 thump.connect(thumpFilter).connect(thumpGain).connect(ctx.destination);thump.start(now);thump.stop(now+.23);
 const tail=ctx.createBufferSource(),tailFilter=ctx.createBiquadFilter(),tailGain=ctx.createGain(),delay=ctx.createDelay(.35),feedback=ctx.createGain(),wet=ctx.createGain();
 tail.buffer=makeNoise(.34,1.7);tailFilter.type="bandpass";tailFilter.frequency.value=680;tailFilter.Q.value=.55;
 tailGain.gain.setValueAtTime(.0001,now);tailGain.gain.linearRampToValueAtTime(.13,now+.025);tailGain.gain.exponentialRampToValueAtTime(.0001,now+.34);
 delay.delayTime.value=.115;feedback.gain.value=.16;wet.gain.value=.22;
 tail.connect(tailFilter).connect(tailGain).connect(ctx.destination);tailFilter.connect(delay);delay.connect(wet).connect(ctx.destination);delay.connect(feedback).connect(delay);tail.start(now+.018);
 // Mechanical bolt lift / slide / lock sound follows the report.
 const boltNoise=ctx.createBufferSource(),boltFilter=ctx.createBiquadFilter(),boltGain=ctx.createGain();
 boltNoise.buffer=makeNoise(.11,2.2);boltFilter.type="bandpass";boltFilter.frequency.setValueAtTime(1450,now+.27);boltFilter.frequency.exponentialRampToValueAtTime(620,now+.38);boltFilter.Q.value=1.2;
 boltGain.gain.setValueAtTime(.0001,now);boltGain.gain.setValueAtTime(.0001,now+.265);boltGain.gain.exponentialRampToValueAtTime(.12,now+.285);boltGain.gain.exponentialRampToValueAtTime(.0001,now+.39);
 boltNoise.connect(boltFilter).connect(boltGain).connect(ctx.destination);boltNoise.start(now+.27);
}
function updateEngineSound(){if(!audioCtx)return;const power=Math.min(1,Math.abs(velocity)/8),now=audioCtx.currentTime;const rpm=650+power*4850,firingRate=rpm/30;engineOsc.frequency.setTargetAtTime(18+power*28,now,.16);engineGain.gain.setTargetAtTime(.012+power*.025,now,.2);enginePulse.frequency.setTargetAtTime(firingRate,now,.11);enginePulseFilter.frequency.setTargetAtTime(430+power*560,now,.18);enginePulseGain.gain.setTargetAtTime(.004+power*.018,now,.16);engineHarmonic.frequency.setTargetAtTime(firingRate*2,now,.12);engineHarmonicGain.gain.setTargetAtTime(.0015+power*.006,now,.2);engineRumble.frequency.setTargetAtTime(24+power*18,now,.2);engineRumbleGain.gain.setTargetAtTime(.006+power*.022,now,.22);let nearest=1e6;for(const ice of iceFields){const d=Math.hypot(boat.position.x-ice.x,boat.position.z-ice.z)-ice.radius;if(d<nearest)nearest=d;}const scrape=power>0.04&&nearest<3.8?Math.max(0,1-nearest/3.8)*Math.min(1,power*2):0;iceGain.gain.setTargetAtTime(scrape*.075,audioCtx.currentTime,.08);iceFilter.frequency.setTargetAtTime(500+scrape*1250+power*180,audioCtx.currentTime,.09);iceLfo.frequency.setTargetAtTime(2.5+scrape*9,audioCtx.currentTime,.12);}

const weatherTypes=["CLEAR","PARTLY CLOUDY","SNOW","RAIN","ARCTIC FOG","STORM"];let weatherIndex=0,weatherClock=0,nextWeatherChange=300+Math.random()*180;
const weatherGeo=new THREE.BufferGeometry(),weatherCount=850,weatherPositions=new Float32Array(weatherCount*3);
for(let i=0;i<weatherCount;i++){weatherPositions[i*3]=(Math.random()-.5)*150;weatherPositions[i*3+1]=Math.random()*42;weatherPositions[i*3+2]=(Math.random()-.5)*150;}
weatherGeo.setAttribute("position",new THREE.BufferAttribute(weatherPositions,3));
const weatherPoints=new THREE.Points(weatherGeo,new THREE.PointsMaterial({color:0xe7f3f5,size:.13,transparent:true,opacity:0,sizeAttenuation:true}));
scene.add(weatherPoints);
// A soft visible Arctic sun, with a subtle halo, follows the sky around the player.
const sunVisual=new THREE.Group();
const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(5.2,24,16),new THREE.MeshBasicMaterial({color:0xfff0c2}));
const sunHalo=new THREE.Mesh(new THREE.SphereGeometry(8.2,24,16),new THREE.MeshBasicMaterial({color:0xffe6a8,transparent:true,opacity:.13,depthWrite:false}));
sunVisual.add(sunHalo,sunDisc);scene.add(sunVisual);
// Soft golden sunlight glints across the water in the direction of the sun.
const sunGlare=new THREE.Group();
const glareMaterial=new THREE.MeshBasicMaterial({color:0xffedbd,transparent:true,opacity:.12,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
for(let i=0;i<7;i++){
 const glint=new THREE.Mesh(new THREE.CircleGeometry(1,32),glareMaterial);
 glint.rotation.x=-Math.PI/2;
 glint.scale.set(1.8+i*.72,1,5.5+i*4.2);
 glint.position.y=-.755+i*.001;
 sunGlare.add(glint);
}
scene.add(sunGlare);
// Low-poly soft cloud banks made from overlapping puffs. They drift past overhead.
const cloudGroups=[];
const cloudMat=new THREE.MeshStandardMaterial({color:0xe4edf0,roughness:1,transparent:true,opacity:.88});
const cloudShadeMat=new THREE.MeshStandardMaterial({color:0xaebfc6,roughness:1,transparent:true,opacity:.45});
for(let c=0;c<18;c++){
 const cloud=new THREE.Group(),puffs=4+(c%4);
 for(let p=0;p<puffs;p++){
  const puff=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),p%3===0?cloudShadeMat:cloudMat);
  const scale=.9+Math.random()*1.5;
  puff.scale.set(scale*1.65,scale*.48,scale*.95);
  puff.position.set((p-(puffs-1)/2)*1.65,(Math.random()-.5)*.55,(Math.random()-.5)*.8);
  cloud.add(puff);
 }
 cloud.position.set((Math.random()-.5)*180,31+Math.random()*24,(Math.random()-.5)*180);
 cloud.userData={speed:1.1+Math.random()*1.7,homeY:cloud.position.y,phase:Math.random()*6.28};
 scene.add(cloud);cloudGroups.push(cloud);
}
function setWeather(showToast=true){
 const w=weatherTypes[weatherIndex],conditions=document.querySelector("#conditions");
 if(conditions)conditions.textContent=w+" · −8°C";
 const cloudy=w==="PARTLY CLOUDY"?.55:w==="SNOW"?.72:w==="RAIN"?.88:w==="ARCTIC FOG"?.8:w==="STORM"?1:0;
 cloudGroups.forEach((c,i)=>{const opacity=THREE.MathUtils.clamp(cloudy+(Math.sin(i*8.3)*.08),0,1);c.children.forEach(p=>{p.material= p.material===cloudShadeMat?cloudShadeMat:cloudMat;p.material.opacity=(p.material===cloudShadeMat?.45:.88)*opacity;});});
 weatherPoints.material.opacity=w==="SNOW"?.88:w==="RAIN"?.55:w==="STORM"?.8:0;
 weatherPoints.material.size=w==="RAIN"?.075:.15;
 weatherPoints.material.color.set(w==="RAIN"?0x9fb9c5:0xeaf5f7);
 scene.fog.density=w==="ARCTIC FOG"?.012:w==="STORM"?.008:w==="SNOW"?.0045:.0025;
 scene.fog.color.set(w==="STORM"?0x526b78:w==="ARCTIC FOG"?0x9aaeb4:w==="PARTLY CLOUDY"?0x9aafb8:0x9db8c2);
 scene.background.copy(scene.fog.color);
 sun.intensity=w==="STORM"?.48:w==="ARCTIC FOG"?.8:w==="RAIN"?.95:w==="SNOW"?1.45:w==="PARTLY CLOUDY"?1.8:2.4;
 sunVisual.visible=w!=="ARCTIC FOG"&&w!=="STORM";
 sunDisc.material.color.set(w==="SNOW"?0xf4f2e9:0xfff0c2);
 sunHalo.material.opacity=w==="PARTLY CLOUDY"?.08:.13;
 waterMat.roughness=w==="STORM"?.22:w==="RAIN"?.27:.34;
 waterMat.color.set(w==="STORM"?0x172f3b:w==="RAIN"?0x244958:0x285867);
 if(showToast)toast("WEATHER: "+w);
}
function cycleWeather(){weatherIndex=(weatherIndex+1)%weatherTypes.length;weatherClock=0;nextWeatherChange=300+Math.random()*180;setWeather();}
function updateSky(dt,t){
 weatherClock+=dt;
 if(weatherClock>=nextWeatherChange){
  let next=Math.floor(Math.random()*weatherTypes.length);
  if(next===weatherIndex)next=(next+1)%weatherTypes.length;
  weatherIndex=next;weatherClock=0;nextWeatherChange=300+Math.random()*180;setWeather();
 }
 const cx=camera.position.x,cz=camera.position.z;
 const sunX=cx-105,sunZ=cz-145;
  sunVisual.position.set(sunX,camera.position.y+62,sunZ);
  sunGlare.visible=sunVisual.visible&&weatherIndex!==5;
  const glareStrength=weatherIndex===0?1:weatherIndex===1?.78:weatherIndex===2?.48:weatherIndex===3?.32:weatherIndex===4?.12:0;
  sunGlare.position.set(cx+(sunX-cx)*.34,-.75,cz+(sunZ-cz)*.34);
  sunGlare.rotation.y=Math.atan2(sunX-cx,sunZ-cz);
  glareMaterial.opacity=glareStrength*.105;
  sunGlare.scale.setScalar(1+Math.sin(t*.0007)*.045);
 sunVisual.rotation.set(0,0,0);
 cloudGroups.forEach(c=>{
  c.position.x+=c.userData.speed*dt;
  c.position.z+=Math.sin(t*.00008+c.userData.phase)*dt*.22;
  c.position.y=c.userData.homeY+Math.sin(t*.00012+c.userData.phase)*.55;
  if(c.position.x>cx+115)c.position.x=cx-115;
  if(c.position.z>cz+105)c.position.z=cz-105;
  if(c.position.z<cz-105)c.position.z=cz+105;
 });
}
const splashEffects=[];

// A small, short-lived blood tint floats on the surface when a swimming seal is hit.
function waterBloodSplat(x,z){
 const group=new THREE.Group();
 const shades=[0x8f1721,0xb32630,0x72131c];
 for(let i=0;i<5;i++){
  const radius=i===0?.115:.035+Math.random()*.035;
  const stain=new THREE.Mesh(new THREE.CircleGeometry(radius,12),new THREE.MeshBasicMaterial({color:shades[i%shades.length],transparent:true,opacity:i===0?.42:.5,depthWrite:false,side:THREE.DoubleSide}));
  stain.rotation.x=-Math.PI/2;
  stain.position.set((Math.random()-.5)*.24,.002+i*.0005,(Math.random()-.5)*.24);
  group.add(stain);
 }
 group.position.set(x,-.8,z);scene.add(group);
 const startedAt=performance.now();
 function fade(){
  const age=(performance.now()-startedAt)/1000;
  if(age>.95){scene.remove(group);group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});return;}
  group.position.y=-.8+oceanWave(x,z,performance.now())+.012;
  group.scale.setScalar(1+age*.28);
  group.children.forEach((o,i)=>{o.material.opacity=(i===0?.42:.5)*(1-age/.95);});
  requestAnimationFrame(fade);
 }
 requestAnimationFrame(fade);
}

function redHitSplat(target){const origin=target.position.clone().add(new THREE.Vector3(0,.28,0));const group=new THREE.Group();const red=new THREE.MeshBasicMaterial({color:0xb51f2b,transparent:true,opacity:.9,side:THREE.DoubleSide});const darkRed=new THREE.MeshBasicMaterial({color:0x751622,transparent:true,opacity:.82,side:THREE.DoubleSide});for(let i=0;i<9;i++){const angle=i*Math.PI*2/9+(Math.random()-.5)*.35, length=.18+Math.random()*.24, dot=new THREE.Mesh(new THREE.CircleGeometry(.045+Math.random()*.035,7),i%3===0?darkRed:red);dot.position.set(Math.cos(angle)*length,Math.sin(angle)*length,.015);dot.rotation.z=angle;group.add(dot);}const center=new THREE.Mesh(new THREE.CircleGeometry(.09,10),darkRed);group.add(center);group.position.copy(origin);group.quaternion.copy(camera.quaternion);scene.add(group);const ring=new THREE.Mesh(new THREE.RingGeometry(.13,.2,18),new THREE.MeshBasicMaterial({color:0xd33b42,transparent:true,opacity:.9,side:THREE.DoubleSide}));ring.position.copy(origin);ring.quaternion.copy(camera.quaternion);scene.add(ring);const startedAt=performance.now();function fade(){const age=(performance.now()-startedAt)/1000;if(age>.42){scene.remove(group,ring);group.traverse(o=>{if(o.material)o.material.dispose();if(o.geometry)o.geometry.dispose();});ring.material.dispose();ring.geometry.dispose();return;}group.scale.setScalar(1+age*.7);group.children.forEach(o=>o.material.opacity=Math.max(0,.9*(1-age/.42)));ring.scale.setScalar(1+age*2.8);ring.material.opacity=Math.max(0,.9*(1-age/.42));requestAnimationFrame(fade);}requestAnimationFrame(fade);}

function sealDiveSplash(x,z,intensity=1){
 const point=new THREE.Vector3(x,-.72,z),ring=new THREE.Mesh(new THREE.TorusGeometry(.12,.028,6,24),new THREE.MeshBasicMaterial({color:0xd6eef0,transparent:true,opacity:.95}));
 ring.rotation.x=-Math.PI/2;ring.position.copy(point);scene.add(ring);
 const drops=[];for(let i=0;i<18;i++){const drop=new THREE.Mesh(new THREE.SphereGeometry(.035+Math.random()*.045,7,5),new THREE.MeshBasicMaterial({color:0xd4e9ed,transparent:true,opacity:.95}));
 drop.position.set(x,-.68,z);scene.add(drop);const a=Math.random()*Math.PI*2,sp=(.65+Math.random()*1.7)*intensity;drops.push({mesh:drop,v:new THREE.Vector3(Math.cos(a)*sp,.9+Math.random()*2.1,Math.sin(a)*sp)});}
 splashEffects.push({ring,drops,age:0});
}
function bulletSplash(ray){const plane=new THREE.Plane(new THREE.Vector3(0,1,0),.8),point=new THREE.Vector3();if(!ray.ray.intersectPlane(plane,point)||point.distanceTo(camera.position)>230)return;const ring=new THREE.Mesh(new THREE.TorusGeometry(.08,.018,5,20),new THREE.MeshBasicMaterial({color:0xc4e0e5,transparent:true,opacity:.9}));ring.rotation.x=-Math.PI/2;ring.position.copy(point);ring.position.y=-.77;scene.add(ring);const drops=[];for(let i=0;i<9;i++){const drop=new THREE.Mesh(new THREE.SphereGeometry(.035+Math.random()*.025,6,5),new THREE.MeshBasicMaterial({color:0xc5e2e8,transparent:true}));drop.position.copy(point);drop.position.y=-.68;scene.add(drop);drops.push({mesh:drop,v:new THREE.Vector3((Math.random()-.5)*1.7,.8+Math.random()*1.6,(Math.random()-.5)*1.7)});}splashEffects.push({ring,drops,age:0});}
function updateEffects(dt,t){const p=weatherGeo.attributes.position;for(let i=0;i<weatherCount;i++){let j=i*3;p.array[j]+=Math.sin(t*.0002+i)*.006;p.array[j+1]-=(weatherTypes[weatherIndex]==="RAIN"||weatherTypes[weatherIndex]==="STORM"?18:weatherTypes[weatherIndex]==="SNOW"?2.2:0)*dt;if(p.array[j+1]<0){p.array[j+1]=35+Math.random()*10;p.array[j]=(Math.random()-.5)*150;p.array[j+2]=(Math.random()-.5)*150;}}weatherPoints.position.set(camera.position.x,0,camera.position.z);p.needsUpdate=true;for(let i=splashEffects.length-1;i>=0;i--){const e=splashEffects[i];e.age+=dt;e.ring.scale.setScalar(1+e.age*5);e.ring.material.opacity=Math.max(0,1-e.age);for(const d of e.drops){d.v.y-=4*dt;d.mesh.position.addScaledVector(d.v,dt);d.mesh.material.opacity=Math.max(0,1-e.age*1.7);}if(e.age>.85){scene.remove(e.ring);e.ring.geometry.dispose();e.ring.material.dispose();for(const d of e.drops){scene.remove(d.mesh);d.mesh.geometry.dispose();d.mesh.material.dispose();}splashEffects.splice(i,1);}}}

function toast(s){toastEl.textContent=s;toastEl.classList.add("show");setTimeout(()=>toastEl.classList.remove("show"),1900);}
function setSealState(id,state){let s=sealMeshes.get(id);if(!s)return;const u=s.userData,previous=u.state;u.state=state;if(state==="harvested"){s.visible=false;}else{s.visible=true;if(state==="shot"&&previous!=="shot"){u.shotAt=performance.now();u.shotStartY=s.position.y;u.shotStartZ=s.rotation.z;u.shotStartX=s.rotation.x;u.health=0;updateSealHealthBar(s);}else if(state!=="shot"){u.shotAt=0;s.rotation.z=state==="harpooned"?Math.PI*.18:0;s.rotation.x=0;if(state==="swimming")s.position.y=-.1;}}}
function setWalrusState(id,state){const w=walrusMeshes.get(id);if(!w)return;w.userData.state=state;if(state==="harvested"){w.visible=false;return;}w.visible=true;if(state==="shot"||state==="dead"){w.rotation.z=Math.PI*.48;w.rotation.x=.12;w.position.y=.08;w.userData.head.rotation.x=-.18;}else{w.rotation.z=0;w.rotation.x=0;w.position.y=w.userData.baseY;w.userData.head.rotation.x=0;}}
let myId=null,lobbyPlayers=[],boatRole="driver",joinedBoatId=null,desiredBoatId="own",passengerViewYaw=0,roomId=null,roomJoined=false,selectedRoomId=null,serverList=[];
function renderServerList(){
 const list=document.querySelector("#serverList");if(!list)return;
 if(!serverList.length){list.innerHTML='<p class="lobby-empty">No active servers yet. Start one to open a lobby.</p>';return;}
 list.innerHTML=serverList.map(s=>'<button class="server-row" data-room="'+s.id+'" '+(s.players>=s.maxPlayers?'disabled':'')+'><span><strong>'+String(s.host||"Arctic Explorer").replace(/[&<>"]/g,"")+'</strong><small>'+s.players+' / '+s.maxPlayers+' PLAYERS</small></span><b>'+(s.players>=s.maxPlayers?'FULL':'JOIN')+'</b></button>').join('');
 list.querySelectorAll("[data-room]").forEach(el=>el.addEventListener("click",()=>{selectedRoomId=el.dataset.room;document.querySelectorAll(".server-row").forEach(b=>b.classList.toggle("selected",b===el));document.querySelector("#launch").textContent="JOIN SELECTED SERVER";}));
}
function renderLobby(){
 const list=document.querySelector("#lobbyBoats");if(!list)return;
 const boats=lobbyPlayers.filter(p=>p.role!=="passenger"&&p.id!==myId);
 let html='<button class="lobby-boat '+(desiredBoatId==="own"?"selected":"")+'" data-boat="own"><span><strong>START YOUR OWN LUND</strong><br><small>Be the driver · 1 passenger seat</small></span><small>NEW BOAT</small></button>';
 if(!boats.length)html+='<p class="lobby-empty">No other boats are available yet. Start your own boat or wait for another player.</p>';
 for(const p of boats){const full=!!p.passengerId;html+='<button class="lobby-boat '+(desiredBoatId===p.id?"selected":"")+'" data-boat="'+p.id+'" '+(full?"disabled":"")+'><span><strong>'+String(p.name||"Explorer").replace(/[&<>"]/g,"")+' · '+String(p.boatType||"lund").toUpperCase()+'</strong><br><small>'+ (full?"Passenger seat full":"Join as passenger")+'</small></span><small>'+(full?"FULL":"OPEN SEAT")+'</small></button>';}
 list.innerHTML=html;
 list.querySelectorAll("[data-boat]").forEach(el=>el.addEventListener("click",()=>{desiredBoatId=el.dataset.boat;renderLobby();}));
}
function connect(){
 let proto=location.protocol==="https:"?"wss":"ws",ws=new WebSocket(`${proto}://${location.host}`);
 ws.addEventListener("open",()=>{document.querySelector("#connection").textContent="ONLINE";ws.send(JSON.stringify({type:"listRooms"}));});
 ws.addEventListener("close",()=>document.querySelector("#connection").textContent="OFFLINE");
 ws.addEventListener("message",e=>{let m=JSON.parse(e.data);
  if(m.type==="welcome"){myId=m.id;roomId=m.roomId;roomJoined=true;document.querySelector("#serverStatus").textContent=m.created?"YOUR SERVER IS READY":"JOINED SERVER";applySnapshot(m.snapshot);}
  if(m.type==="snapshot")applySnapshot(m);if(m.type==="serverList"){serverList=m.servers||[];renderServerList();}
  if(m.type==="playerState"||m.type==="join"){const p=m.player;if(p.id!==myId){const ix=lobbyPlayers.findIndex(x=>x.id===p.id);if(ix<0)lobbyPlayers.push(p);else lobbyPlayers[ix]=p;updateOther(p);renderLobby();}}
  if(m.type==="boardResult"){if(m.ok){boatRole=m.role;joinedBoatId=m.boatId;passengerViewYaw=0;lookYaw=0;gunnerSeat=false;toast(boatRole==="passenger"?"PASSENGER SEAT RESERVED":"YOUR BOAT IS READY");}else{toast(m.reason||"Could not join that boat");started=false;document.querySelector("#intro").classList.remove("hidden");document.querySelector("#hud").classList.add("hidden");}}
  if(m.type==="leave"){lobbyPlayers=lobbyPlayers.filter(p=>p.id!==m.id);let b=otherBoats.get(m.id);if(b){scene.remove(b.group);otherBoats.delete(m.id);}renderLobby();}
  if(m.type==="sealUpdate")setSealState(m.seal.id,m.seal.state);
  if(m.type==="walrusUpdate")setWalrusState(m.walrus.id,m.walrus.state);
  if(m.type==="event"&&m.playerId!==myId)toast("CREW ACTION: "+m.action.toUpperCase());
  if(m.type==="roomError"){toast(m.reason);document.querySelector("#serverStatus").textContent=m.reason;started=false;document.querySelector("#intro").classList.remove("hidden");document.querySelector("#hud").classList.add("hidden");}if(m.type==="full")toast("SERVER FULL — 15 PLAYERS");
 });
 function applySnapshot(s){
  lobbyPlayers=s.players||[];lobbyPlayers.forEach(p=>{if(p.id!==myId)updateOther(p);});if(boatRole==="passenger"&&joinedBoatId){const owner=lobbyPlayers.find(p=>p.id===joinedBoatId);if(owner){boat.position.set(owner.x,-.3,owner.z);boat.rotation.y=owner.rot||0;yaw=(owner.rot||0)+passengerViewYaw;lookYaw=passengerViewYaw;}}
  (s.seals||[]).forEach(s=>setSealState(s.id,s.state));(s.walruses||[]).forEach(w=>setWalrusState(w.id,w.state));
  document.querySelector("#crew").textContent=lobbyPlayers.length+" / 15";renderLobby();
 }
 function updateOther(p){
  const key=p.role==="passenger"?p.boatId:p.id;if(!key||key===myId)return;
  let item=otherBoats.get(key);
  if(!item){const group=makeBoat(p.boatType||"lund",0x8bb9b4);scene.add(group);item={group};otherBoats.set(key,item);}
  item.group.position.set(p.x,-.3,p.z);item.group.rotation.y=p.rot||0;
 }
 return {send:m=>{if(ws.readyState===1)ws.send(JSON.stringify(m));}};
}
let net=connect();
document.querySelector("#createServer").addEventListener("click",()=>{if(net)net.send({type:"createRoom"});});
document.querySelector("#launch").addEventListener("click",()=>{
 if(started)return;if(!net){toast("CONNECTING TO SERVER");return;}
 if(!roomJoined){if(selectedRoomId)net.send({type:"joinRoom",roomId:selectedRoomId});else{toast("SELECT A SERVER OR START YOUR OWN");return;}return;}
 if(desiredBoatId==="own")net.send({type:"ownBoat"});else net.send({type:"board",target:desiredBoatId});
 started=true;document.querySelector("#intro").classList.add("hidden");document.querySelector("#hud").classList.remove("hidden");initAudio();renderer.domElement.requestPointerLock?.();toast("JOINING CREW…");
});
function nearestSeal(max=60,state="swimming"){let best=null,d=1e9;for(let s of localSeals){if(!s.visible||s.userData.state!==state)continue;let q=s.position.distanceTo(boat.position);if(q<d){d=q;best=s;}}return d<max?best:null;}
let selectedWeapon="rifle",activeHarpoon=null,towTarget=null,towProgress=0;
function switchWeapon(kind){selectedWeapon=kind;if(kind!=="rifle")setAiming(false);weapon.visible=kind==="rifle"&&!aiming;if(heldHarpoon)heldHarpoon.visible=kind==="harpoon";document.querySelector("#weaponName").textContent=kind==="harpoon"?"HARPOON":"RIFLE";toast(kind==="harpoon"?"HARPOON EQUIPPED":"RIFLE EQUIPPED");}
function makeHarpoonMesh(){
 const g=new THREE.Group(),shaftMat=new THREE.MeshStandardMaterial({color:0xb9c7c7,metalness:.75,roughness:.3}),tipMat=new THREE.MeshStandardMaterial({color:0xd5dedb,metalness:.8}),barbMat=new THREE.MeshStandardMaterial({color:0x82989a,metalness:.7});
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.95,8),shaftMat);shaft.rotation.x=Math.PI/2;g.add(shaft);
 const tip=new THREE.Mesh(new THREE.ConeGeometry(.075,.24,8),tipMat);tip.rotation.x=-Math.PI/2;tip.position.z=-.57;g.add(tip);
 const barb=new THREE.Mesh(new THREE.ConeGeometry(.045,.16,6),barbMat);barb.rotation.x=Math.PI/2;barb.position.z=.25;g.add(barb);
 const grip=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.2,8),new THREE.MeshStandardMaterial({color:0x5d4935,roughness:.85}));grip.rotation.x=Math.PI/2;grip.position.z=.36;g.add(grip);
 return g;
}
let heldHarpoon=makeHarpoonMesh(),throwAnim=0,towRig=null;
heldHarpoon.scale.setScalar(.82);heldHarpoon.position.set(.48,-.36,-.62);heldHarpoon.rotation.z=-.12;camera.add(heldHarpoon);heldHarpoon.visible=false;
function makeHarpoonBuoy(){
 const g=new THREE.Group(),orange=new THREE.MeshStandardMaterial({color:0xf07828,roughness:.55}),dark=new THREE.MeshStandardMaterial({color:0x303d40,roughness:.65});
 const floatBody=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12),orange);floatBody.scale.set(1,.72,1.22);g.add(floatBody);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.12,12),dark);cap.position.y=.17;g.add(cap);
 const eye=new THREE.Mesh(new THREE.TorusGeometry(.075,.018,6,12),dark);eye.position.y=.22;eye.rotation.x=Math.PI/2;g.add(eye);
 return g;
}
function makeHarpoonRig(){
 const mesh=makeHarpoonMesh(),buoy=makeHarpoonBuoy(),ropeMat=new THREE.LineBasicMaterial({color:0xddd3b6,transparent:true,opacity:.95});
 const rope=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),ropeMat);
 scene.add(mesh,buoy,rope);return {mesh,buoy,rope,floatPosition:new THREE.Vector3(),position:mesh.position.clone(),velocity:new THREE.Vector3(),age:0,latched:false,floatOnly:false,expires:0,target:null};
}
function updateHarpoonRig(rig,t){
 if(!rig)return;
 const direction=rig.velocity.lengthSq()>.001?rig.velocity.clone().normalize():new THREE.Vector3(0,0,-1);
 if(rig.latched&&rig.target){
  rig.position.copy(rig.target.position).add(new THREE.Vector3(0,.22,0));rig.mesh.position.copy(rig.position);
  const away=rig.position.clone().sub(boat.position);away.y=0;if(away.lengthSq()<.01)away.set(0,0,1);away.normalize();
  rig.floatPosition.copy(rig.position).addScaledVector(away,2.15);
 }else if(rig.floatOnly){
  rig.floatPosition.y=.05+oceanWave(rig.floatPosition.x,rig.floatPosition.z,t)*.08;
 }else{
  rig.floatPosition.copy(rig.position).addScaledVector(direction,-2.05);
  rig.floatPosition.y=Math.max(rig.position.y-.08,.04+oceanWave(rig.floatPosition.x,rig.floatPosition.z,t)*.06);
 }
 rig.buoy.position.copy(rig.floatPosition);rig.buoy.position.y+=Math.sin(t*.004+rig.age)*.045;rig.buoy.rotation.z=Math.sin(t*.002+rig.age)*.08;
 if(!rig.floatOnly){rig.rope.geometry.setFromPoints([rig.position,rig.floatPosition]);rig.rope.visible=true;}else{rig.rope.visible=false;}
}
function fireHarpoon(){
 if(activeHarpoon){toast("HARPOON ALREADY IN FLIGHT");return;}
 if(towRig?.floatOnly){toast("RETRIEVE YOUR FLOAT FIRST — GET CLOSE AND PRESS E");return;}
 if(towRig){toast("HARPOON IS STILL ATTACHED — TOW OR HARVEST FIRST");return;}
 const origin=camera.position.clone(),direction=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion).normalize(),rig=makeHarpoonRig();
 rig.position.copy(origin).addScaledVector(direction,.8);rig.mesh.position.copy(rig.position);rig.velocity.copy(direction.multiplyScalar(27).add(new THREE.Vector3(0,1.4,0)));rig.age=0;
 rig.floatPosition.copy(rig.position).addScaledVector(rig.velocity.clone().normalize(),-2.05);activeHarpoon=rig;throwAnim=.28;heldHarpoon.visible=true;
 toast("HARPOON THROWN — FLOAT AND LINE DEPLOYED");
}
function updateHarpoonFlight(dt,t){
 if(!activeHarpoon)return;const h=activeHarpoon;h.age+=dt;h.velocity.y-=9.8*dt;h.position.addScaledVector(h.velocity,dt);h.mesh.position.copy(h.position);
 const direction=h.velocity.clone().normalize();h.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,-1),direction);
 let hit=null,best=1.35;for(const s of localSeals){if(!s.visible||s.userData.state!=="shot")continue;const d=s.position.clone().add(new THREE.Vector3(0,.1,0)).distanceTo(h.position);if(d<best){best=d;hit=s;}}
 if(hit){net?.send({type:"action",action:"harpoon",target:hit.userData.id});towTarget=hit;towProgress=0;h.latched=true;h.target=hit;h.position.copy(hit.position).add(new THREE.Vector3(0,.22,0));h.mesh.position.copy(h.position);towRig=h;activeHarpoon=null;toast("HARPOON CONNECTED — FLOAT DEPLOYED — PRESS R TO TOW");return;}
 if(h.position.y<-.65||h.age>4.5){h.floatOnly=true;h.expires=performance.now()+9000;h.floatPosition.set(h.position.x,.05,h.position.z);scene.remove(h.mesh);towRig=h;activeHarpoon=null;toast("HARPOON FLOATING — THROW AGAIN WHEN READY");}
}
function updateTowRig(t){
 if(!towRig)return;updateHarpoonRig(towRig,t);

}
function beginTow(){if(!towTarget||!towTarget.visible||towTarget.userData.state!=="harpooned"){towTarget=nearestSeal(24,"harpooned");towProgress=0;}if(!towTarget){toast("HARPOON A SEAL FIRST");return;}let closest=iceFields[0],best=Infinity;for(const ice of iceFields){const d=Math.hypot(towTarget.position.x-ice.x,towTarget.position.z-ice.z);if(d<best){best=d;closest=ice;}}const dx=towTarget.position.x-closest.x,dz=towTarget.position.z-closest.z,len=Math.hypot(dx,dz)||1;towTarget.userData.towEnd=new THREE.Vector3(closest.x+dx/len*(closest.radius*.72),-.05,closest.z+dz/len*(closest.radius*.72));towProgress=0;toast("TOW LINE TIGHT — PULLING TO ICE");}
function harvestAtIce(){if(!towTarget||!towTarget.visible||!towTarget.userData.towEnd||towTarget.position.distanceTo(towTarget.userData.towEnd)>.8){toast("TOW THE SEAL UP TO THE ICE FIRST — PRESS R");return;}if(towTarget.position.distanceTo(boat.position)>18){toast("MOVE BOAT CLOSER TO THE ICE");return;}net?.send({type:"action",action:"butcher",target:towTarget.userData.id});toast("SEAL PULLED ONTO ICE — HARVEST COMPLETE");document.querySelector("#objective").textContent="Seal brought onto ice · harvest logged";if(towRig){scene.remove(towRig.mesh,towRig.buoy,towRig.rope);towRig=null;}towTarget=null;towProgress=0;}
const aimRay=new THREE.Raycaster();
let lastShotAt=0;
function updateSealHealthBar(seal,headshot=false){
 const panel=document.querySelector("#sealHealth");if(!panel)return;
 panel.classList.remove("hidden");panel.querySelector("#sealHealthName").textContent="BEARDED SEAL";
 const health=seal.userData.health??2,max=seal.userData.maxHealth??2,pct=Math.max(0,health/max*100);
 panel.querySelector("#sealHealthFill").style.width=pct+"%";
 panel.querySelector("#sealHealthText").textContent=health>0?health+" / "+max+" HITS REMAINING":(headshot?"HEADSHOT":"DOWN");
 panel.dataset.state=health===0?"down":"hit";
 clearTimeout(updateSealHealthBar.timer);updateSealHealthBar.timer=setTimeout(()=>panel.classList.add("hidden"),6500);
}
const liveBullets=[];
const bulletGeometry=new THREE.SphereGeometry(.035,6,5);
const bulletMaterial=new THREE.MeshBasicMaterial({color:0xffd28a});
const bulletSegment=new THREE.Vector3(),bulletToTarget=new THREE.Vector3(),bulletClosest=new THREE.Vector3();
const sealLocalStart=new THREE.Vector3(),sealLocalEnd=new THREE.Vector3(),sealLocalHead=new THREE.Vector3(),sealLocalOrigin=new THREE.Vector3();
function segmentSphereHitT(start,end,center,radius){
 const direction=new THREE.Vector3().subVectors(end,start),offset=new THREE.Vector3().subVectors(start,center);
 const a=direction.lengthSq(),b=offset.dot(direction),c=offset.lengthSq()-radius*radius;
 if(c<=0)return 0;
 if(a<1e-10)return null;
 const discriminant=b*b-a*c;
 if(discriminant<0)return null;
 const t=(-b-Math.sqrt(discriminant))/a;
 return t>=0&&t<=1?t:null;
}
function applyBulletHit(chosen,chosenType,impactPoint){
 redHitSplat(chosen);
 if(chosenType==="sealHead"||chosenType==="sealBody"){
  const seal=chosen,headshot=chosenType==="sealHead";
  waterBloodSplat(seal.position.x,seal.position.z);
  seal.userData.health=headshot?0:Math.max(0,(seal.userData.health??2)-1);
  updateSealHealthBar(seal,headshot);
  if(headshot||seal.userData.health===0){
   setSealState(seal.userData.id,"shot");net?.send({type:"action",action:"shoot",target:seal.userData.id});
   toast(headshot?"HEADSHOT — ONE HIT — HARPOON READY":"SECOND BODY HIT — SEAL DOWN — HARPOON READY");
  }else{
   // Keep a wounded seal visible and hittable so the player can land the
   // required second body shot instead of it disappearing after one hit.
   const u=seal.userData;u.woundedEscape=false;u.woundedDive=false;
   seal.visible=true;
   toast("BODY HIT — ONE MORE SHOT TO BRING THE SEAL DOWN");
  }
 }else{setWalrusState(chosen.userData.id,"shot");net?.send({type:"action",action:"shootWalrus",target:chosen.userData.id});toast("WALRUS DOWN — HIT CONFIRMED");}
}
function updateBulletProjectiles(dt){
 for(let i=liveBullets.length-1;i>=0;i--){
  const b=liveBullets[i],previous=b.position;
  // Rifle rounds travel straight; do not apply gravity/bullet drop.
  b.position.addScaledVector(b.velocity,dt);b.age+=dt;b.mesh.position.copy(b.position);
  bulletSegment.subVectors(b.position,previous);
  const segmentLengthSq=bulletSegment.lengthSq();
  let chosen=null,chosenType="",best=Infinity,impact=null;
  const check=(obj,type,radius)=>{
   if(!obj.visible||obj.userData.state!=="swimming")return;
   obj.getWorldPosition(bulletToTarget);
   const t=segmentLengthSq>0?THREE.MathUtils.clamp(bulletToTarget.sub(previous).dot(bulletSegment)/segmentLengthSq,0,1):0;
   bulletClosest.copy(previous).addScaledVector(bulletSegment,t);
   const dSq=bulletClosest.distanceToSquared(bulletToTarget);
   if(dSq<radius*radius&&t<best){best=t;chosen=obj;chosenType=type;impact=bulletClosest.clone();}
  };
  // Sweep the bullet segment against the actual head and body mesh transforms.
  // Transforming into each mesh's local space accounts for the model's true scale,
  // rotation and parent movement, avoiding a drifting/misaligned swimming hitbox.
  for(const seal of localSeals){
   if(!seal.visible||seal.userData.state!=="swimming")continue;
   seal.updateWorldMatrix(true,true);
   const testSealPart=(part,radius,type)=>{
    part.updateWorldMatrix(true,false);
    sealLocalStart.copy(previous);part.worldToLocal(sealLocalStart);
    sealLocalEnd.copy(b.position);part.worldToLocal(sealLocalEnd);
    const hitT=segmentSphereHitT(sealLocalStart,sealLocalEnd,sealLocalOrigin,radius);
    if(hitT!==null&&hitT<best){
     best=hitT;chosen=seal;chosenType=type;
     impact.copy(previous).addScaledVector(bulletSegment,hitT);
    }
   };
   // Slightly forgiving head radius makes the small exposed head reliably hittable.
   testSealPart(seal.userData.head,.58,"sealHead");
   // Keep the torso hit volume active even while its rendered mesh is
   // hidden below the surface, so surfaced seals can take body hits.
   testSealPart(seal.userData.body,1.05,"sealBody");
  }
  for(const walrus of localWalruses)check(walrus,"walrus",1.05);
  if(chosen){scene.remove(b.mesh);liveBullets.splice(i,1);applyBulletHit(chosen,chosenType,impact);continue;}
  if(b.position.y<-.8||b.age>3.2||b.position.distanceToSquared(b.origin)>62500){
   const rayDirection=b.velocity.clone().normalize();
   bulletSplash({ray:new THREE.Ray(b.origin,rayDirection)});
   scene.remove(b.mesh);liveBullets.splice(i,1);
  }
 }
}
function shootSeal(){
 const now=performance.now();if(now-lastShotAt<260)return;lastShotAt=now;
 camera.updateMatrixWorld(true);aimRay.setFromCamera(new THREE.Vector2(0,0),camera);
 soundShot();weapon.position.z=-.49;setTimeout(()=>weapon.position.z=-.58,75);muzzle.intensity=4;setTimeout(()=>muzzle.intensity=0,65);
 const origin=aimRay.ray.origin.clone(),direction=aimRay.ray.direction.clone().normalize();
 if(liveBullets.length>=5){const oldest=liveBullets.shift();scene.remove(oldest.mesh);}
 const mesh=new THREE.Mesh(bulletGeometry,bulletMaterial);
 mesh.position.copy(origin);scene.add(mesh);
 liveBullets.push({mesh,position:origin.clone(),origin,velocity:direction.multiplyScalar(115),age:0});
 toast("SHOT FIRED — STRAIGHT-FLIGHT RIFLE");
}
function scanBeluga(){
 camera.updateMatrixWorld(true);
 const forward=new THREE.Vector3();camera.getWorldDirection(forward);
 let best=null,bestScore=-Infinity,bestDistance=Infinity;
 for(const whale of localBelugas){
  if(!whale.visible)continue;
  const point=whale.getWorldPosition(new THREE.Vector3());
  const offset=point.sub(camera.position),distance=offset.length();
  if(distance>65||distance<1)continue;
  const alignment=forward.dot(offset.normalize());
  if(alignment<.965)continue;
  const score=alignment-distance*.0008;
  if(score>bestScore){best=whale;bestScore=score;bestDistance=distance;}
 }
 const panel=document.querySelector("#belugaTrack");
 if(!best){toast("NO BELUGAS IN VIEW — SCAN THE OPEN WATER");return;}
 const size=best.userData.size||1,label=size>1?"LARGE ADULT":size<.7?"CALF":"JUVENILE";
 const quality=Math.round(THREE.MathUtils.clamp((1-bestDistance/75)*100,8,98));
 panel.classList.remove("hidden");
 document.querySelector("#belugaTrackName").textContent="BELUGA "+label;
 document.querySelector("#belugaTrackText").textContent=bestDistance.toFixed(0)+" M · TRACK "+quality+"%";
 document.querySelector("#belugaTrackFill").style.width=quality+"%";
 clearTimeout(scanBeluga.timer);scanBeluga.timer=setTimeout(()=>panel.classList.add("hidden"),6500);
 toast("BELUGA POD TRACKED — "+label);
 document.querySelector("#objective").textContent="Tracking "+label.toLowerCase()+" · keep the pod in sight";
}
function knifeHarvest(){harvestAtIce();}
document.addEventListener("keydown",e=>{keys[e.code]=true;if(!started)return;if(e.code==="KeyV"&&!e.repeat&&boatRole==="driver"&&!onFoot){gunnerSeat=!gunnerSeat;setAiming(false);yaw=boatHeading;toast(gunnerSeat?"GUNNER MODE — 1 RIFLE · 2 HARPOON · CLICK / G TO USE":"DRIVER MODE — W A S D TO DRIVE · V TO SHOOT");document.querySelector("#objective").textContent=gunnerSeat?"Gunner seat: 1 rifle, 2 harpoon, click to shoot, G to throw · V to drive":"Driving the Lund: look around freely · press V to switch to shooting / harpooning";}if(e.code==="KeyB"){scanBeluga();}if(e.code==="KeyF"){net?.send({type:"action",action:"flare"});toast("FLARE LAUNCHED");}if(e.code==="KeyE"){if(boatRole==="passenger"){toast("YOU ARE RIDING AS A PASSENGER — THE DRIVER CONTROLS THE BOAT");return;}if(towRig?.floatOnly){const d=Math.hypot(boat.position.x-towRig.floatPosition.x,boat.position.z-towRig.floatPosition.z);if(d<5.5){scene.remove(towRig.mesh,towRig.buoy,towRig.rope);towRig=null;toast("HARPOON FLOAT RETRIEVED — HARPOON READY");document.querySelector("#objective").textContent="Harpoon recovered · ready to throw";}else toast("FLOAT IS TOO FAR — DRIVE CLOSER TO RETRIEVE IT");return;}if(onFoot){const d=Math.hypot(playerPosition.x-boat.position.x,playerPosition.z-boat.position.z);if(d<4.8){onFoot=false;velocity=0;toast("BACK ABOARD — PRESS W TO DRIVE");document.querySelector("#objective").textContent="Explore the Arctic ice";}else toast("BOAT IS TOO FAR — WALK BACK TO IT");return;}let nearest=null,nearestD=1e9;for(const ice of iceFields){const d=Math.hypot(boat.position.x-ice.x,boat.position.z-ice.z);if(d<ice.radius+4.8&&d<nearestD){nearest=ice;nearestD=d;}}if(nearest){const dx=boat.position.x-nearest.x,dz=boat.position.z-nearest.z,len=Math.max(.001,Math.hypot(dx,dz));const lx=dx/len*.78,lz=dz/len*.78,co=Math.cos(nearest.rotation||0),si=Math.sin(nearest.rotation||0),localX=lx*co+lz*si,localZ=-lx*si+lz*co;playerPosition.set(nearest.x+localX*nearest.sx*.78,0,nearest.z+localZ*nearest.sz*.78);onFoot=true;velocity=0;toast("ON THE ICE — WASD TO WALK · E TO BOARD");document.querySelector("#objective").textContent="Explore the ice · return to the boat to board";return;}let t=nearestSeal(22,"swimming");if(t){toast("WILDLIFE SCANNED");document.querySelector("#objective").textContent="Wildlife sighted";}else toast("DRIVE CLOSER TO AN ICE FLOE TO GET OUT");}if(e.code==="Digit1")switchWeapon("rifle");if(e.code==="Digit2")switchWeapon("harpoon");if(e.code==="KeyG"&&selectedWeapon==="harpoon"){if(boatRole==="driver"&&!gunnerSeat)toast("PRESS V TO SWITCH TO THE GUNNER SEAT");else fireHarpoon();}if(e.code==="KeyR")beginTow();if(e.code==="KeyH")knifeHarvest();if(e.code==="KeyT")cycleWeather();if(e.code==="Escape"&&locked)document.exitPointerLock();});document.addEventListener("keyup",e=>keys[e.code]=false);
renderer.domElement.addEventListener("mousedown",e=>{if(e.button!==2||!started||selectedWeapon!=="rifle"||onFoot)return;setAiming(true);e.preventDefault();});
document.addEventListener("mouseup",e=>{if(e.button===2)setAiming(false);});
renderer.domElement.addEventListener("contextmenu",e=>e.preventDefault());
renderer.domElement.addEventListener("click",e=>{if(!started||e.button!==0)return;if(!locked)renderer.domElement.requestPointerLock?.();if(selectedWeapon==="rifle")shootSeal();else toast("HARPOON EQUIPPED — PRESS G TO THROW");});
function animate(t){
 requestAnimationFrame(animate);
 const dt=Math.min(.04,(t-(animate.last||t))/1000);animate.last=t;updateSky(dt,t);
 if(started){
  if(boatRole==="passenger"){
   const owner=lobbyPlayers.find(p=>p.id===joinedBoatId);
   if(owner){boat.position.set(owner.x,-.3+oceanWave(owner.x,owner.z,t)*.035,owner.z);boat.rotation.y=owner.rot||0;}
   const seatEye=boat.localToWorld(new THREE.Vector3(.48,1.42,-1.68));
   camera.position.copy(seatEye);camera.rotation.order="YXZ";camera.rotation.set(pitch,boatHeading+lookYaw,boat.rotation.z*.65);
   camera.fov=aiming?24:68;camera.updateProjectionMatrix();weapon.visible=selectedWeapon==="rifle"&&!aiming;boat.visible=!aiming;
  }else if(onFoot){
   const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0),speed=4.1;
   const dx=(-Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed*dt,dz=(-Math.cos(yaw)*forward-Math.sin(yaw)*side)*speed*dt,nx=playerPosition.x+dx,nz=playerPosition.z+dz;
   function playerOnIce(x,z){for(const ice of iceFields){const ox=x-ice.x,oz=z-ice.z,co=Math.cos(ice.rotation||0),si=Math.sin(ice.rotation||0),ix=ox*co+oz*si,iz=-ox*si+oz*co,rx=ice.sx*.91,rz=ice.sz*.91;if((ix*ix)/(rx*rx)+(iz*iz)/(rz*rz)<1)return true;}return false;}
   if(playerOnIce(nx,nz)){playerPosition.x=nx;playerPosition.z=nz;}
   camera.position.set(playerPosition.x,1.72+oceanWave(playerPosition.x,playerPosition.z,t)*.025,playerPosition.z);
   camera.rotation.order="YXZ";camera.rotation.set(pitch,boatHeading+lookYaw,0);camera.fov=68;camera.updateProjectionMatrix();weapon.visible=selectedWeapon==="rifle";boat.visible=true;
  }else{
  const throttle=gunnerSeat?0:(keys.KeyW?1:0)-(keys.KeyS?1:0),rudder=gunnerSeat?0:(keys.KeyD?1:0)-(keys.KeyA?1:0);
  // Outboard handling: throttle builds momentum, neutral coasts, and reverse has less thrust.
  const forwardLimit=8.2,reverseLimit=2.25;
  const thrust=throttle>0?2.65:throttle<0?1.55:0;
  velocity+=(throttle>0?thrust:throttle<0?-thrust:0)*dt;
  const drag=throttle===0?.105:throttle*velocity>0?.19:.72;
  velocity-=velocity*drag*dt;
  velocity=THREE.MathUtils.clamp(velocity,-reverseLimit,forwardLimit);
  const speedFactor=Math.min(1,Math.abs(velocity)/3.1);
  // The tiller has a little weight and lag; steering authority grows with water speed.
  rudderAngle+=(rudder-rudderAngle)*Math.min(1,dt*(rudder===0?1.45:2.35));
  const steeringGrip=.035+speedFactor*.78;
  boatHeading-=rudderAngle*dt*steeringGrip*(velocity<-.12?-.72:1);
  const moveX=-Math.sin(boatHeading)*velocity*dt,moveZ=-Math.cos(boatHeading)*velocity*dt;
  // Collision uses the boat's real hull outline, not a large safety bubble.
  // This keeps narrow open-water leads between separate floes navigable.
  const hullSamples=[
   [0,-2.72],[-.34,-2.12],[.34,-2.12],
   [-.76,-1.28],[.76,-1.28],
   [-.94,-.18],[.94,-.18],
   [-.88,1.12],[.88,1.12],
   [-.62,2.28],[.62,2.28],[0,2.72]
  ];
  function boatHitsIce(x,z,heading){
   const rightX=Math.cos(heading),rightZ=-Math.sin(heading);
   const forwardX=-Math.sin(heading),forwardZ=-Math.cos(heading);
   for(const [lx,lz] of hullSamples){
    const wx=x+lx*rightX+lz*forwardX,wz=z+lx*rightZ+lz*forwardZ;
    for(const ice of iceFields){
     if(!ice.group)continue;
     const dx=wx-ice.group.position.x,dz=wz-ice.group.position.z;
     const co=Math.cos(ice.rotation||0),si=Math.sin(ice.rotation||0);
     const ix=dx*co+dz*si,iz=-dx*si+dz*co;
     const rx=ice.sx*.94+.08,rz=ice.sz*.94+.08;
     if((ix*ix)/(rx*rx)+(iz*iz)/(rz*rz)<1)return true;
    }
   }
   return false;
  }
  function moveIsClear(fromX,fromZ,toX,toZ,heading){
   const distance=Math.hypot(toX-fromX,toZ-fromZ),steps=Math.max(1,Math.ceil(distance/.22));
   for(let step=1;step<=steps;step++){
    const p=step/steps;
    if(boatHitsIce(fromX+(toX-fromX)*p,fromZ+(toZ-fromZ)*p,heading))return false;
   }
   return true;
  }
  const nextX=boat.position.x+moveX,nextZ=boat.position.z+moveZ;
  let blocked=false;
  if(moveIsClear(boat.position.x,boat.position.z,nextX,nextZ,boatHeading)){
   boat.position.x=nextX;boat.position.z=nextZ;
  }else{
   blocked=true;
   // Resolve each axis separately so the boat can skim an ice edge or steer through a lead.
   const canX=moveIsClear(boat.position.x,boat.position.z,nextX,boat.position.z,boatHeading);
   const canZ=moveIsClear(boat.position.x,boat.position.z,boat.position.x,nextZ,boatHeading);
   if(canX&&canZ){
    if(Math.abs(moveX)>Math.abs(moveZ))boat.position.x=nextX;
    else boat.position.z=nextZ;
    velocity*=.72;
   }else if(canX){boat.position.x=nextX;velocity*=.72;}
   else if(canZ){boat.position.z=nextZ;velocity*=.72;}
   else velocity=0;
   if(!animate.iceBumpAt||t-animate.iceBumpAt>900){toast("ICE EDGE — STEER THROUGH OPEN WATER");animate.iceBumpAt=t;}
  }
  if(blocked)velocity*=.86;
  // Sample the moving sea around the hull so bow/stern and port/starboard rise independently.
  const wave=oceanWave(boat.position.x,boat.position.z,t);
  const bowWave=oceanWave(boat.position.x-Math.sin(boatHeading)*2.65,boat.position.z-Math.cos(boatHeading)*2.65,t);
  const sternWave=oceanWave(boat.position.x+Math.sin(boatHeading)*2.35,boat.position.z+Math.cos(boatHeading)*2.35,t);
  const portWave=oceanWave(boat.position.x-Math.cos(boatHeading)*1.05,boat.position.z+Math.sin(boatHeading)*1.05,t);
  const starboardWave=oceanWave(boat.position.x+Math.cos(boatHeading)*1.05,boat.position.z-Math.sin(boatHeading)*1.05,t);
  const heave=(wave*.58+(bowWave+sternWave)*.21)*.78;
  const targetY=-.3+heave;
  boat.position.y+=(targetY-boat.position.y)*Math.min(1,dt*2.05);
  boat.rotation.y=boatHeading;
  const wavePitch=Math.atan2(sternWave-bowWave,5)*.78;
  const waveRoll=Math.atan2(portWave-starboardWave,2.1)*.82;
  const accelerationPitch=throttle>0?-.025*speedFactor:throttle<0?.018*speedFactor:0;
  const steeringRoll=-rudderAngle*speedFactor*.045;
  boat.rotation.x+=(wavePitch+accelerationPitch-boat.rotation.x)*Math.min(1,dt*1.65);
  boat.rotation.z+=(waveRoll+steeringRoll-boat.rotation.z)*Math.min(1,dt*1.75);
  // Low seated first-person view from aft of the bow, with the boat itself visible.
  const localEye=gunnerSeat?new THREE.Vector3(.52,1.42,-1.68):new THREE.Vector3(0,aiming?1.82:1.48,1.05);const eye=boat.localToWorld(localEye);
  camera.position.copy(eye);camera.position.y+=Math.sin(t*.0019)*.025;
  camera.rotation.order="YXZ";camera.rotation.set(pitch+boat.rotation.x*.18,boatHeading+lookYaw,boat.rotation.z*.65+Math.sin(t*.0013)*.002);
  camera.fov=aiming?24:68;camera.updateProjectionMatrix();weapon.visible=selectedWeapon==="rifle"&&!aiming;boat.visible=!aiming;

  }
  for(let i=0;i<wp.count;i++){const x=waterBase[i][0],z=waterBase[i][1];wp.setZ(i,oceanWave(x,z,t));}
  waterGeo.computeVertexNormals();updateEffects(dt,t);updateBulletProjectiles(dt);updateHarpoonFlight(dt,t);updateTowRig(t);if(throwAnim>0){throwAnim=Math.max(0,throwAnim-dt);const p=1-throwAnim/.28;heldHarpoon.position.set(.48+p*.32,-.36-p*.12,-.62-p*.48);heldHarpoon.rotation.x=-p*.45;heldHarpoon.visible=selectedWeapon==="harpoon";}else{heldHarpoon.position.set(.48,-.36,-.62);heldHarpoon.rotation.set(0,0,-.12);heldHarpoon.visible=selectedWeapon==="harpoon";}
  if(towTarget&&towTarget.visible&&towTarget.userData.towEnd){const delta=towTarget.userData.towEnd.clone().sub(towTarget.position),distance=delta.length();if(distance>.18){const step=Math.min(distance,dt*2.6);towTarget.position.addScaledVector(delta.normalize(),step);towTarget.rotation.y=Math.atan2(delta.x,delta.z);towTarget.position.y=-.12+Math.sin(t*.003)*.035;}else{towTarget.position.copy(towTarget.userData.towEnd);towTarget.position.y=-.04;}}
  waterMat.color.setHSL(.53,.42,.205+Math.sin(t*.0004)*.012);
  for(const ice of iceFields){if(ice.group){const driftWave=Math.sin(t*.00012+ice.phase)*.006;ice.group.position.x+=ice.driftX*dt+driftWave*dt;ice.group.position.z+=ice.driftZ*dt+Math.cos(t*.0001+ice.phase)*.004*dt;ice.x=ice.group.position.x;ice.z=ice.group.position.z;ice.group.position.y=Math.sin(t*.00045+ice.phase)*.035;ice.group.rotation.z=Math.sin(t*.0003+ice.phase)*.003;ice.group.rotation.x=Math.cos(t*.00034+ice.phase)*.002;ice.group.rotation.y+=Math.sin(t*.00009+ice.phase)*.000004;}}
  for(const whale of localBelugas){
   const u=whale.userData,dx=boat.position.x-whale.position.x,dz=boat.position.z-whale.position.z,dist=Math.hypot(dx,dz);
   u.turn+=dt*(dist<28?1.05:.12);
   const heading=Math.atan2(-dx,-dz)+Math.sin(u.turn+u.phase)*.22;
   whale.rotation.y=heading;
   const swim=u.speed*(dist<28?1.25:1);
   whale.position.x+=Math.sin(heading)*swim*dt;
   whale.position.z+=Math.cos(heading)*swim*dt;
   const cycle=(t*.001+u.phase)%25;
   const approach=THREE.MathUtils.clamp((cycle-19.2)/1.25,0,1);
   const descend=THREE.MathUtils.clamp((cycle-22.5)/1.1,0,1);
   const easeIn=approach*approach*(3-2*approach),easeOut=descend*descend*(3-2*descend);
   const surfaceBlend=easeIn*(1-easeOut);
   const underwaterY=-2.05+oceanWave(whale.position.x,whale.position.z,t)*.018;
   const surfaceY=-.62+oceanWave(whale.position.x,whale.position.z,t)*.025;
   whale.position.y=THREE.MathUtils.lerp(underwaterY,surfaceY,surfaceBlend)+Math.sin(t*.001+u.phase)*.012;
   whale.rotation.x=Math.sin(t*.0012+u.phase)*.025;
   whale.rotation.z=Math.cos(t*.0009+u.phase)*.018;
   u.tailRoot.rotation.x=Math.sin(t*.004+u.phase)*.22;
   u.tailRoot.rotation.z=Math.sin(t*.002+u.phase)*.07;
   const breath=THREE.MathUtils.clamp((cycle-20.7)/.35,0,1)*(1-THREE.MathUtils.clamp((cycle-22.15)/.35,0,1));
   u.mist.visible=breath>0;
   u.mistMat.opacity=breath*.48;
   const puffScale=.55+Math.max(0,cycle-20.7)*1.5;
   u.mist.scale.set(puffScale,puffScale,puffScale);
  }
  for(const w of localWalruses){const u=w.userData;if(u.state!=="swimming")continue;w.position.y=u.baseY+oceanWave(w.position.x,w.position.z,t)*.035+Math.sin(t*.0008+u.phase)*.018;w.rotation.z=Math.sin(t*.00065+u.phase)*.018;w.rotation.x=Math.cos(t*.00055+u.phase)*.012;u.head.rotation.x=Math.sin(t*.0007+u.phase)*.035;u.flippers.forEach((f,i)=>{f.rotation.z=Math.sin(t*.001+u.phase+i)*.035;});}
  for(const s of localSeals){
   const u=s.userData;
   if(u.state==="shot"){
    u.submergedParts?.forEach(part=>part.visible=true);
    const elapsed=(performance.now()-(u.shotAt||performance.now()))/1000;
    // Once the animal has completed its brief sink animation, recycle its slot
    // and spawn a fresh seal far from the boat at a randomized ice-field location.
    if(elapsed>8.5){
     const slot=localSeals.indexOf(s);
     if(slot>=0){
      scene.remove(s);sealMeshes.delete(u.id);
      s.traverse(part=>{if(part.geometry)part.geometry.dispose();if(part.material){if(Array.isArray(part.material))part.material.forEach(m=>m.dispose());else part.material.dispose();}});
      localSeals[slot]=spawnReplacementSeal();
     }
     continue;
    }
    const floatDuration=3,sinkDuration=5;
    const sinkProgress=THREE.MathUtils.clamp((elapsed-floatDuration)/sinkDuration,0,1);
    const sinkEase=sinkProgress*sinkProgress*(3-2*sinkProgress);
    const surfaceY=u.shotStartY??-.1;
    s.position.y=THREE.MathUtils.lerp(surfaceY,-1.75,sinkEase)+oceanWave(s.position.x,s.position.z,t)*.035;
    s.rotation.z=THREE.MathUtils.lerp(u.shotStartZ??0,Math.PI*.3,sinkEase);
    s.rotation.x=Math.sin(t*.001+u.phase)*.025;
    s.position.x+=Math.sin(s.rotation.y)*.12*dt;s.position.z+=Math.cos(s.rotation.y)*.12*dt;
    continue;
   }
   if(u.state!=="swimming")continue;
   const dx=boat.position.x-s.position.x,dz=boat.position.z-s.position.z,dist=Math.hypot(dx,dz),near=dist<34;
   u.fleeBlend=(u.fleeBlend||0)+((near?1:0)-(u.fleeBlend||0))*Math.min(1,dt*1.8);
   u.phase+=(Math.sin(t*.00013+u.phase)*.08)*dt;u.turn=(u.turn||0)+dt*(near?1.45:.18);
   const away=Math.atan2(-dx,-dz),wander=u.phase+Math.sin(u.turn+u.phase)*.2;
   const heading=near?away+Math.sin(u.turn*.7+u.phase)*.16:wander;
   const woundedFlee=!!u.woundedEscape,stamina=u.stamina??100,staminaFactor=.48+(stamina/100)*.52,swim=u.speed*(1+u.fleeBlend*1.15)*(woundedFlee?1.22:1)*staminaFactor;
   s.rotation.y=heading;s.rotation.z=Math.sin(t*.0011+u.phase)*.035;s.rotation.x=Math.cos(t*.0013+u.phase)*.018;
   if(!u.diveMode&&near&&dist<19&&t>(u.nextDiveAt||0)){
    u.diveMode="submerge";u.diveStart=t;u.diveDuration=2700+Math.random()*1700;u.diveFromY=s.position.y;u.nextDiveAt=t+9000+Math.random()*5000;
   }
   if(u.diveMode==="submerge"){
    u.submergedParts?.forEach(part=>part.visible=true);s.visible=true;
    const p=Math.min(1,(t-u.diveStart)/650);s.position.y=THREE.MathUtils.lerp(u.diveFromY??-.8,-1.45,p);
    s.position.x+=Math.sin(heading)*swim*1.15*dt;s.position.z+=Math.cos(heading)*swim*1.15*dt;
    if(p>=1){u.diveMode="underwater";u.underwaterAt=t;s.visible=true;u.submergedParts?.forEach(part=>part.visible=true);if(u.woundedDive){sealDiveSplash(s.position.x,s.position.z,1.25);u.woundedDive=false;}}
   }else if(u.diveMode==="underwater"){
    s.visible=true;u.submergedParts?.forEach(part=>part.visible=true);
    if(u.woundedEscape){
     const chased=dist<34,drain=chased?2.0:0.55;u.stamina=Math.max(0,(u.stamina??100)-drain*dt);const tired=1-(u.stamina/100);
     s.position.x+=Math.sin(heading)*swim*.72*dt;s.position.z+=Math.cos(heading)*swim*.72*dt;
     const baseDive=60000,shorter=baseDive*(1-.68*tired);u.diveDuration=Math.max(19000,shorter);
     if(t-u.underwaterAt>u.diveDuration){u.diveMode="surface";u.surfaceStart=t;s.visible=true;s.position.y=-1.45;sealDiveSplash(s.position.x,s.position.z,.9);u.woundedEscape=false;u.hitFleeUntil=0;}
    }else{
     s.position.x+=Math.sin(heading)*swim*1.1*dt;s.position.z+=Math.cos(heading)*swim*1.1*dt;
     if(t-u.underwaterAt>u.diveDuration){u.diveMode="surface";u.surfaceStart=t;s.visible=true;s.position.y=-1.45;sealDiveSplash(s.position.x,s.position.z,.9);}
    }
   }else if(u.diveMode==="surface"){
    const p=Math.min(1,(t-u.surfaceStart)/650);s.position.y=THREE.MathUtils.lerp(-1.45,-.8,p);
    s.position.x+=Math.sin(heading)*swim*.9*dt;s.position.z+=Math.cos(heading)*swim*.9*dt;
    if(p>=1){u.diveMode="";s.position.y=-.8;u.submergedParts?.forEach(part=>part.visible=false);}
   }else{
    u.submergedParts?.forEach(part=>part.visible=false);s.visible=true;
    s.position.x+=Math.sin(heading)*swim*dt;s.position.z+=Math.cos(heading)*swim*dt;
    s.position.y=-.8+oceanWave(s.position.x,s.position.z,t)*.035+Math.sin(t*.0016+u.phase)*.018;
   }
  }
  updateEngineSound();
  if(net&&t-lastSend>90){net.send({type:"state",name:document.querySelector("#callsign").value||"Explorer",x:boat.position.x,z:boat.position.z,rot:boatRole==="passenger"?passengerViewYaw:boatHeading,boat:selectedBoat,boatType:selectedBoat});lastSend=t;}
 }
 renderer.render(scene,camera);
}
animate(0);addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
