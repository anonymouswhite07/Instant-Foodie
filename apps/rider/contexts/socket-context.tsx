import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "./auth-context";
import { ROOMS } from "@instant_foodiev1/shared";

type SocketContextType = {
  socket: Socket | null;
  isConnected: boolean;
  joinOrderRoom: (orderId: string) => void;
  leaveOrderRoom: (orderId: string) => void;
  emitLocationUpdate: (orderId: string, lat: number, lng: number) => void;
};

const SocketContext = createContext<SocketContextType | undefined>(undefined);

const SOCKET_URL = (process.env.EXPO_PUBLIC_SERVER_URL || "http://localhost:3000").replace(/\/api$/, "");

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const { token } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    if (!token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    const socketInstance = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket"],
      autoConnect: true,
      timeout: 5000,
    });

    socketInstance.on("connect", () => {
      console.log("[Socket Rider] Connected to backend service");
      setIsConnected(true);
    });

    socketInstance.on("disconnect", () => {
      console.log("[Socket Rider] Disconnected from backend service");
      setIsConnected(false);
    });

    socketInstance.on("connect_error", (err) => {
      console.warn("[Socket Rider] Connect error, using fallback simulators", err.message);
      setIsConnected(false);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [token]);

  const joinOrderRoom = useCallback(
    (orderId: string) => {
      if (socket && isConnected) {
        socket.emit("join", { room: ROOMS?.order ? ROOMS.order(orderId) : `order:${orderId}` });
        console.log(`[Socket Rider] Joined room for order: ${orderId}`);
      }
    },
    [socket, isConnected]
  );

  const leaveOrderRoom = useCallback(
    (orderId: string) => {
      if (socket && isConnected) {
        socket.emit("leave", { room: ROOMS?.order ? ROOMS.order(orderId) : `order:${orderId}` });
        console.log(`[Socket Rider] Left room for order: ${orderId}`);
      }
    },
    [socket, isConnected]
  );

  const emitLocationUpdate = useCallback(
    (orderId: string, lat: number, lng: number) => {
      if (socket && isConnected) {
        socket.emit("rider:location", { orderId, lat, lng });
        console.log(`[Socket Rider] Emitted location coordinate: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      }
    },
    [socket, isConnected]
  );

  const value = useMemo(
    () => ({
      socket,
      isConnected,
      joinOrderRoom,
      leaveOrderRoom,
      emitLocationUpdate,
    }),
    [socket, isConnected, joinOrderRoom, leaveOrderRoom, emitLocationUpdate]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
}
