import express from "express";
import http from "http";
import { WebSocketServer } from "ws";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// Create WebSocket server **attached to the same server**
const wss = new WebSocketServer({ server });

// Shared value that updates every 10 seconds
let value = 0;

// Update value every 10 seconds and broadcast to WS clients
setInterval(() => {
  value += 10;
  console.log("New value:", value);

  // broadcast to all connected clients
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send("Value is " + value);
    }
  });
}, 10000);

// WebSocket connection handler
wss.on("connection", (ws) => {
  console.log("WebSocket client connected");

  // send initial value immediately
  ws.send("Value is " + value);

  ws.on("error", (err) => {
    console.error("WebSocket error:", err);
  });
});

// Serve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Polling endpoint
app.get("/value", (req, res) => {
  console.log("polled");
  res.send("Value is " + value);
});

// Start server
server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
  console.log("WebSocket also running on ws://localhost:3000");
});
``;
