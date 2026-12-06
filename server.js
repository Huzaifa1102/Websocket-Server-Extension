const WebSocket = require('ws');

const ALLOWED_EVENTS = new Set(['play', 'pause', 'seek', 'timestamp']);
const ROOM_CODE_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
const MAX_MESSAGE_BYTES = 16 * 1024;

function validateMessage(message) {
  let data;
  try {
    data = JSON.parse(message.toString());
  } catch {
    return { error: 'Message must be valid JSON.' };
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { error: 'Message must be a JSON object.' };
  }
  if (data.type === 'join') {
    if (typeof data.roomCode !== 'string' || !ROOM_CODE_PATTERN.test(data.roomCode)) {
      return { error: 'roomCode must be 3–32 letters, numbers, underscores, or hyphens.' };
    }
    return { value: { type: 'join', roomCode: data.roomCode } };
  }
  if (data.type === 'sync') {
    if (!ALLOWED_EVENTS.has(data.event)) {
      return { error: 'event must be play, pause, seek, or timestamp.' };
    }
    if (data.data !== undefined && (!data.data || typeof data.data !== 'object' || Array.isArray(data.data))) {
      return { error: 'data must be a JSON object when supplied.' };
    }
    return { value: { type: 'sync', event: data.event, data: data.data ?? {} } };
  }
  return { error: 'type must be join or sync.' };
}

function createServer(options = {}) {
  const wss = new WebSocket.Server({ ...options, maxPayload: MAX_MESSAGE_BYTES });
  const rooms = new Map();

  wss.on('connection', (socket) => {
    let currentRoom = null;

    const leaveRoom = () => {
      if (!currentRoom) return;
      const clients = rooms.get(currentRoom);
      clients?.delete(socket);
      if (clients?.size === 0) rooms.delete(currentRoom);
      currentRoom = null;
    };

    socket.on('message', (rawMessage) => {
      const result = validateMessage(rawMessage);
      if (result.error) {
        socket.send(JSON.stringify({ type: 'error', message: result.error }));
        return;
      }
      const data = result.value;
      if (data.type === 'join') {
        leaveRoom();
        currentRoom = data.roomCode;
        if (!rooms.has(currentRoom)) rooms.set(currentRoom, new Set());
        rooms.get(currentRoom).add(socket);
        socket.send(JSON.stringify({ type: 'joined', roomCode: currentRoom }));
        return;
      }
      if (!currentRoom) {
        socket.send(JSON.stringify({ type: 'error', message: 'Join a room before sending sync events.' }));
        return;
      }
      const payload = JSON.stringify(data);
      for (const client of rooms.get(currentRoom) ?? []) {
        if (client !== socket && client.readyState === WebSocket.OPEN) client.send(payload);
      }
    });

    socket.on('close', leaveRoom);
    socket.on('error', (error) => console.error('WebSocket connection error:', error.message));
  });
  return wss;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const server = createServer({ port });
  server.on('listening', () => console.log(`WebSocket server listening on port ${port}`));
}

module.exports = { createServer, validateMessage };
