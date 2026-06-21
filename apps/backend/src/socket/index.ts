import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { SOCKET_EVENTS } from "@instant_foodiev1/shared";

// ============================================================
// Socket.io Server Setup
// ============================================================

let io: Server;

export function initializeSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join room (for targeted events)
    socket.on(SOCKET_EVENTS.JOIN_ROOM, (room: string) => {
      socket.join(room);
      console.log(`📥 Socket ${socket.id} joined room: ${room}`);
    });

    // Leave room
    socket.on(SOCKET_EVENTS.LEAVE_ROOM, (room: string) => {
      socket.leave(room);
      console.log(`📤 Socket ${socket.id} left room: ${room}`);
    });

    // Rider location update
    socket.on(SOCKET_EVENTS.RIDER_LOCATION_UPDATE, (data: { orderId: string; lat: number; lng: number }) => {
      // Broadcast to everyone tracking this order
      io.to(`order:${data.orderId}`).emit(SOCKET_EVENTS.RIDER_LOCATION_UPDATE, {
        lat: data.lat,
        lng: data.lng,
      });
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error("Socket.io not initialized. Call initializeSocket first.");
  }
  return io;
}

/** Emit order status update to relevant rooms */
export function emitOrderUpdate(orderId: string, restaurantId: string, data: any) {
  if (!io) return;
  io.to(`order:${orderId}`).emit(SOCKET_EVENTS.ORDER_STATUS_UPDATE, data);
  io.to(`restaurant:${restaurantId}`).emit(SOCKET_EVENTS.RESTAURANT_ORDER_UPDATE, data);
  io.to("admin:dashboard").emit(SOCKET_EVENTS.ADMIN_STATS_UPDATE, { type: "order_update", data });
}

/** Notify restaurant of new order */
export function emitNewOrder(restaurantId: string, orderData: any) {
  if (!io) return;
  io.to(`restaurant:${restaurantId}`).emit(SOCKET_EVENTS.RESTAURANT_NEW_ORDER, orderData);
  io.to("admin:dashboard").emit(SOCKET_EVENTS.ADMIN_STATS_UPDATE, { type: "new_order", data: orderData });
}

/** Send delivery request to rider */
export function emitRiderRequest(riderId: string, orderData: any) {
  if (!io) return;
  io.to(`rider:${riderId}`).emit(SOCKET_EVENTS.RIDER_NEW_REQUEST, orderData);
}
