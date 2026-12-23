
const express = require("express");
const http = require("http");
const { WebSocketServer } = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static(__dirname));

wss.on("connection", (ws) => {
    console.log("WebSocket client connected");

    let sequence = 0;

    const timer = setInterval(() => {
        if (ws.readyState !== 1) return;

        sequence++;

        const data = {
            sequence,
            x: 80 + Math.floor(Math.random() * 350),
            y: 80 + Math.floor(Math.random() * 180),
            balance: "5000",
            timestamp: Date.now()
        };

        ws.send(JSON.stringify(data));
    }, 500);

    ws.on("close", () => clearInterval(timer));
});

server.listen(3000, "127.0.0.1", () => {
    console.log("Canvas server running:");
    console.log("http://127.0.0.1:3000");
});
