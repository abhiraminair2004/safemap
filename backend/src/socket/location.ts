import { Server, Socket } from 'socket.io';
 
export function initSocket(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log('Socket connected:', socket.id);
 
    // User triggers SOS — joins a room for this specific alert
    socket.on('start-sos', ({ alertId, userId }) => {
      const room = `alert:${alertId}`;
      socket.join(room);
      socket.to(room).emit('sos-started', { userId, alertId });
      console.log(`SOS started: alert ${alertId}`);
    });
 
    // User sends GPS update (every 3 seconds from frontend)
    socket.on('location-update', ({ alertId, lat, lng }) => {
      // Broadcast to all sockets in this alert's room
      io.to(`alert:${alertId}`).emit('location', {
        lat, lng,
        timestamp: Date.now()
      });
    });
 
    // Emergency contact joins to watch live location
    socket.on('watch-alert', ({ alertId }) => {
      socket.join(`alert:${alertId}`);
      console.log(`Watcher joined alert: ${alertId}`);
    });
 
    // SOS cancelled or resolved
    socket.on('end-sos', ({ alertId }) => {
      io.to(`alert:${alertId}`).emit('sos-ended', { alertId });
      socket.leave(`alert:${alertId}`);
    });
 
    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });
}
