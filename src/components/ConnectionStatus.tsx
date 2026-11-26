import { Tooltip } from "antd";
import { useEffect, useState } from "react";
import socket from "../utils/socketInstance";

/** Online/reconnecting indicator for the realtime game connection. */
const ConnectionStatus = () => {
  const [online, setOnline] = useState(socket.connected);

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    socket.on("connect", up);
    socket.on("disconnect", down);
    socket.on("connect_error", down);
    return () => {
      socket.off("connect", up);
      socket.off("disconnect", down);
      socket.off("connect_error", down);
    };
  }, []);

  return (
    <Tooltip title={online ? "Connected to game server" : "Trying to reconnect…"}>
      <div className="hidden items-center gap-2 px-2 text-xs font-medium text-muted sm:flex">
        <span className={`h-2 w-2 rounded-full ${online ? "bg-go" : "animate-pulse bg-accent"}`} />
        {online ? "Online" : "Reconnecting"}
      </div>
    </Tooltip>
  );
};

export default ConnectionStatus;
