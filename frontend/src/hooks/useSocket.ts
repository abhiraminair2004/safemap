import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
 
export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
 
  useEffect(() => {
    socketRef.current = io('http://localhost:3000');
    return () => {
      socketRef.current?.disconnect();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);
 
  function startSOSTracking(alertId: string, userId: string) {
    if (!socketRef.current) return;
 
    socketRef.current.emit('start-sos', { alertId, userId });
 
    // Broadcast GPS every 3 seconds
    intervalRef.current = setInterval(() => {
      navigator.geolocation.getCurrentPosition(({ coords }) => {
        socketRef.current?.emit('location-update', {
          alertId,
          lat: coords.latitude,
          lng: coords.longitude
        });
      }, console.error, { enableHighAccuracy: true, timeout: 5000 });
    }, 3000);
  }
 
  function stopSOSTracking(alertId: string) {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    socketRef.current?.emit('end-sos', { alertId });
  }
 
  return { socket: socketRef.current, startSOSTracking, stopSOSTracking };
}
