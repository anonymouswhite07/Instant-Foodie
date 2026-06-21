import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './useAuth.js';
import { SOCKET_EVENTS } from '@instant_foodiev1/shared';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const useSocket = (rooms: string[] = []) => {
  const { token } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('🔌 Restaurant socket connected');
      
      rooms.forEach((room) => {
        socket.emit(SOCKET_EVENTS.JOIN_ROOM, room);
        console.log(`🔌 Joining room: ${room}`);
      });
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('🔌 Restaurant socket disconnected');
    });

    return () => {
      rooms.forEach((room) => {
        socket.emit(SOCKET_EVENTS.LEAVE_ROOM, room);
      });
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, JSON.stringify(rooms)]);

  const emit = useCallback((event: string, data: any) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit(event, data);
    }
  }, [isConnected]);

  const on = useCallback((event: string, callback: (data: any) => void) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
    }
    return () => {
      if (socketRef.current) {
        socketRef.current.off(event, callback);
      }
    };
  }, []);

  return { isConnected, emit, on, socket: socketRef.current };
};
