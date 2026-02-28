const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
// Waiting clients 
let waitingClients = [];

app.use(express.static(__dirname));

app.get("/poll", (req, res) => {
    waitingClients.push(res);
    console.log({ waitingClients });

    const timeout = setTimeout(() => {
        const index = waitingClients.indexOf(res);
        if (index !== -1) {
            waitingClients.splice(index, 1);
        }
        res.status(204).end();
    }, 30000);

    // Clean up if the client disconnects before we respond
    req.on("close", () => {
        clearTimeout(timeout);
        const index = waitingClients.indexOf(res);
        if (index !== -1) {
            waitingClients.splice(index, 1);
        }
    });
});

// Send a message — flushes it to all waiting long-poll clients
app.post("/send", (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: "message is required" });
    }

    const data = { message, timestamp: Date.now() };

    const clients = waitingClients;
    waitingClients = [];
    clients.forEach((clientRes) => clientRes.json(data));

    console.log(`Sent to ${clients.length} client(s): ${message}`);
    res.json({ status: "sent", recipients: clients.length });
});

app.listen(PORT, () => {
    console.log(`Long Polling Server running on http://localhost:${PORT}`);
});
