import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "./auth-context";
import { SOCKET_EVENTS, ROOMS } from "@instant_foodiev1/shared";

type SocketContextType = {
  socket: Socket | null;
  isConnected: boolean;
  joinOrderRoom: (orderId: string) => void;
  leaveOrderRoom: (orderId: string) => void;
  simulateStatusUpdates: (orderId: string, onUpdate: (data: any) => void) => () => void;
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
      timeout: 5000
    });

    socketInstance.on("connect", () => {
      console.log("[Socket] Connected to backend service");
      setIsConnected(true);
    });

    socketInstance.on("disconnect", () => {
      console.log("[Socket] Disconnected from backend service");
      setIsConnected(false);
    });

    socketInstance.on("connect_error", (err) => {
      console.warn("[Socket] Connect error, using fallback simulators", err.message);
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
        console.log(`[Socket] Joined room for order: ${orderId}`);
      }
    },
    [socket, isConnected]
  );

  const leaveOrderRoom = useCallback(
    (orderId: string) => {
      if (socket && isConnected) {
        socket.emit("leave", { room: ROOMS?.order ? ROOMS.order(orderId) : `order:${orderId}` });
        console.log(`[Socket] Left room for order: ${orderId}`);
      }
    },
    [socket, isConnected]
  );

  // Simulated real-time callbacks for fully functional demo offline tracking
  const simulateStatusUpdates = useCallback(
    (orderId: string, onUpdate: (data: any) => void) => {
      console.log(`[Socket Simulator] Starting mock triggers for order: ${orderId}`);
      
      const statuses = ["preparing", "ready", "picked", "delivered"];
      let stepIndex = 0;
      
      const intervalId = setInterval(() => {
        if (stepIndex < statuses.length) {
          const status = statuses[stepIndex];
          const data: any = {
            orderId,
            status,
            time: new Date().toISOString(),
            statusTimeline: [
              { status: "placed", time: new Date(Date.now() - 600000).toISOString() },
              { status, time: new Date().toISOString() }
            ]
          };

          if (status === "picked" || status === "delivered") {
            data.riderId = "rider_mock_99";
            data.riderName = "Alex Rivera";
          }

          console.log(`[Socket Simulator] Emitted mock status: ${status}`);
          onUpdate(data);
          stepIndex++;
        } else {
          clearInterval(intervalId);
        }
      }, 30000); // Trigger mock updates every 30s during view tracking

      return () => {
        console.log(`[Socket Simulator] Stopping mock triggers for order: ${orderId}`);
        clearInterval(intervalId);
      };
    },
    []
  );

  const value = useMemo(
    () => ({
      socket,
      isConnected,
      joinOrderRoom,
      leaveOrderRoom,
      simulateStatusUpdates
    }),
    [socket, isConnected, joinOrderRoom, leaveOrderRoom, simulateStatusUpdates]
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
