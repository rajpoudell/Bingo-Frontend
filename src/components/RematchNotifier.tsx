import { ReloadOutlined } from "@ant-design/icons";
import { App, Button } from "antd";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  getApiErrorMessage,
  requestRematch,
  type RematchReadyEvent,
  type RematchUpdatedEvent,
} from "../api/games.api";
import { useAuth } from "../context/AuthContext";
import socket from "../utils/socketInstance";
import { sounds } from "../utils/sound";

/**
 * Surfaces rematch activity for a finished game when the player has navigated
 * away from it (the lobby page handles these events itself while open).
 */
const RematchNotifier = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { message, notification } = App.useApp();

  useEffect(() => {
    const myId = String(user?._id ?? "");
    const isViewing = (gameId: string) => pathname === `/games/${gameId}`;
    const key = (gameId: string) => `rematch-${gameId}`;

    const accept = async (gameId: string) => {
      notification.destroy(key(gameId));
      try {
        const state = await requestRematch(gameId);
        if (state.status === "ready" && state.rematchGameId) {
          navigate(`/games/${state.rematchGameId}`);
        } else {
          navigate(`/games/${gameId}`);
        }
      } catch (error) {
        message.error(getApiErrorMessage(error, "Failed to accept rematch"));
      }
    };

    const onUpdated = ({ gameId, requestedBy }: RematchUpdatedEvent) => {
      if (isViewing(gameId)) return;
      const ids = requestedBy.map(String);
      const opponentAsked = ids.some((id) => id !== myId);

      if (!opponentAsked || ids.includes(myId)) {
        notification.destroy(key(gameId));
        return;
      }
      sounds.invite();
      notification.open({
        key: key(gameId),
        title: "Rematch?",
        description: "Your last opponent wants to play again.",
        icon: <ReloadOutlined className="text-accent!" />,
        duration: 20,
        actions: (
          <Button size="small" type="primary" onClick={() => accept(gameId)}>
            Play again
          </Button>
        ),
      });
    };

    const onReady = ({ gameId, rematchGameId }: RematchReadyEvent) => {
      if (isViewing(gameId)) return;
      notification.open({
        key: key(gameId),
        title: "Rematch ready",
        description: "Your new game has started.",
        icon: <ReloadOutlined className="text-accent!" />,
        duration: 20,
        actions: (
          <Button
            size="small"
            type="primary"
            onClick={() => {
              notification.destroy(key(gameId));
              navigate(`/games/${rematchGameId}`);
            }}
          >
            Join
          </Button>
        ),
      });
    };

    socket.on("bingo:rematch-updated", onUpdated);
    socket.on("bingo:rematch-ready", onReady);
    return () => {
      socket.off("bingo:rematch-updated", onUpdated);
      socket.off("bingo:rematch-ready", onReady);
    };
  }, [user?._id, pathname, navigate, message, notification]);

  return null;
};

export default RematchNotifier;
