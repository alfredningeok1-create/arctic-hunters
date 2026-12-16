const http=require("http"),fs=require("fs"),path=require("path"),WebSocket=require("ws");
const PORT=process.env.PORT||8080,ROOT=__dirname;
const server=http.createServer((req,res)=>{const urlPath=decodeURIComponent((req.url||"/").split("?")[0]),filePath=path.join(ROOT,urlPath==="/"?"index.html":urlPath);if(!filePath.startsWith(ROOT)){res.writeHead(403);return res.end("Forbidden");}fs.readFile(filePath,(err,data)=>{if(err){res.writeHead(404);return res.end("Not found");}const ext=path.extname(filePath),types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json"};res.writeHead(200,{"Content-Type":types[ext]||"application/octet-stream"});res.end(data);});});
const wss=new WebSocket.Server({server}),players=new Map(),seals=Array.from({length:12},(_,i)=>({id:"seal-"+i,x:Math.cos(i*2.4)*(45+(i%3)*12),z:Math.sin(i*2.4)*(45+(i%3)*12),state:"swimming"}));
const icePositions=Array.from({length:148},(_,j)=>{const a=j*2.399,r=j<34?20+(j%8)*5:46+(j%13)*12;return{x:Math.cos(a)*r,z:Math.sin(a)*r};});
const walruses=Array.from({length:10},(_,i)=>{const ice=icePositions[(i*9+4)%icePositions.length];return{id:"walrus-"+i,x:ice.x+(i%2?-.55:.55),z:ice.z+(i%3-.8)*.42,state:"swimming"};});
function send(ws,data){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data));}
function broadcast(data,except){const raw=JSON.stringify(data);for(const p of players.values())if(p.ws!==except&&p.ws.readyState===WebSocket.OPEN)p.ws.send(raw);}
function ownerOf(p){return p.role==="passenger"?players.get(p.boatId):p;}
function publicPlayer(p){const owner=ownerOf(p)||p;return{id:p.id,name:p.name,x:owner.x,z:owner.z,rot:owner.rot,viewYaw:p.viewYaw||0,boat:p.boatType,boatType:owner.boatType,boatId:p.boatId,role:p.role,passengerId:p.passengerId||null};}
function snapshot(){return{type:"snapshot",players:[...players.values()].map(publicPlayer),seals,walruses};}
function lobbyUpdate(){broadcast(snapshot());}
wss.on("connection",ws=>{
 if(players.size>=16){send(ws,{type:"full"});ws.close();return;}
 const id=Math.random().toString(36).slice(2,10),player={id,ws,name:"Arctic Explorer",x:(Math.random()-.5)*8,z:(Math.random()-.5)*8,rot:0,viewYaw:0,boat:"lund",boatType:"lund",boatId:id,role:"driver",passengerId:null};
 players.set(id,player);send(ws,{type:"welcome",id,snapshot:snapshot()});lobbyUpdate();
 ws.on("message",raw=>{let msg;try{msg=JSON.parse(raw);}catch{return;}
  if(msg.type==="state"){
   player.name=String(msg.name||"Arctic Explorer").slice(0,18);
   if(player.role==="driver"){
    player.x=Math.max(-240,Math.min(240,Number(msg.x)||0));player.z=Math.max(-240,Math.min(240,Number(msg.z)||0));player.rot=Number(msg.rot)||0;
    player.boatType=["lund","north-river","river-boat","bowhead-skiff","bowhead-cabin"].includes(msg.boatType)?msg.boatType:"lund";player.boat=player.boatType;
   }else player.viewYaw=Number(msg.rot)||0;
   broadcast({type:"playerState",player:publicPlayer(player)},ws);
  }else if(msg.type==="board"){
   const target=players.get(String(msg.target||""));
   if(!target||target.id===id){send(ws,{type:"boardResult",ok:false,reason:"That boat is no longer available."});return;}
   const owner=ownerOf(target);
   if(!owner||owner.id===id||owner.passengerId){send(ws,{type:"boardResult",ok:false,reason:"That boat already has a passenger."});return;}
   if(player.passengerId){send(ws,{type:"boardResult",ok:false,reason:"Your boat already has a passenger."});return;}
   if(player.role==="passenger"){const old=players.get(player.boatId);if(old&&old.passengerId===id)old.passengerId=null;}
   player.role="passenger";player.boatId=owner.id;owner.passengerId=id;
   send(ws,{type:"boardResult",ok:true,boatId:owner.id,role:"passenger"});lobbyUpdate();
  }else if(msg.type==="ownBoat"){
   if(player.role==="passenger"){const old=players.get(player.boatId);if(old&&old.passengerId===id)old.passengerId=null;}
   player.role="driver";player.boatId=id;player.passengerId=null;
   send(ws,{type:"boardResult",ok:true,boatId:id,role:"driver"});lobbyUpdate();
  }else if(msg.type==="action"&&["flare","shoot","shootWalrus","harpoon","butcher"].includes(msg.action)){
   const owner=ownerOf(player)||player,seal=seals.find(s=>s.id===msg.target),walrus=walruses.find(w=>w.id===msg.target);
   if(seal&&msg.action==="shoot"&&seal.state==="swimming"&&Math.hypot(owner.x-seal.x,owner.z-seal.z)<220){seal.state="shot";send(ws,{type:"actionResult",ok:true,target:seal.id});broadcast({type:"sealUpdate",seal});}
   else if(walrus&&msg.action==="shootWalrus"&&walrus.state==="swimming"&&Math.hypot(owner.x-walrus.x,owner.z-walrus.z)<220){walrus.state="shot";walrus.hitBy=id;send(ws,{type:"actionResult",ok:true,target:walrus.id,state:"shot"});broadcast({type:"walrusUpdate",walrus});}
   else if(seal&&msg.action==="harpoon"&&seal.state==="shot"&&Math.hypot(owner.x-seal.x,owner.z-seal.z)<220){seal.state="harpooned";broadcast({type:"sealUpdate",seal});}
   else if(seal&&msg.action==="butcher"&&seal.state==="harpooned"&&Math.hypot(owner.x-seal.x,owner.z-seal.z)<220){seal.state="harvested";broadcast({type:"sealUpdate",seal});}
   else if(msg.action==="flare")broadcast({type:"event",playerId:id,action:"flare"});
   else if(msg.action==="shoot"||msg.action==="shootWalrus")send(ws,{type:"actionResult",ok:false,target:msg.target});
  }
 });
 ws.on("close",()=>{if(player.role==="passenger"){const owner=players.get(player.boatId);if(owner&&owner.passengerId===id)owner.passengerId=null;}if(player.passengerId){const passenger=players.get(player.passengerId);if(passenger){passenger.role="driver";passenger.boatId=passenger.id;send(passenger.ws,{type:"boardResult",ok:true,boatId:passenger.id,role:"driver"});}}players.delete(id);broadcast({type:"leave",id});lobbyUpdate();});
});
setInterval(()=>broadcast(snapshot()),900);server.listen(PORT,()=>console.log("Arctic Hunters running on "+PORT));
