import { io, Socket } from "socket.io-client";
import { getAccessToken } from "./token.service";

const SOCKET_URL = "http://localhost:3002";

class SocketManager {
  private static instance: Socket;

  static getInstance(): Socket {
    if (!SocketManager.instance) {
      SocketManager.instance = io(SOCKET_URL, {
        transports: ["websocket"],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,

        auth: {
          token: getAccessToken(),
        },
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

export default socket;
