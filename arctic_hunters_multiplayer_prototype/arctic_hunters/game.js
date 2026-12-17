import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const mount=document.querySelector("#game");
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9aaeb0);
scene.fog=new THREE.FogExp2(0x9aaeb0,0.0032);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,1200);
scene.add(camera); // Required so camera-mounted first-person equipment is rendered.
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdce8e4,0x46524b,1.7));
const sun=new THREE.DirectionalLight(0xffe8c9,2.1);sun.position.set(-90,120,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);

const mats={
 tundra:new THREE.MeshStandardMaterial({color:0x777b5e,roughness:1}),
 moss:new THREE.MeshStandardMaterial({color:0x59684b,roughness:1}),
 gravel:new THREE.MeshStandardMaterial({color:0x8c8876,roughness:1}),
 water:new THREE.MeshStandardMaterial({color:0x345e65,roughness:.3,metalness:.12}),
 aluminum:new THREE.MeshStandardMaterial({color:0xaab8b8,metalness:.68,roughness:.35}),
 dark:new THREE.MeshStandardMaterial({color:0x263238,roughness:.75}),
 orange:new THREE.MeshStandardMaterial({color:0xc4773d,roughness:.65})
};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1100,1100),mats.tundra);ground.rotation.x=-Math.PI/2;ground.position.y=-.65;
ground.receiveShadow=true;scene.add(ground);

// Broad North Slope river bluffs: irregular tundra terraces rising above the floodplain.
const bluffMat=new THREE.MeshStandardMaterial({color:0x77775a,roughness:1,vertexColors:true,side:THREE.DoubleSide});
const bluffTopMat=new THREE.MeshStandardMaterial({color:0x62694e,roughness:1});
const landObstacles=[];
function makeBluff(cx,cz,rx,rz,height,seed){
 landObstacles.push({x:cx,z:cz,rx:rx*.78,rz:rz*.78});
 const rings=9,steps=32,verts=[],colors=[],indices=[];
 const rand=(a,b)=>Math.sin(a*12.9898+b*78.233+seed*37.719)*.5+.5;
 for(let ring=0;ring<=rings;ring++){
  const t=ring/rings;
  for(let j=0;j<=steps;j++){
   const a=j/steps*Math.PI*2,edge=1+(rand(j,ring)-.5)*.16;
   const radius=t*edge;
   const x=cx+Math.cos(a)*rx*radius,z=cz+Math.sin(a)*rz*radius;
   const terrace=Math.sin(t*13+seed)*.65+Math.sin(t*27+seed*2)*.25;
   const h=height*Math.pow(Math.max(0,1-t*t),.72)+terrace*(.35+t*.45);
   verts.push(x,-.65+Math.max(0,h),z);
   const band=h<height*.28?0:h<height*.62?1:2;
   const palette=[[.43,.42,.32],[.48,.46,.34],[.39,.43,.31]][band];
   const variation=.94+rand(j,ring)*.12;
   colors.push(palette[0]*variation,palette[1]*variation,palette[2]*variation);
   if(ring<rings&&j<steps){const n=ring*(steps+1)+j;indices.push(n,n+steps+1,n+1,n+1,n+steps+1,n+steps+2);}
  }
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,bluffMat);mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh);
 // Low, broken gravel cut-bank apron at the base of each bluff.
 const apron=new THREE.Mesh(new THREE.CylinderGeometry(rx*.88,rx,1.1,24,1,true),new THREE.MeshStandardMaterial({color:0x827b68,roughness:1,side:THREE.DoubleSide}));
 apron.scale.set(1,1,rz/rx);apron.position.set(cx,-.12,cz);apron.rotation.y=seed*.7;scene.add(apron);
}
for(let i=0;i<13;i++){
 const z=-455+i*76+(Math.random()-.5)*30;
 for(const side of [-1,1]){
  // Leave the launch/landing reach open: the first beaches must not sit inside a bluff.
  const nearLanding=Math.abs(z)<175;
  // Keep the launch reach open and low; larger bluffs begin farther back from the beach.
  const offset=nearLanding?205+Math.random()*28:108+Math.random()*55;
  const rx=nearLanding?25+Math.random()*10:42+Math.random()*32;
  const rz=nearLanding?28+Math.random()*12:52+Math.random()*30;
  makeBluff(riverX(z)+side*offset,z+(Math.random()-.5)*28,rx,rz,nearLanding?1.6+Math.random()*1.2:4+Math.random()*7,i*2+(side>0?1:0));
 }
}


// Winding river ribbon: only the channel is water; the tundra stays dry.
function riverX(z){return Math.sin(z*.006)*43+Math.sin(z*.015)*11;}
const riverSegments=260,riverHalfWidth=20,riverVerts=[],riverIndices=[];

// Flat gravel beaches on BOTH sides of the starting river reach.
// Each strip follows the river's curve, giving the player a gentle, level place to land and walk.
const beachMat=new THREE.MeshStandardMaterial({color:0x9b8c70,roughness:1});
function makeLandingBeach(side){
 const verts=[],indices=[],segments=64;
 for(let i=0;i<=segments;i++){
  const z=-105+210*i/segments;
  const dx=(riverX(z+1)-riverX(z-1))/2,n=Math.sqrt(1+dx*dx),nx=1/n,nz=-dx/n;
  for(const across of [21,88]){
   verts.push(riverX(z)+nx*side*across,-.405,z+nz*side*across);
  }
  if(i<segments){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,beachMat);mesh.material=beachMat;mesh.receiveShadow=true;mesh.userData.walkableLanding=true;scene.add(mesh);
}
makeLandingBeach(-1);makeLandingBeach(1);

// Scatter natural gravel and low tundra tufts over the launch beaches so they are not featureless slabs.
const beachPebbleGeo=new THREE.DodecahedronGeometry(.22,0);
const beachPebbleMats=[0x827a68,0xaaa087,0x6e6a5d].map(color=>new THREE.MeshStandardMaterial({color,roughness:1}));
const beachPebbles=beachPebbleMats.map(mat=>new THREE.InstancedMesh(beachPebbleGeo,mat,380));
const pebbleCounts=[0,0,0],pebbleDummy=new THREE.Object3D();
for(let i=0;i<380;i++){
 const z=-100+Math.random()*200,side=Math.random()<.5?-1:1;
 const across=25+Math.random()*58,dx=(riverX(z+1)-riverX(z-1))/2,n=Math.sqrt(1+dx*dx);
 const x=riverX(z)+side*(across/n),zz=z-side*(dx/n)*across;
 const type=Math.floor(Math.random()*3),scale=.35+Math.random()*1.15;
 pebbleDummy.position.set(x,-.27+scale*.035,zz);pebbleDummy.rotation.set(Math.random()*.3,Math.random()*Math.PI,Math.random()*.3);
 pebbleDummy.scale.set(scale,scale*.38,scale*.8);pebbleDummy.updateMatrix();
 beachPebbles[type].setMatrixAt(pebbleCounts[type]++,pebbleDummy.matrix);
}
beachPebbles.forEach((mesh,i)=>{mesh.count=pebbleCounts[i];mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;scene.add(mesh);});



// North-Alaska river valley ground cover: low tundra grass, sedges and willow scrub.
// Instanced meshes keep the broad landscape detailed without creating thousands of draw calls.
const grassBlade=new THREE.ConeGeometry(.13,1.05,3);
grassBlade.translate(0,.48,0);
const grassMaterials=[
 new THREE.MeshStandardMaterial({color:0x77764a,roughness:1}),
 new THREE.MeshStandardMaterial({color:0x8b8350,roughness:1}),
 new THREE.MeshStandardMaterial({color:0x5e6841,roughness:1})
];
const grassInstances=grassMaterials.map(mat=>new THREE.InstancedMesh(grassBlade,mat,2600));
grassInstances.forEach(mesh=>{mesh.receiveShadow=true;scene.add(mesh);});
const shrubGeo=new THREE.IcosahedronGeometry(1,1);
const shrubMats=[
 new THREE.MeshStandardMaterial({color:0x596746,roughness:1}),
 new THREE.MeshStandardMaterial({color:0x6e7044,roughness:1}),
 new THREE.MeshStandardMaterial({color:0x887b4b,roughness:1})
];
const shrubInstances=shrubMats.map(mat=>new THREE.InstancedMesh(shrubGeo,mat,420));
shrubInstances.forEach(mesh=>{mesh.receiveShadow=true;scene.add(mesh);});
const dummy=new THREE.Object3D(),grassCounts=[0,0,0],shrubCounts=[0,0,0];

for(let i=0;i<2600;i++){
 const z=-510+Math.random()*1020;
 const side=Math.random()<.5?-1:1;
 const offset=riverHalfWidth+5+Math.random()*112;
 const x=riverX(z)+side*offset+(Math.random()-.5)*12;
 const y=-.64;
 const scale=.35+Math.random()*1.0;
 const type=Math.floor(Math.random()*3);
 dummy.position.set(x,y,z);dummy.rotation.set((Math.random()-.5)*.16,Math.random()*Math.PI*2,(Math.random()-.5)*.16);
 dummy.scale.set(scale*(.65+Math.random()*.5),scale,scale*(.65+Math.random()*.5));
 dummy.updateMatrix();grassInstances[type].setMatrixAt(grassCounts[type]++,dummy.matrix);
}
grassInstances.forEach((mesh,i)=>{mesh.count=grassCounts[i];mesh.instanceMatrix.needsUpdate=true;});
for(let i=0;i<420;i++){
 const z=-510+Math.random()*1020,side=Math.random()<.5?-1:1;
 const x=riverX(z)+side*(riverHalfWidth+9+Math.random()*105)+(Math.random()-.5)*14;
 const type=Math.floor(Math.random()*3),scale=1.1+Math.random()*2.5;
 landObstacles.push({x,z,rx:scale*1.15,rz:scale*.9});
 dummy.position.set(x,-.48+scale*.12,z);dummy.rotation.set(0,Math.random()*Math.PI*2,0);
 dummy.scale.set(scale*1.35,scale*.48,scale);dummy.updateMatrix();
 shrubInstances[type].setMatrixAt(shrubCounts[type]++,dummy.matrix);
}
shrubInstances.forEach((mesh,i)=>{mesh.count=shrubCounts[i];mesh.instanceMatrix.needsUpdate=true;});

for(let i=0;i<=riverSegments;i++){
 const z=-520+(1040*i/riverSegments),x=riverX(z);
 const dx=(riverX(z+2)-riverX(z-2))/4,norm=Math.sqrt(1+dx*dx),nx=1/norm,nz=-dx/norm;
 const width=riverHalfWidth+Math.sin(z*.021)*2.8+Math.sin(z*.008)*3.6;
 for(const side of [-1,1])riverVerts.push(x+nx*width*side,-.24,z+nz*width*side);
 if(i<riverSegments){const a=i*2;riverIndices.push(a,a+1,a+2,a+1,a+3,a+2);}
}
const riverGeo=new THREE.BufferGeometry();
riverGeo.setAttribute("position",new THREE.Float32BufferAttribute(riverVerts,3));
riverGeo.setIndex(riverIndices);riverGeo.computeVertexNormals();
const waterMaterial=new THREE.MeshStandardMaterial({color:0x75bce8,roughness:.12,metalness:.025,transparent:true,opacity:.43,depthWrite:false,side:THREE.DoubleSide});
const water=new THREE.Mesh(riverGeo,waterMaterial);
water.position.y=0;

water.receiveShadow=true;scene.add(water);

// Deeper, sculpted riverbed: shallow shelves at the margins drop into a deep central channel.
const bedVerts=[],bedIndices=[];
const bedProfile=[[-1,.20],[-.72,-1.25],[-.38,-3.8],[0,-5.4],[.38,-3.8],[.72,-1.25],[1,.20]];
for(let i=0;i<=riverSegments;i++){
 const z=-520+(1040*i/riverSegments),x=riverX(z),dx=(riverX(z+2)-riverX(z-2))/4,n=Math.sqrt(1+dx*dx),nx=1/n,nz=-dx/n;
 const width=riverHalfWidth+Math.sin(z*.021)*2.8+Math.sin(z*.008)*3.6;
 for(const [fraction,depth] of bedProfile){
  const depthVariation=Math.sin(z*.017)*.22+Math.sin(z*.043)*.10;
  bedVerts.push(x+nx*width*fraction,-.24+depth+depthVariation,z+nz*width*fraction);
 }
 if(i<riverSegments){for(let j=0;j<bedProfile.length-1;j++){const a=i*bedProfile.length+j,b=a+bedProfile.length;bedIndices.push(a,b,a+1,a+1,b,b+1);}}
}
const bedGeo=new THREE.BufferGeometry();bedGeo.setAttribute("position",new THREE.Float32BufferAttribute(bedVerts,3));bedGeo.setIndex(bedIndices);bedGeo.computeVertexNormals();
const bedMesh=new THREE.Mesh(bedGeo,new THREE.MeshStandardMaterial({color:0x827b68,roughness:1,side:THREE.DoubleSide}));scene.add(bedMesh);

// Continuous low gravel/sand bars run along both banks and blend into the tundra floodplain.
const riverSandbarMat=new THREE.MeshStandardMaterial({color:0xa99a7b,roughness:1,side:THREE.DoubleSide});
function makeRiverSandbar(side){
 const verts=[],indices=[],steps=riverSegments;
 for(let i=0;i<=steps;i++){
  const z=-520+1040*i/steps,dx=(riverX(z+2)-riverX(z-2))/4,n=Math.sqrt(1+dx*dx),nx=1/n,nz=-dx/n;
  const width=riverHalfWidth+Math.sin(z*.021)*2.8+Math.sin(z*.008)*3.6;
  for(const offset of [.7,15,34]){
   const ripple=Math.sin(z*.035+side)*.10+Math.sin(z*.081)*.045;
   verts.push(riverX(z)+nx*side*(width+offset),-.48+ripple,z+nz*side*(width+offset));
  }
  if(i<steps){const a=i*3;indices.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 const bar=new THREE.Mesh(geo,riverSandbarMat);bar.receiveShadow=true;bar.userData.walkableLanding=true;scene.add(bar);
}
makeRiverSandbar(-1);makeRiverSandbar(1);
// Submerged rounded gravel and stones make the riverbed visible through the clear water.
const riverStoneGeo=new THREE.DodecahedronGeometry(.34,1);
const riverStoneMats=[0x827c6c,0xaaa08a,0x696b60,0x958b76].map(color=>new THREE.MeshStandardMaterial({color,roughness:1}));
const riverStoneMeshes=riverStoneMats.map(mat=>new THREE.InstancedMesh(riverStoneGeo,mat,520));
const riverStoneCounts=[0,0,0,0],riverStoneDummy=new THREE.Object3D();
for(let i=0;i<520;i++){
 const z=-515+Math.random()*1030;
 const slope=(riverX(z+1)-riverX(z-1))/2,n=Math.sqrt(1+slope*slope);
 const lateral=(Math.random()-.5)*2*(riverHalfWidth-1);
 riverStoneDummy.position.set(riverX(z)+(lateral/n),-2.22+Math.random()*.045,z-lateral*slope/n);
 const size=.28+Math.random()*1.5;
 riverStoneDummy.scale.set(size,size*(.38+Math.random()*.18),size*(.65+Math.random()*.4));
 riverStoneDummy.rotation.set(Math.random()*.22,Math.random()*Math.PI,Math.random()*.22);
 riverStoneDummy.updateMatrix();
 const type=Math.floor(Math.random()*4);riverStoneMeshes[type].setMatrixAt(riverStoneCounts[type]++,riverStoneDummy.matrix);
}
riverStoneMeshes.forEach((mesh,i)=>{mesh.count=riverStoneCounts[i];mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;scene.add(mesh);});

// A darker, deeper navigable ribbon follows the river's winding centerline.
const deepVerts=[],deepIndices=[];
for(let i=0;i<=riverSegments;i++){
 const z=-520+1040*i/riverSegments,x=riverX(z),dx=(riverX(z+2)-riverX(z-2))/4,n=Math.sqrt(1+dx*dx),nx=1/n,nz=-dx/n;
 for(const side of [-1,1])deepVerts.push(x+nx*5.5*side,-2.38,z+nz*5.5*side);
 if(i<riverSegments){const a=i*2;deepIndices.push(a,a+1,a+2,a+1,a+3,a+2);}
}
const deepGeo=new THREE.BufferGeometry();deepGeo.setAttribute("position",new THREE.Float32BufferAttribute(deepVerts,3));deepGeo.setIndex(deepIndices);deepGeo.computeVertexNormals();
const deepChannel=new THREE.Mesh(deepGeo,new THREE.MeshStandardMaterial({color:0x285a78,roughness:1,transparent:true,opacity:.48,side:THREE.DoubleSide}));scene.add(deepChannel);
// Submerged gravel shoals alternate sides, leaving a deeper route to steer through.
const shallowZones=[];
const shoalMat=new THREE.MeshStandardMaterial({color:0x9a8d70,roughness:1,transparent:true,opacity:.82});
for(let i=0;i<9;i++){
 const z=-420+i*105,side=i%2===0?1:-1,offset=side*(11.5+(i%3)*1.2),x=riverX(z)+offset;
 const length=13+(i%3)*3,width=5.5+(i%2)*1.4;
 const shoal=new THREE.Mesh(new THREE.SphereGeometry(1,18,10),shoalMat);
 // Keep gravel bars well below the waterline so they never form dry blockages.
 shoal.scale.set(width,.10,length);shoal.position.set(x,-1.02,z);
 shoal.rotation.y=-Math.atan((riverX(z+5)-riverX(z-5))/10);scene.add(shoal);
 shallowZones.push({z,offset:Math.abs(offset),length,width:width+1.7});
}



// Eroded cut banks: steep exposed silt/clay faces, layered soil and undercut toes.
const dirtFaceMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,side:THREE.DoubleSide});
const dirtColors=[[.34,.27,.19],[.48,.36,.24],[.57,.44,.29],[.29,.27,.20]];
for(const side of [-1,1]){
 const segs=190,verts=[],colors=[],indices=[];
 for(let i=0;i<=segs;i++){
  const z=-500+i*(1000/segs),x=riverX(z);
  const dx=(riverX(z+2)-riverX(z-2))/4,norm=Math.sqrt(1+dx*dx),nx=1/norm,nz=-dx/norm;
  const bend=Math.abs(riverX(z+18)-2*riverX(z)+riverX(z-18));
  const bankOffset=riverHalfWidth+1.5+Math.sin(z*.037+side)*1.3;
  const bx=x+nx*bankOffset*side,bz=z+nz*bankOffset*side;
  const height=1.1+Math.min(4.2,bend*.16)+Math.max(0,Math.sin(z*.018+side*2))*.9;
  const toeY=-.42,topY=-.65+height;
  // Slightly scalloped face profile gives the bank an eroded, irregular edge.
  const bulge=Math.sin(z*.11+side)*.38+Math.sin(z*.037)*.25;
  verts.push(bx,-.55,bz,bx+nx*bulge,topY,bz+nz*bulge);
  for(let k=0;k<2;k++){
   const band=k===0?0:((i%9<3)?1:2),c=dirtColors[band],v=.92+((i*17+k*7)%11)*.012;
   colors.push(c[0]*v,c[1]*v,c[2]*v);
  }
  if(i<segs){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
  // Slumped gravel and mud at the foot of the bank, concentrated on outside bends.
  if(i%3===0){
   const amount=Math.min(1,bend*.09);
   const peb=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+amount*.65,0),new THREE.MeshStandardMaterial({color:i%2?0x827967:0x6b6252,roughness:1}));
   peb.position.set(bx+nx*(1.4+Math.random()*2),-.35,bz+nz*(1.4+Math.random()*2));peb.scale.set(1,.45,1.5);peb.rotation.y=Math.random()*Math.PI;scene.add(peb);
  }
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
 const face=new THREE.Mesh(geo,dirtFaceMat);face.castShadow=true;face.receiveShadow=true;scene.add(face);
}

// Broken slumps and exposed gravel shelves at the outside of sharper river bends.
for(let z=-450;z<=450;z+=38){
 const bend=Math.abs(riverX(z+24)-2*riverX(z)+riverX(z-24));
 if(bend<1.2)continue;
 const side=(riverX(z+24)-2*riverX(z)+riverX(z-24))>0?1:-1;
 const x=riverX(z)+side*22;
 for(let j=0;j<5;j++){
  const shelf=new THREE.Mesh(new THREE.DodecahedronGeometry(1.2+Math.random()*1.8,0),new THREE.MeshStandardMaterial({color:j%2?0x8b806b:0x6e6758,roughness:1}));
  shelf.position.set(x+side*(j*.9),-.28+j*.13,z+(Math.random()-.5)*10);shelf.scale.set(1.5,.35,2.1);shelf.rotation.y=Math.random()*Math.PI;scene.add(shelf);
 }
}

const wp=water.geometry.attributes.position;const baseY=[];for(let i=0;i<wp.count;i++)baseY.push(wp.getY(i));
const banks=[];
for(let z=-500;z<=500;z+=10){const x=riverX(z);banks.push({x,z});}
function makeBar(z,len=35,width=9){
 const x=riverX(z)+(Math.random()-.5)*22;
 const bar=new THREE.Mesh(new THREE.CircleGeometry(1,20),mats.gravel);bar.rotation.x=-Math.PI/2;bar.scale.set(width,len,1);bar.position.set(x,-.12,z);bar.receiveShadow=true;scene.add(bar);
 for(let i=0;i<16;i++){const peb=new THREE.Mesh(new THREE.DodecahedronGeometry(.4+Math.random()*.8),mats.gravel);peb.position.set(x+(Math.random()-.5)*width*1.5,-.05,z+(Math.random()-.5)*len*1.5);peb.scale.y=.35;scene.add(peb);}
}
for(let z=-430;z<470;z+=75)makeBar(z,22+Math.random()*25,6+Math.random()*8);

// Open treeless coastal tundra and distant natural ridgelines. All foreground vegetation is removed.
for(let i=0;i<14;i++){const ridge=new THREE.Mesh(new THREE.ConeGeometry(55+Math.random()*70,18+Math.random()*22,5),new THREE.MeshStandardMaterial({color:0x777f78,roughness:1}));ridge.position.set((i-7)*125,-.4,-480-Math.random()*70);ridge.rotation.y=Math.random()*Math.PI;scene.add(ridge);}

// Broad braided-river floodplain: gravel flats and bars frame the channels.
{
 const verts=[],indices=[],steps=220;
 for(let i=0;i<=steps;i++){
  const z=-520+1040*i/steps,x=riverX(z),dx=(riverX(z+2)-riverX(z-2))/4,n=Math.sqrt(1+dx*dx),nx=1/n,nz=-dx/n;
  const width=92+Math.sin(z*.013)*12+Math.sin(z*.037)*5;
  verts.push(x-nx*width,-.605,z-nz*width,x+nx*width,-.605,z+nz*width);
  if(i<steps){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 const flat=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x77766e,roughness:1,side:THREE.DoubleSide}));
 flat.receiveShadow=true;scene.add(flat);
}
// Secondary braided channels cut through the gravel flats; these are narrow shallow runs.
function addBraidedChannel(start,end,side,offset,width){
 const verts=[],indices=[],steps=90;
 for(let i=0;i<=steps;i++){
  const z=start+(end-start)*i/steps,x=riverX(z)+side*(offset+Math.sin(z*.027)*7),dx=(riverX(z+2)-riverX(z-2))/4;
  const n=Math.sqrt(1+dx*dx),nx=1/n,nz=-dx/n,w=width+Math.sin(z*.09)*1.8;
  verts.push(x-nx*w,-.31,z-nz*w,x+nx*w,-.31,z+nz*w);
  if(i<steps){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x486b70,roughness:.28,metalness:.08,transparent:true,opacity:.9,side:THREE.DoubleSide}));
 mesh.receiveShadow=true;scene.add(mesh);
}
addBraidedChannel(-360,-90,-1,48,3.8);
addBraidedChannel(45,320,1,55,4.5);
addBraidedChannel(-35,185,-1,73,2.8);

// Keep the near riverbanks low and open at player height.
// The oversized pale wall faces and green box-like tops have been removed;
// natural low gravel banks and the more distant rounded bluffs remain.

// Distant forested foothills and a layered mountain skyline like the reference landscape.
for(let i=0;i<34;i++){
 const x=-620+i*38,z=-650-Math.random()*65,h=45+Math.random()*65,r=38+Math.random()*28;
 const mountain=new THREE.Mesh(new THREE.ConeGeometry(r,h,7),new THREE.MeshStandardMaterial({color:i%3===0?0x69756f:0x53665d,roughness:1}));
 mountain.position.set(x,12-h*.18,z);mountain.rotation.z=(Math.random()-.5)*.16;scene.add(mountain);
}
// No spruce or tree meshes are generated in the distance; only the low mountain ridgeline remains.


// Aluminum river jet boat with bench seats, console, windshield and jet unit.
function makeJetBoat(){
 const g=new THREE.Group();
 // Bronze/taupe SeaArk-style hull with a dark gunwale and light pinstripe.
 const hullMat=new THREE.MeshStandardMaterial({color:0x81705b,metalness:.38,roughness:.56,side:THREE.DoubleSide});
 const insideMat=new THREE.MeshStandardMaterial({color:0x8b8a80,metalness:.22,roughness:.72,side:THREE.DoubleSide});
 const deckMat=new THREE.MeshStandardMaterial({color:0xa99b83,metalness:.26,roughness:.6,side:THREE.DoubleSide});
 const gunwaleMat=new THREE.MeshStandardMaterial({color:0x252827,metalness:.38,roughness:.48});
 const trimMat=new THREE.MeshStandardMaterial({color:0xd0c5ae,metalness:.4,roughness:.4});
 const seatMat=new THREE.MeshStandardMaterial({color:0x6d6b62,roughness:.78});
 const motorMat=new THREE.MeshStandardMaterial({color:0x252a2c,metalness:.48,roughness:.38});
 const motorAccent=new THREE.MeshStandardMaterial({color:0xc4c6c2,metalness:.65,roughness:.3});
 const rubber=new THREE.MeshStandardMaterial({color:0x202322,roughness:.82});
 // Stations run from the broad angular bow (negative Z) to the square stern.
 const stations=[
  {z:-4.65,bw:.34,tw:.78,by:.02,ty:.72},
  {z:-3.95,bw:.88,tw:1.28,by:-.12,ty:.62},
  {z:-3.05,bw:1.31,tw:1.51,by:-.24,ty:.56},
  {z:-1.8,bw:1.43,tw:1.55,by:-.29,ty:.53},
  {z:2.9,bw:1.43,tw:1.55,by:-.29,ty:.53},
  {z:4.25,bw:1.36,tw:1.51,by:-.19,ty:.59}
 ];
 // Flat-bottom hull plate.
 {
  const v=[],idx=[];
  for(const p of stations)v.push(-p.bw,p.by,p.z,p.bw,p.by,p.z);
  for(let i=0;i<stations.length-1;i++){const n=i*2;idx.push(n,n+2,n+1,n+1,n+2,n+3);}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
  const bottom=new THREE.Mesh(geo,hullMat);bottom.receiveShadow=true;bottom.castShadow=true;g.add(bottom);
 }
 // Long sloping side sheets: the bow rises and narrows into a broad angular nose.
 for(const side of [-1,1]){
  const v=[],idx=[];
  for(const p of stations)v.push(side*p.bw,p.by,p.z,side*p.tw,p.ty,p.z);
  for(let i=0;i<stations.length-1;i++){
   const n=i*2;idx.push(n,n+1,n+2,n+1,n+3,n+2);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
  const panel=new THREE.Mesh(geo,hullMat);panel.castShadow=true;panel.receiveShadow=true;g.add(panel);
  // Heavy dark top cap and thin pale hull pinstripe.
  const railPoints=stations.map(p=>new THREE.Vector3(side*p.tw,p.ty+.045,p.z));
  const railCurve=new THREE.CatmullRomCurve3(railPoints);
  const rail=new THREE.Mesh(new THREE.TubeGeometry(railCurve,50,.075,8,false),gunwaleMat);rail.castShadow=true;g.add(rail);
  const stripePoints=stations.map(p=>new THREE.Vector3(side*(p.bw+(p.tw-p.bw)*.48),p.by+(p.ty-p.by)*.34,p.z));
  const stripeCurve=new THREE.CatmullRomCurve3(stripePoints);
  const stripe=new THREE.Mesh(new THREE.TubeGeometry(stripeCurve,50,.027,6,false),trimMat);g.add(stripe);
 }
 // Close the transom and raked bow face with solid aluminum panels.
 function endCap(z,bw,tw,by,ty){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute([-bw,by,z,bw,by,z,-tw,ty,z,tw,ty,z],3));
  geo.setIndex([0,1,2,1,3,2]);geo.computeVertexNormals();
  const cap=new THREE.Mesh(geo,hullMat);cap.castShadow=true;g.add(cap);
 }
 endCap(-4.65,.34,.78,.02,.72);
 endCap(4.25,1.36,1.51,-.19,.59);
 // Open interior floor with shallow side ledges.
 const floor=new THREE.Mesh(new THREE.BoxGeometry(2.78,.1,7.55),insideMat);
 floor.position.set(0,.12,-.02);g.add(floor);
 for(const side of [-1,1]){
  const innerLedge=new THREE.Mesh(new THREE.BoxGeometry(.2,.1,7.5),deckMat);
  innerLedge.position.set(side*1.28,.32,-.02);g.add(innerLedge);
 }
 // Broad raised angular bow casting platform, with a blunt, squared-off forward end.
 const bowShape=new THREE.Shape();
 bowShape.moveTo(-.66,4.48);bowShape.lineTo(.66,4.48);bowShape.lineTo(1.25,3.72);
 bowShape.lineTo(1.25,2.45);bowShape.lineTo(-1.25,2.45);bowShape.lineTo(-1.25,3.72);bowShape.closePath();
 const bowDeck=new THREE.Mesh(new THREE.ExtrudeGeometry(bowShape,{depth:.2,bevelEnabled:false}),deckMat);
 bowDeck.rotation.x=-Math.PI/2;bowDeck.position.y=.34;bowDeck.castShadow=true;g.add(bowDeck);
 // Recessed tread strips on the bow deck.
 for(let i=0;i<5;i++){
  const tread=new THREE.Mesh(new THREE.BoxGeometry(1.9,.025,.045),seatMat);
  tread.position.set(0,.555,-3.43+i*.19);g.add(tread);
 }
 // Three low transverse bench seats in the open cockpit.
 for(const z of [-1.55,.25,2.0]){
  const bench=new THREE.Mesh(new THREE.BoxGeometry(2.65,.14,.48),deckMat);bench.position.set(0,.34,z);g.add(bench);
  const cushion=new THREE.Mesh(new THREE.BoxGeometry(2.4,.1,.39),seatMat);cushion.position.set(0,.46,z);g.add(cushion);
 }
 // Simple open stern bench seat, mounted directly to the rear of the boat.
 // No backrest: the tiller operator sits beside the outboard with a clear deck.
 const tillerSeat=new THREE.Mesh(new THREE.BoxGeometry(1.05,.16,.52),seatMat);
 tillerSeat.position.set(-.62,.68,3.18);g.add(tillerSeat);
 // Aluminum mounting brackets connect the seat to the rear transom/deck.
 for(const side of [-1,1]){
  const bracket=new THREE.Mesh(new THREE.BoxGeometry(.075,.38,.10),motorAccent);
  bracket.position.set(-.62+side*.39,.48,3.34);g.add(bracket);
  const foot=new THREE.Mesh(new THREE.BoxGeometry(.18,.055,.22),motorAccent);
  foot.position.set(-.62+side*.39,.28,3.30);g.add(foot);
 }
 // Yamaha-style outboard in dark graphite and silver to match the bronze hull colors.
 const mount=new THREE.Mesh(new THREE.BoxGeometry(.78,.28,.24),rubber);mount.position.set(0,.5,4.26);g.add(mount);
 const engine=new THREE.Group();engine.position.set(0,.68,4.34);g.add(engine);
 const cowling=new THREE.Mesh(new THREE.BoxGeometry(.88,.9,.72),motorMat);cowling.position.y=.52;engine.add(cowling);
 const cowlingTop=new THREE.Mesh(new THREE.SphereGeometry(.45,16,10),motorMat);cowlingTop.scale.set(1,.48,.86);cowlingTop.position.set(0,.94,0);engine.add(cowlingTop);
 const badge=new THREE.Mesh(new THREE.BoxGeometry(.9,.075,.735),motorAccent);badge.position.set(0,.5,0);engine.add(badge);
 const shaft=new THREE.Mesh(new THREE.BoxGeometry(.19,1.0,.23),motorMat);shaft.position.set(0,-.27,.02);engine.add(shaft);
 const lower=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.46,4,8),motorAccent);lower.position.set(0,-.72,.02);engine.add(lower);
 const skeg=new THREE.Mesh(new THREE.BoxGeometry(.08,.38,.25),motorMat);skeg.position.set(0,-.95,-.08);engine.add(skeg);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.22,12),motorMat);hub.rotation.x=Math.PI/2;hub.position.set(0,-.81,.23);engine.add(hub);
 for(let i=0;i<3;i++){
  const blade=new THREE.Mesh(new THREE.BoxGeometry(.055,.42,.09),motorAccent);
  blade.position.set(0,-.81,.23);blade.rotation.z=i*Math.PI*2/3;engine.add(blade);
 }
 // Pivoting tiller arm and twist-grip throttle attached to the jet outboard.
 const tillerPivot=new THREE.Group();tillerPivot.position.set(0,.82,-.08);engine.add(tillerPivot);
 const tillerRod=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.95,12),motorAccent);
 tillerRod.rotation.x=-Math.PI/2;tillerRod.position.set(0,.28,-.48);tillerPivot.add(tillerRod);
 const tillerGrip=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.42,16),rubber);
 tillerGrip.rotation.z=Math.PI/2;tillerGrip.position.set(0,.76,-.88);tillerPivot.add(tillerGrip);
 const throttlePod=new THREE.Mesh(new THREE.BoxGeometry(.22,.16,.28),motorMat);
 throttlePod.position.set(.12,.68,-.83);tillerPivot.add(throttlePod);
 engine.userData.tillerPivot=tillerPivot;
 // Increase overall footprint while preserving the established hull shape and details.
 g.scale.set(1.2,1,1.24);
 return g;
}
const boat=makeJetBoat();boat.position.set(riverX(0),-.045,0);scene.add(boat);
// Deployable bow anchor: visible anchor stock, flukes and chain.
const anchorRig=new THREE.Group();anchorRig.visible=false;
const anchorMetal=new THREE.MeshStandardMaterial({color:0x626b6d,metalness:.72,roughness:.34});
const anchorShank=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,.9,10),anchorMetal);
anchorShank.rotation.x=Math.PI/2;anchorShank.position.set(0,-.15,-.1);anchorRig.add(anchorShank);
const anchorCrossbar=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.72,8),anchorMetal);
anchorCrossbar.rotation.z=Math.PI/2;anchorCrossbar.position.set(0,-.52,-.1);anchorRig.add(anchorCrossbar);
const anchorFluke=new THREE.Mesh(new THREE.ConeGeometry(.16,.48,5),anchorMetal);
anchorFluke.rotation.z=Math.PI/2;anchorFluke.position.set(-.31,-.59,-.1);anchorRig.add(anchorFluke);
const otherFluke=anchorFluke.clone();otherFluke.position.x=.31;otherFluke.rotation.z=-Math.PI/2;anchorRig.add(otherFluke);
const anchorChain=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,2.2,6),anchorMetal);
anchorChain.position.set(0,-1.45,.1);anchorRig.add(anchorChain);
anchorRig.position.set(0,-.35,-5.4);boat.add(anchorRig);
let anchorDropped=false,anchorPosition=null;

let boatMode=true,boatSpeed=0,heading=0,mouseYaw=0,mousePitch=0,locked=false,activeTool="RIFLE",shotCooldown=0;
let rifleAmmo=5,isReloading=false,reloadRemaining=0,isAiming=false;
const rifleAmmoMax=5;
const keys={};

 // First-person wooden-stock bolt-action .270 rifle with a Vortex-style optic.
 const rifleRig=new THREE.Group();camera.add(rifleRig);
 const rifleStockMat=new THREE.MeshStandardMaterial({color:0x704321,roughness:.72});
 const rifleStockDark=new THREE.MeshStandardMaterial({color:0x422819,roughness:.85});
 const rifleMetalMat=new THREE.MeshStandardMaterial({color:0x202426,metalness:.78,roughness:.27});
 const rifleRubberMat=new THREE.MeshStandardMaterial({color:0x101516,roughness:.86});
 const rifleLensMat=new THREE.MeshStandardMaterial({color:0x263f45,metalness:.35,roughness:.16});
 function riflePart(geo,mat,pos,rot){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;rifleRig.add(m);return m;}
 riflePart(new THREE.BoxGeometry(.145,.14,.78),rifleStockMat,[.37,-.34,-.55],[.06,0,0]);
 riflePart(new THREE.BoxGeometry(.15,.15,.30),rifleStockMat,[.37,-.34,-.99],[.02,0,0]);
 riflePart(new THREE.BoxGeometry(.135,.13,.52),rifleStockMat,[.37,-.34,-1.40]);
 riflePart(new THREE.BoxGeometry(.15,.032,.30),rifleStockDark,[.37,-.442,-.58]);
 riflePart(new THREE.BoxGeometry(.105,.11,.45),rifleMetalMat,[.37,-.245,-.94]);
 riflePart(new THREE.CylinderGeometry(.025,.025,.22,12),rifleMetalMat,[.285,-.20,-.84],[0,0,Math.PI/2]);
 riflePart(new THREE.SphereGeometry(.045,12,10),rifleMetalMat,[.18,-.20,-.84]);
 riflePart(new THREE.TorusGeometry(.095,.012,8,18),rifleMetalMat,[.37,-.36,-.90],[Math.PI/2,0,0]);
 riflePart(new THREE.BoxGeometry(.105,.18,.17),rifleMetalMat,[.37,-.42,-.91]);
 riflePart(new THREE.CylinderGeometry(.025,.029,1.35,16),rifleMetalMat,[.37,-.235,-1.88],[Math.PI/2,0,0]);
 riflePart(new THREE.CylinderGeometry(.029,.029,.09,16),rifleMetalMat,[.37,-.235,-2.57],[Math.PI/2,0,0]);
 // Simple dark suppressor prop for the in-game rifle model (visual only).
 riflePart(new THREE.CylinderGeometry(.043,.043,.38,20),rifleRubberMat,[.37,-.235,-2.79],[Math.PI/2,0,0]);
 riflePart(new THREE.CylinderGeometry(.047,.047,.045,20),rifleMetalMat,[.37,-.235,-2.99],[Math.PI/2,0,0]);
 riflePart(new THREE.BoxGeometry(.035,.085,.075),rifleMetalMat,[.37,-.17,-2.42]);
 riflePart(new THREE.CylinderGeometry(.062,.062,.60,20),rifleMetalMat,[.37,-.095,-1.02],[Math.PI/2,0,0]);
 riflePart(new THREE.CylinderGeometry(.105,.075,.20,20),rifleMetalMat,[.37,-.095,-1.34],[Math.PI/2,0,0]);
 riflePart(new THREE.CylinderGeometry(.085,.085,.12,20),rifleRubberMat,[.37,-.095,-.70],[Math.PI/2,0,0]);
 riflePart(new THREE.CylinderGeometry(.072,.072,.08,20),rifleRubberMat,[.37,-.095,-.61],[Math.PI/2,0,0]);
 riflePart(new THREE.CylinderGeometry(.052,.052,.13,16),rifleMetalMat,[.37,.015,-1.02]);
 riflePart(new THREE.CylinderGeometry(.065,.065,.08,16),rifleRubberMat,[.37,.015,-1.02]);
 riflePart(new THREE.CircleGeometry(.075,24),rifleLensMat,[.37,-.095,-.595]);
 rifleRig.scale.setScalar(1.38);
 rifleRig.position.set(.42,-.43,-.28);
 rifleRig.visible=true;

 // Procedural Yamaha-style jet-outboard audio. Audio starts on the first user key press.
let engineAudio=null;
function startEngineAudio(){
 if(engineAudio||!(window.AudioContext||window.webkitAudioContext))return;
 const Ctx=window.AudioContext||window.webkitAudioContext,ctx=new Ctx();
 const master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=520;filter.Q.value=.7;filter.connect(master);
 const fundamental=ctx.createOscillator();fundamental.type="sawtooth";fundamental.frequency.value=58;fundamental.connect(filter);fundamental.start();
 const exhaust=ctx.createOscillator();exhaust.type="square";exhaust.frequency.value=29;const exhaustGain=ctx.createGain();exhaustGain.gain.value=.16;exhaust.connect(exhaustGain);exhaustGain.connect(filter);exhaust.start();
 const pulse=ctx.createOscillator();pulse.type="triangle";pulse.frequency.value=116;const pulseGain=ctx.createGain();pulseGain.gain.value=.08;pulse.connect(pulseGain);pulseGain.connect(filter);pulse.start();
 engineAudio={ctx,master,fundamental,exhaust,pulse,filter};
}
function playRifleShot(){
 if(!engineAudio)return;
 const ctx=engineAudio.ctx;
 if(ctx.state==="suspended")ctx.resume();
 const now=ctx.currentTime;
 // Short broadband crack with a low, outdoor-style report tail, synthesized locally.
 const length=Math.floor(ctx.sampleRate*.48),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<length;i++){
  const t=i/ctx.sampleRate;
  const envelope=Math.exp(-t*15)*(1-.35*Math.exp(-t*90));
  data[i]=(Math.random()*2-1)*envelope;
 }
 const noise=ctx.createBufferSource();noise.buffer=buffer;
 const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.setValueAtTime(4200,now);filter.frequency.exponentialRampToValueAtTime(500,now+.38);
 const crack=ctx.createGain();crack.gain.setValueAtTime(.9,now);crack.gain.exponentialRampToValueAtTime(.001,now+.46);
 noise.connect(filter);filter.connect(crack);crack.connect(ctx.destination);noise.start(now);noise.stop(now+.48);
 const boom=ctx.createOscillator(),boomGain=ctx.createGain();
 boom.type="sine";boom.frequency.setValueAtTime(105,now);boom.frequency.exponentialRampToValueAtTime(38,now+.22);
 boomGain.gain.setValueAtTime(.55,now);boomGain.gain.exponentialRampToValueAtTime(.001,now+.28);
 boom.connect(boomGain);boomGain.connect(ctx.destination);boom.start(now);boom.stop(now+.3);
}
function updateEngineAudio(){
 if(!engineAudio)return;
 const {ctx,master,fundamental,exhaust,pulse,filter}=engineAudio;
 const speed=Math.min(1,Math.abs(boatSpeed)/15.65);
 const throttle=keys.KeyW?1:keys.KeyS?.35:.12;
 const rpm=58+speed*92+throttle*24;
 fundamental.frequency.setTargetAtTime(rpm,ctx.currentTime,.12);
 exhaust.frequency.setTargetAtTime(rpm*.5,ctx.currentTime,.12);
 pulse.frequency.setTargetAtTime(rpm*2,ctx.currentTime,.12);
 filter.frequency.setTargetAtTime(430+speed*1550,ctx.currentTime,.15);
 master.gain.setTargetAtTime(boatMode?.035+speed*.12:0,ctx.currentTime,.18);
}

let bankBumpCooldown=0;
const player={x:boat.position.x+5,y:1.1,z:1.5};

function makeAnimal(type,x,z){
 const group=new THREE.Group();
 const isCaribou=type==="CARIBOU";
 const brown=new THREE.MeshStandardMaterial({color:type==="MOOSE"?0x554333:type==="GRIZZLY"?0x58422f:0x74634d,roughness:1});
 const dark=new THREE.MeshStandardMaterial({color:0x282722,roughness:1});
 const antler=new THREE.MeshStandardMaterial({color:0x9d8968,roughness:.9});
 const cream=new THREE.MeshStandardMaterial({color:0xd1c8ad,roughness:1});
 const pale=new THREE.MeshStandardMaterial({color:0xb9b29d,roughness:1});
 const muzzleMat=new THREE.MeshStandardMaterial({color:0x302c28,roughness:.95});
 const legPivots=[];
 function ellipsoid(mat,pos,scale,detail=16){
  const m=new THREE.Mesh(new THREE.SphereGeometry(1,detail,12),mat);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
 }
 function tube(points,radius,mat,segments=18){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,segments,radius,7,false),mat);mesh.castShadow=true;group.add(mesh);return mesh;
 }
 if(isCaribou){
  // Deep-bodied tundra caribou with a sloping shoulder, pale saddle and heavy winter neck.
  ellipsoid(brown,[0,1.42,.05],[.69,.66,1.27],20);
  ellipsoid(pale,[0,1.56,.83],[.60,.48,.48]);
  ellipsoid(cream,[0,1.13,.02],[.54,.27,.91]);
  // Shoulder hump and long pale throat mane.
  ellipsoid(brown,[0,1.72,-.58],[.59,.56,.58]);
  const neck=ellipsoid(cream,[0,1.86,-.78],[.38,.72,.43]);neck.rotation.x=-.35;
  ellipsoid(brown,[0,2.12,-1.02],[.29,.39,.34]).rotation.x=-.28;
  // Narrow head, long muzzle, dark nose and jaw.
  ellipsoid(brown,[0,2.22,-1.28],[.26,.27,.43]);
  ellipsoid(pale,[0,2.10,-1.55],[.20,.16,.34]);
  ellipsoid(muzzleMat,[0,2.12,-1.82],[.16,.12,.12]);
  // Ears angle outward from the crown.
  for(const side of [-1,1]){
   const ear=ellipsoid(brown,[side*.35,2.35,-1.02],[.13,.10,.34]);ear.rotation.y=side*.48;ear.rotation.z=-side*.2;
   ellipsoid(dark,[side*.235,2.27,-1.49],[.045,.05,.035],10);
  }
  // Four articulated legs on pivots so the caribou can cycle through a natural running gait.
  for(const side of [-1,1])for(const zLeg of [-.76,.82]){
   const hipX=side*.42,front=zLeg<0;
   const legPivot=new THREE.Group();
   legPivot.position.set(hipX,1.08,zLeg);group.add(legPivot);
   const upper=new THREE.Mesh(new THREE.CylinderGeometry(.105,.075,.55,9),brown);
   upper.position.y=-.27;upper.rotation.z=side*.025;legPivot.add(upper);
   const knee=new THREE.Group();knee.position.set(0,-.53,0);legPivot.add(knee);
   const lower=new THREE.Mesh(new THREE.CylinderGeometry(.052,.068,.57,8),dark);
   lower.position.y=-.28;knee.add(lower);
   const hoof=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.23),dark);
   hoof.position.set(0,-.59,-.025);knee.add(hoof);
   legPivots.push({pivot:legPivot,knee,front,side});
  }
  // Large branching caribou antlers: broad swept main beams, brow tines and multiple crown points.
  for(const side of [-1,1]){
   const root=[side*.16,2.48,-1.05];
   const beam=[
    root,[side*.28,2.67,-.98],[side*.48,2.91,-.84],
    [side*.66,3.22,-.70],[side*.72,3.58,-.62],
    [side*.66,3.91,-.55],[side*.82,4.12,-.48]
   ];
   tube(beam,.075,antler,30);
   // Upright crown tines along the outside of the beam.
   tube([[side*.48,2.91,-.84],[side*.43,3.22,-.79],[side*.31,3.43,-.77]],.043,antler,14);
   tube([[side*.61,3.16,-.72],[side*.48,3.43,-.68],[side*.42,3.67,-.62]],.043,antler,14);
   tube([[side*.70,3.49,-.63],[side*.60,3.75,-.58],[side*.58,3.96,-.53]],.04,antler,14);
   tube([[side*.68,3.78,-.57],[side*.83,3.96,-.52],[side*.99,4.03,-.47]],.04,antler,14);
   // Long forward brow tine characteristic of caribou.
   tube([[side*.25,2.64,-1.02],[side*.47,2.73,-1.25],[side*.69,2.85,-1.43],[side*.78,3.02,-1.49]],.052,antler,18);
   tube([[side*.43,2.75,-1.25],[side*.48,2.96,-1.34],[side*.43,3.12,-1.37]],.038,antler,12);
  }
 }else{
  const body=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),brown);
  body.scale.set(type==="MOOSE"?.78:.62,type==="MOOSE"?.72:.58,1.12);body.position.y=1.35;body.castShadow=true;group.add(body);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.24,.38,.95,10),brown);neck.position.set(0,1.72,-.68);neck.rotation.x=-.38;group.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.32,14,12),brown);head.scale.set(.85,.85,1.25);head.position.set(0,2.03,-1.08);group.add(head);
  for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,1.05,8),dark);leg.position.set(side*.38,.55,-.48);group.add(leg);const leg2=leg.clone();leg2.position.z=.62;group.add(leg2);}
  if(type==="MOOSE"){
   for(const side of [-1,1]){const beam=new THREE.Mesh(new THREE.CylinderGeometry(.035,.06,.9,7),antler);beam.position.set(side*.34,2.48,-.98);beam.rotation.z=side*.48;group.add(beam);}
  }else{const hump=new THREE.Mesh(new THREE.SphereGeometry(.5,12,10),brown);hump.scale.set(1,.75,1.2);hump.position.set(0,1.8,.25);group.add(hump);}
 }
 group.position.set(x,-.65,z);
 group.userData={type,phase:Math.random()*6.28,speed:.4+Math.random()*.4,alive:true,hp:2+Math.floor(Math.random()*3),maxHp:0,homeX:x,homeZ:z,legPivots:isCaribou?legPivots:[],baseY:-.65};
 group.userData.maxHp=group.userData.hp;scene.add(group);return group;
}
const animals=[];
for(let i=0;i<16;i++){const z=-410+i*52,x=riverX(z)+(Math.random()<.5?-1:1)*(55+Math.random()*90);animals.push(makeAnimal(i%5===0?"MOOSE":i%4===0?"GRIZZLY":"CARIBOU",x,z));}

function makeRain(){
 const count=1100,positions=new Float32Array(count*3);
 for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*240;positions[i*3+1]=Math.random()*65;positions[i*3+2]=(Math.random()-.5)*240;}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
 const rain=new THREE.Points(geo,new THREE.PointsMaterial({color:0xc9d8d7,size:.11,transparent:true,opacity:.5}));scene.add(rain);return rain;
}
const rain=makeRain();
const raycaster=new THREE.Raycaster();
function toast(message){const el=document.querySelector("#notice");if(el)el.textContent=message;}
function updateHud(){
 document.querySelector("#vesselName").textContent="SEAARK FLAT-BOTTOM BOAT";
 document.querySelector("#conditions").textContent="FALL · OVERCAST";
 document.querySelector("#crew").textContent="SOLO EXPEDITION";
 document.querySelector("#weaponName").textContent=activeTool;
 document.querySelector("#objective").textContent="Travel the Chipp River and watch for wildlife";
 rifleRig.visible=activeTool==="RIFLE";
 updateAmmoHud();
}
function updateAmmoHud(){
 const count=document.querySelector("#ammoCount");if(count)count.textContent=isReloading?"RELOADING "+reloadRemaining.toFixed(1)+"s":rifleAmmo+" / "+rifleAmmoMax;
 const fill=document.querySelector("#reloadFill");if(fill)fill.style.width=isReloading?((3-reloadRemaining)/3*100)+"%":"0%";
 const scope=document.querySelector("#scopeOverlay");if(scope)scope.classList.toggle("visible",isAiming&&activeTool==="RIFLE");
}
function beginReload(){
 if(activeTool!=="RIFLE"||isReloading||rifleAmmo===rifleAmmoMax)return;
 isReloading=true;reloadRemaining=3;isAiming=false;toast("RELOADING — 3 SECONDS");updateAmmoHud();
}
function setAim(on){
 isAiming=!!on&&activeTool==="RIFLE"&&!isReloading;
 camera.fov=isAiming?30:72;camera.updateProjectionMatrix();
 updateAmmoHud();
}

// First-person controls: click to capture mouse, left-click fires, right-click aims.
renderer.domElement.addEventListener("click",()=>{if(!locked)renderer.domElement.requestPointerLock?.();});
renderer.domElement.addEventListener("contextmenu",e=>e.preventDefault());
renderer.domElement.addEventListener("mousedown",e=>{
 if(!locked)return;
 if(e.button===2)setAim(true);
 if(e.button===0)fire();
});
document.addEventListener("mouseup",e=>{if(e.button===2)setAim(false);});
document.addEventListener("pointerlockchange",()=>{locked=document.pointerLockElement===renderer.domElement;if(!locked)setAim(false);});
document.addEventListener("mousemove",e=>{if(!locked)return;mouseYaw-=e.movementX*.0022;mousePitch-=e.movementY*.0018;mousePitch=THREE.MathUtils.clamp(mousePitch,-.65,.55);});
document.addEventListener("keydown",e=>{startEngineAudio();if(e.code==="KeyG"&&!e.repeat&&boatMode){anchorDropped=!anchorDropped;anchorRig.visible=anchorDropped;if(anchorDropped){boatSpeed=0;anchorPosition=boat.position.clone();toast("ANCHOR DOWN — BOAT SECURED");}else{anchorPosition=null;toast("ANCHOR RETRIEVED");}}keys[e.code]=true;if(e.code==="Digit1"){activeTool="RIFLE";toast("RIFLE READY");updateHud();}if(e.code==="Digit2"){activeTool="BINOCULARS";setAim(false);toast("BINOCULARS READY");updateHud();}if(e.code==="KeyR"&&!e.repeat)beginReload();if(e.code==="KeyE"){boatMode=!boatMode;if(!boatMode){const side=1;const z=boat.position.z;const slope=(riverX(z+1)-riverX(z-1))/2;const n=Math.sqrt(1+slope*slope);player.x=riverX(z)+(slope/n)*side*(riverHalfWidth+31);player.z=z+(-1/n)*side*(riverHalfWidth+31);player.y=1.1;toast("ON THE GRAVEL BEACH — PRESS E NEAR THE BOAT TO BOARD");}else toast("BOARDED THE JET BOAT");}if(e.code==="Escape")document.exitPointerLock?.();});
document.addEventListener("keyup",e=>keys[e.code]=false);
function fire(){
 if(activeTool!=="RIFLE"||shotCooldown>0||isReloading)return;
 if(rifleAmmo<=0){toast("MAGAZINE EMPTY — PRESS R TO RELOAD");return;}
 startEngineAudio();if(engineAudio&&engineAudio.ctx.state==="suspended")engineAudio.ctx.resume();
 shotCooldown=1.3;rifleAmmo--;updateAmmoHud();playRifleShot();
 const origin=camera.position.clone(),dir=new THREE.Vector3();camera.getWorldDirection(dir);raycaster.set(origin,dir);raycaster.far=180;
 const targets=[];animals.forEach(a=>{if(a.userData.alive)a.traverse(o=>{if(o.isMesh)targets.push(o);});});
 const hit=raycaster.intersectObjects(targets,false)[0];
 if(hit){let root=hit.object;while(root&&!root.userData.type)root=root.parent;if(root&&root.userData.alive){root.userData.hp--;const left=root.userData.hp;if(left<=0){root.userData.alive=false;root.visible=false;toast(root.userData.type+" DOWN — HARVEST SITE MARKED");}else toast(root.userData.type+" HIT — "+left+" SHOTS REMAINING");return;}}
 toast("SHOT FIRED — TRACK THE ANIMAL");
}

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04),time=clock.elapsedTime;
 shotCooldown=Math.max(0,shotCooldown-dt);
 if(isReloading){
  reloadRemaining=Math.max(0,reloadRemaining-dt);
  if(reloadRemaining<=0){isReloading=false;rifleAmmo=rifleAmmoMax;toast("RIFLE RELOADED — 5 ROUNDS");}
  updateAmmoHud();
 }
 // Keep the rifle rigidly planted in the player's view while the boat is moving.
 // Only the deliberate aim-down-sights transition changes its position; no extra sway or lag.
 const rifleTarget=isAiming?new THREE.Vector3(.04,-.30,-.22):new THREE.Vector3(.42,-.43,-.28);
 rifleRig.position.copy(rifleTarget);
 rifleRig.rotation.set(0,0,0);
 bankBumpCooldown=Math.max(0,bankBumpCooldown-dt);
 const w=water.geometry.attributes.position;
 for(let i=0;i<w.count;i++){const x=w.getX(i),z=w.getZ(i);w.setY(i,baseY[i]+Math.sin(x*.12+z*.035+time*1.3)*.028+Math.cos(z*.08-time*.8)*.018);}
 w.needsUpdate=true;water.geometry.computeVertexNormals();
 const rainPos=rain.geometry.attributes.position;
 for(let i=0;i<rainPos.count;i++){let y=rainPos.getY(i)-dt*25;if(y<0)y=55+Math.random()*10;rainPos.setY(i,y);}
 if(boatMode){
  const throttle=anchorDropped?0:(keys.KeyW?1:0)-(keys.KeyS?1:0),steer=anchorDropped?0:(keys.KeyA?1:0)-(keys.KeyD?1:0);
  boatSpeed=anchorDropped?0:THREE.MathUtils.clamp(boatSpeed+throttle*dt*6.0,-4.5,15.65);if(!anchorDropped)boatSpeed*=Math.pow(.992,dt*60);if(anchorDropped&&anchorPosition){boat.position.x=anchorPosition.x;boat.position.z=anchorPosition.z;}
  updateEngineAudio();
  heading+=steer*dt*(.8+Math.abs(boatSpeed)*.075);
  const outboard=boat.children.find(o=>o.userData?.tillerPivot);
  if(outboard){outboard.rotation.y=steer*.28;outboard.userData.tillerPivot.rotation.y=steer*.62;}
  boat.rotation.y=heading;
  const nextX=boat.position.x-Math.sin(heading)*boatSpeed*dt;
  const nextZ=boat.position.z-Math.cos(heading)*boatSpeed*dt;
  // Keep the hull inside the channel and bump it back from the bank on contact.
  const localSlope=(riverX(nextZ+2)-riverX(nextZ-2))/4;
  const crossTrack=Math.abs(nextX-riverX(nextZ))/Math.sqrt(1+localSlope*localSlope);
  const bankWidth=riverHalfWidth+Math.sin(nextZ*.021)*2.8+Math.sin(nextZ*.008)*3.6;
  const shoalHit=shallowZones.find(zone=>Math.abs(nextZ-zone.z)<zone.length&&Math.abs(crossTrack-zone.offset)<zone.width);
  if(shoalHit){
   // Shallow water is passable; only add a tiny drag instead of trapping the hull.
   boatSpeed*=.995;
   if(bankBumpCooldown<=0){toast("SHALLOW WATER — REDUCE SPEED");bankBumpCooldown=3.0;}
  }
  if(crossTrack>bankWidth-2.4){
   boatSpeed*=-.16;
   if(bankBumpCooldown<=0){toast("BANK CONTACT — BACK UP AND STEER INTO THE CHANNEL");bankBumpCooldown=1.5;}
  }else{boat.position.x=nextX;boat.position.z=nextZ;}
  boat.position.y=-.045+Math.sin(time*1.7)*.025;
  // First-person view is seated at the helm, on the same side as the console and wheel.
  const helmOffset=new THREE.Vector3(-.62,1.28,3.18).applyAxisAngle(new THREE.Vector3(0,1,0),heading);
  const target=new THREE.Vector3(boat.position.x+helmOffset.x,boat.position.y+helmOffset.y,boat.position.z+helmOffset.z);
  camera.position.lerp(target,1-Math.exp(-dt*8));
  camera.rotation.order="YXZ";camera.rotation.y=heading+mouseYaw;camera.rotation.x=mousePitch;
 }else{
  const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0),speed=5.5;
  const moveX=(Math.sin(mouseYaw)*forward+Math.cos(mouseYaw)*side)*speed*dt;
  const moveZ=(-Math.cos(mouseYaw)*forward+Math.sin(mouseYaw)*side)*speed*dt;
  const nextPlayerX=player.x+moveX,nextPlayerZ=player.z+moveZ;
  // Solid collision around raised tundra bluffs and the large willow/shrub clumps.
  let blocked=false;
  for(const obstacle of landObstacles){
   const dx=nextPlayerX-obstacle.x,dz=nextPlayerZ-obstacle.z;
   if((dx*dx)/(obstacle.rx*obstacle.rx)+(dz*dz)/(obstacle.rz*obstacle.rz)<1.0){blocked=true;break;}
  }
  // The exposed cut-bank edge is solid; keep the player on the walkable floodplain.
  const bankSlope=(riverX(nextPlayerZ+2)-riverX(nextPlayerZ-2))/4;
  const across=Math.abs(nextPlayerX-riverX(nextPlayerZ))/Math.sqrt(1+bankSlope*bankSlope);
  const bankLimit=riverHalfWidth+Math.sin(nextPlayerZ*.021)*2.8+Math.sin(nextPlayerZ*.008)*3.6+4;
  if(!blocked&&across<bankLimit){blocked=true;}
  if(!blocked){player.x=nextPlayerX;player.z=nextPlayerZ;}
  else{
   // Allow movement parallel to an obstacle or bank instead of freezing the player.
   const slideX=player.x+moveX,slideZ=player.z;
   const slideAcross=Math.abs(slideX-riverX(slideZ));
   const slideBlocked=landObstacles.some(o=>((slideX-o.x)**2)/(o.rx*o.rx)+((slideZ-o.z)**2)/(o.rz*o.rz)<1);
   if(!slideBlocked&&slideAcross>bankLimit)player.x=slideX;
   else{
    const sideX=player.x,sideZ=player.z+moveZ;
    const sideBlocked=landObstacles.some(o=>((sideX-o.x)**2)/(o.rx*o.rx)+((sideZ-o.z)**2)/(o.rz*o.rz)<1);
    if(!sideBlocked)player.z=sideZ;
   }
  }
  camera.position.set(player.x,player.y,player.z);camera.rotation.order="YXZ";camera.rotation.y=mouseYaw;camera.rotation.x=mousePitch;
 }
 renderer.render(scene,camera);
}
updateHud();
const launchButton=document.querySelector("#launch");
if(launchButton)launchButton.addEventListener("click",()=>{document.querySelector("#intro")?.classList.add("hidden");document.querySelector("#hud")?.classList.remove("hidden");toast("WELCOME TO THE CHIPP RIVER");renderer.domElement.requestPointerLock?.();});
animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
