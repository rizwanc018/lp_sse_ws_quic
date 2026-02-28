const express = require("express");
const path = require("path");
const app = express();
const PORT = 3000;

app.use(express.static(__dirname));

app.get("/events", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.flushHeaders();

    res.write(`data: ${JSON.stringify({ type: "connected", message: "Connected to SSE stream!" })}\n\n`);

    const interval = setInterval(() => {
        const data = {
            type: "tick",
            time: new Date().toLocaleTimeString(),
            uptime: Math.floor(process.uptime()),
            random: Math.floor(Math.random() * 100),
        };
        res.write(`data: ${JSON.stringify(data)}\n\n`);
    }, 1000);


    req.on("close", () => {
        clearInterval(interval);
        console.log("Client disconnected");
    });
});

app.listen(PORT, () => {
    console.log(`SSE server running at http://localhost:${PORT}`);
});
