# ARCTIC HUNTERS — Multiplayer Prototype

A first-person, browser-based Arctic boat expedition prototype. It includes a low-poly 3D ocean/ice environment, boat steering, wildlife observation interactions, and a WebSocket server that synchronizes up to 16 players' boats.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:8080` in your browser.
5. Open the same URL in other browser windows/devices on the same network to test multiplayer.

## Controls
- Click **Join Expedition**, then move your mouse to look (click the game again to recapture the pointer).
- `W` / `S`: forward / reverse
- `A` / `D`: steer
- `F`: launch a signal flare (crew notification)
- `E`: scan nearby wildlife
- `H`: log a non-lethal field-study sample
- `Esc`: release mouse

## Hosting online
Deploy this Node.js app to a host that supports persistent WebSocket connections (for example, a Node-capable app host). Set its start command to `npm start`, expose the assigned port, and use HTTPS so the browser connects over secure WebSockets (`wss://`). Share the deployed URL with friends.

## Current prototype scope
This is a playable foundation, not a finished commercial game. Multiplayer currently synchronizes boat positions, callsigns, and simple crew events. Wildlife and world state are client-side demo entities; persistence, accounts, matchmaking, anti-cheat, voice chat, dedicated authoritative simulation, and production-grade networking still need implementation. The wildlife interactions are intentionally non-lethal observation/sample mechanics in this starter build.
