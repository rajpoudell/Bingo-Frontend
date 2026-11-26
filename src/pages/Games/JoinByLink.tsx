import { App, Spin } from "antd";
import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getApiErrorMessage,
  joinGameByCode,
  PENDING_JOIN_KEY,
} from "../../api/games.api";
import { useAuth } from "../../context/AuthContext";

/**
 * /join/:gameCode — target of shared invite links. Logged-out visitors are
 * sent to login; Home resumes the join afterwards via PENDING_JOIN_KEY.
 */
const JoinByLink = () => {
  const { gameCode = "" } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const started = useRef(false);

  useEffect(() => {
    if (loading || started.current) return;
    started.current = true;

    const code = gameCode.trim().toUpperCase();
    if (!user) {
      sessionStorage.setItem(PENDING_JOIN_KEY, code);
      message.info("Log in to join the game");
      navigate("/login", { replace: true });
      return;
    }

    sessionStorage.removeItem(PENDING_JOIN_KEY);
    joinGameByCode(code)
      .then((gameId) => {
        message.success("Joined game!");
        navigate(`/games/${gameId}`, { replace: true });
      })
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Failed to join game"));
        navigate("/", { replace: true });
      });
  }, [loading, user, gameCode, navigate, message]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <Spin size="large" />
    </div>
  );
};

export default JoinByLink;
