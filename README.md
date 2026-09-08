# WebSocket Multi-Device Media Sync Extension

![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?logo=nodedotjs)
![WebSocket](https://img.shields.io/badge/WebSocket-WS-blue?logo=websocket)
![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-red?logo=googlechrome)
![License](https://img.shields.io/badge/license-MIT-blue)

A high-performance **WebSocket synchronization server and Chrome Web Extension** designed to synchronize media playback seamlessly across multiple devices in real time.

---

## 🌟 Key Features

- **Room-Based Synchronized Playback**: Join custom room codes to synchronize video/audio state across multiple devices.
- **Real-Time Event Broadcasting**: Instantaneous propagation of `play`, `pause`, `seek`, and `timestamp` synchronization events.
- **Zero Latency Room Management**: Automated tracking and memory management for active room sessions and client disconnections.
- **Cross-Browser & Multi-Device**: Synchronize playback across laptops, desktop PCs, and secondary screens.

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

1. **Client Join**: A browser extension connects to the WebSocket server and sends a `{ type: 'join', roomCode: 'ROOM_XYZ' }` payload.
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
git clone https://github.com/Huzaifa1102/Websocket-Server-Extension.git
cd Websocket-Server-Extension

# Install dependencies
npm install

# Start the server
node server.js
```

The WebSocket server will start listening on `ws://localhost:3000`.

---

## 📡 Message Protocol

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
