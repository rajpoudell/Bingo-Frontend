import { io, Socket } from "socket.io-client";
import { getAccessToken } from "./token.service";

const SOCKET_URL = "https://master-backend-6hbj.onrender.com";

class SocketManager {
  private static instance: Socket;

  static getInstance(): Socket {
    if (!SocketManager.instance) {
      SocketManager.instance = io(SOCKET_URL, {
        transports: ["websocket"],
        // Without a token the server rejects the handshake and the client
        // won't retry — so wait until login calls reconnectSocket().
        autoConnect: !!getAccessToken(),
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,

        // Read the token on every (re)connect instead of once at import time.
        auth: (cb) => cb({ token: getAccessToken() }),
      });

      SocketManager.instance.on("connect", () => {
        console.log("[SOCKET] Connected:", SocketManager.instance.id);
      });

      SocketManager.instance.on("connect_error", (error) => {
        console.error("[SOCKET] Connection error:", error.message);
      });

      SocketManager.instance.on("disconnect", (reason) => {
        console.log("[SOCKET] Disconnected:", reason);
      });
    }

    return SocketManager.instance;
  }
}

const socket = SocketManager.getInstance();

/** Re-handshake with the current token (call after login). */
export const reconnectSocket = () => {
  socket.disconnect();
  socket.connect();
};

export const disconnectSocket = () => {
  socket.disconnect();
};

export default socket;
