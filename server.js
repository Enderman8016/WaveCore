const WebSocket = require("ws");

const server = new WebSocket.Server({ port: process.env.PORT });

const rooms = {};

server.on("connection", ws => {
    ws.on("message", raw => {
        let msg;
        try { msg = JSON.parse(raw); } catch { return; }

        if (msg.type === "join") {
            ws.room = msg.room;
            ws.name = msg.name || "anon";

            if (!rooms[ws.room]) rooms[ws.room] = new Set();
            rooms[ws.room].add(ws);
            return;
        }

        if (msg.type === "message" && ws.room) {
            rooms[ws.room].forEach(client => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(JSON.stringify({
                        from: ws.name,
                        data: msg.data
                    }));
                }
            });
        }
    });

    ws.on("close", () => {
        if (ws.room && rooms[ws.room]) {
            rooms[ws.room].delete(ws);
        }
    });
});