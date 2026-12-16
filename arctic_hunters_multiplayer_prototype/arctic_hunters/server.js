const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const filePath = path.join(ROOT, urlPath === "/" ? "index.html" : urlPath);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    const ext = path.extname(filePath);
    const types = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".json":"application/json" };
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
    res.end(data);
  });
});

const wss = new WebSocket.Server({ server });
const players = new Map();
const seals = Array.from({length: 12}, (_, i) => ({
  id: "seal-" + i,
  x: Math.cos(i * 2.4) * (45 + (i % 3) * 12),
  z: Math.sin(i * 2.4) * (45 + (i % 3) * 12),
  state: "swimming"
}));

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
function broadcast(data, except) {
  const raw = JSON.stringify(data);
  for (const [id, p] of players) if (p.ws !== except && p.ws.readyState === WebSocket.OPEN) p.ws.send(raw);
}
function snapshot() {
  return { type:"snapshot", players:[...players.values()].map(p => ({id:p.id,name:p.name,x:p.x,z:p.z,rot:p.rot,boat:p.boat})), seals };
}
wss.on("connection", ws => {
  if (players.size >= 16) { send(ws, {type:"full"}); ws.close(); return; }
  const id = Math.random().toString(36).slice(2, 10);
  const player = { id, ws, name:"Arctic Explorer", x:(Math.random()-.5)*8, z:(Math.random()-.5)*8, rot:0, boat:"Skiff" };
  players.set(id, player);
  send(ws, { type:"welcome", id, snapshot:snapshot() });
  broadcast({type:"join", player:{id,name:player.name,x:player.x,z:player.z,rot:0,boat:player.boat}}, ws);

  ws.on("message", raw => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === "state") {
      player.name = String(msg.name || "Arctic Explorer").slice(0,18);
      player.x = Math.max(-240, Math.min(240, Number(msg.x)||0));
      player.z = Math.max(-240, Math.min(240, Number(msg.z)||0));
      player.rot = Number(msg.rot)||0;
      player.boat = String(msg.boat || "Skiff").slice(0,20);
      broadcast({type:"playerState",player:{id,name:player.name,x:player.x,z:player.z,rot:player.rot,boat:player.boat}}, ws);
    } else if (msg.type === "action" && ["flare","harpoon","harvest"].includes(msg.action)) {
      broadcast({type:"event",playerId:id,action:msg.action,target:msg.target || null});
    }
  });
  ws.on("close", () => {
    players.delete(id);
    broadcast({type:"leave",id});
  });
});
setInterval(() => broadcast(snapshot()), 1800);
server.listen(PORT, () => console.log(`Arctic Hunters running on http://localhost:${PORT}`));
