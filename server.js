// Simple WebSocket server for testing
// Run with: node server.js
// Requires: npm install ws

const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 3000 });

const rooms = new Map(); // roomCode -> Set of clients

console.log('WebSocket server running on ws://localhost:3000');

wss.on('connection', (ws) => {
  console.log('Client connected');
  let currentRoom = null;

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      console.log('Received:', data);

      if (data.type === 'join') {
        // Remove from old room if exists
        if (currentRoom && rooms.has(currentRoom)) {
          rooms.get(currentRoom).delete(ws);
        }

        // Join new room
        currentRoom = data.roomCode;
        
        if (!rooms.has(currentRoom)) {
          rooms.set(currentRoom, new Set());
        }
        
        rooms.get(currentRoom).add(ws);
        console.log(`Client joined room: ${currentRoom} (${rooms.get(currentRoom).size} clients)`);
        
        ws.send(JSON.stringify({
          type: 'joined',
          roomCode: currentRoom
        }));
      }

      if (data.type === 'sync' && currentRoom) {
        // Broadcast to all clients in room except sender
        const roomClients = rooms.get(currentRoom);
        
        if (roomClients) {
          let broadcastCount = 0;
          
          roomClients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify({
                type: 'sync',
                event: data.event,
                data: data.data
              }));
              broadcastCount++;
            }
          });
          
          console.log(`Broadcasting ${data.event} to ${broadcastCount} client(s) in room ${currentRoom}`);
        }
      }
    } catch (err) {
      console.error('Error processing message:', err);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    
    // Remove from room
    if (currentRoom && rooms.has(currentRoom)) {
      rooms.get(currentRoom).delete(ws);
      
      if (rooms.get(currentRoom).size === 0) {
        rooms.delete(currentRoom);
        console.log(`Room ${currentRoom} is now empty and deleted`);
      } else {
        console.log(`Room ${currentRoom} now has ${rooms.get(currentRoom).size} client(s)`);
      }
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});
