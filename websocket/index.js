const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const path = require("path");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Serve the frontend
app.use(express.static(__dirname));

let clientCount = 0;

wss.on("connection", (ws) => {
  clientCount++;
  const clientId = clientCount;
  console.log(`Client #${clientId} connected. Total: ${wss.clients.size}`);

  // Send welcome message to new client
  ws.send(JSON.stringify({
    type: "system",
    text: `Welcome! You are client #${clientId}.`,
    time: timestamp(),
  }));

  // Broadcast join notice to everyone else
  broadcast(ws, {
    type: "system",
    text: `Client #${clientId} joined. (${wss.clients.size} online)`,
    time: timestamp(),
  });

  ws.on("message", (data) => {
    let parsed;
    try { parsed = JSON.parse(data); } catch { return; }

    console.log(`[#${clientId}]: ${parsed.text}`);

    // Echo back to sender with "you" label
    ws.send(JSON.stringify({
      type: "self",
      text: parsed.text,
      time: timestamp(),
    }));

    broadcast(ws, {
      type: "message",
      from: `Client #${clientId}`,
      text: parsed.text,
      time: timestamp(),
    });
  });

  ws.on("close", () => {
    console.log(`Client #${clientId} disconnected.`);
    broadcast(null, {
      type: "system",
      text: `Client #${clientId} left. (${wss.clients.size} online)`,
      time: timestamp(),
    });
  });
});

function broadcast(sender, msg) {
  const data = JSON.stringify(msg);
  for (const client of wss.clients) {
    if (client !== sender && client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

function timestamp() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`\n  WebSocket Chat running at http://localhost:${PORT}\n`);
});