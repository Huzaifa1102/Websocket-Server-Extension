# WebSocket media synchronization server

![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?logo=nodedotjs)
![WebSocket](https://img.shields.io/badge/WebSocket-WS-blue?logo=websocket)
![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-red?logo=googlechrome)
![License](https://img.shields.io/badge/license-MIT-blue)

A small Node.js **WebSocket relay prototype** for synchronizing media playback state between clients. This repository contains the server and protocol documentation; a browser extension client is not included here.

---

## 🌟 Key Features

- **Room-Based Synchronized Playback**: Join custom room codes to synchronize video/audio state across multiple devices.
- **Real-Time Event Broadcasting**: Instantaneous propagation of `play`, `pause`, `seek`, and `timestamp` synchronization events.
- **Zero Latency Room Management**: Automated tracking and memory management for active room sessions and client disconnections.
- **Client-Agnostic Protocol**: Any client that implements the documented WebSocket messages can join a room.

---

## 🏗️ Architecture & How It Works

```
 ┌──────────────────┐           WebSocket Sync           ┌──────────────────┐
 │ Device 1 (Chrome)│ ◄────────────────────────────────► │ Device 2 (Chrome)│
 └────────┬─────────┘                                    └────────┬─────────┘
          │                                                       │
          └─────────────────────┐          ┌──────────────────────┘
                                ▼          ▼
                      ┌──────────────────────────┐
                      │ WebSocket Server (ws://) │
                      │  Room Broadcast Engine   │
                      └──────────────────────────┘
```

1. **Client Join**: A client connects to the WebSocket server and sends a `{ type: 'join', roomCode: 'ROOM_XYZ' }` payload.
2. **Media Controls**: Actions (play, pause, seek) on any device send a `{ type: 'sync', event: 'play', data: { currentTime: 42.5 } }` message.
3. **Room Broadcast**: The server relays the playback state to all other connected clients in the exact room.

---

## ⚙️ Installation & Usage

### 1. Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher

### 2. Start the WebSocket Server

```bash
# Clone the repository
git clone https://github.com/Huzaifa1102/websocket-server-extension.git
cd websocket-server-extension

# Install dependencies
npm install

# Start the server (defaults to port 3000; set PORT to override)
npm start
```

The WebSocket server will start listening on `ws://localhost:3000`.

---

## 📡 Message Protocol

Room codes must contain 3–32 letters, digits, underscores, or hyphens. Sync events are limited to `play`, `pause`, `seek`, and `timestamp`; the server caps inbound messages at 16 KiB and responds with a structured error for invalid input.

### Join Room Payload
```json
{
  "type": "join",
  "roomCode": "SYNC123"
}
```

### Event Sync Payload
```json
{
  "type": "sync",
  "event": "play",
  "data": {
    "currentTime": 124.5
  }
}
```

---

## 👤 Author

Developed by **Huzaifa Mudassar** ([@Huzaifa1102](https://github.com/Huzaifa1102)).

## Deployment note

This is a prototype relay. It has no authentication, room authorization, persistence, TLS termination, or rate limiting; do not expose it to untrusted users without adding those controls and deploying behind `wss://`.
