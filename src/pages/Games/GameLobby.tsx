import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  CheckOutlined,
  CopyOutlined,
  FlagOutlined,
  HomeOutlined,
  LinkOutlined,
  PlusOutlined,
  ReloadOutlined,
  TrophyFilled,
  TrophyOutlined,
} from "@ant-design/icons";
import { App, Button, Spin } from "antd";
import { type ReactNode, useEffect, useRef, useState } from "react";
import Confetti from "react-confetti";
import { useNavigate, useParams } from "react-router-dom";
import {
  cancelRematch,
  getApiErrorMessage,
  requestRematch,
  type RematchReadyEvent,
  type RematchUpdatedEvent,
} from "../../api/games.api";
import InvitePlayerPanel from "../../components/InvitePlayerPanel";
import BingoBoard, { BingoLetters } from "../../components/game/BingoBoard";
import CalledNumbers from "../../components/game/CalledNumbers";
import PlayerSeat from "../../components/game/PlayerSeat";
import axiosInstance from "../../lib/axiosInstance";
import { GAME } from "../../lib/theme";
import { useAuth } from "../../context/AuthContext";
import socket from "../../utils/socketInstance";
import { sounds } from "../../utils/sound";

const useWindowSize = () => {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return size;
};

interface BingoGame {
  _id: string;
  gameCode: string;
  hostId: string;
  status: "waiting" | "started" | "finished" | "cancelled";
  maxPlayers: number;
  calledNumbers: number[];
  currentTurn?: string;

  currentNumber?: number;
  winnerId?: string;
  startedAt?: string;
  finishedAt?: string;
  rematchRequestedBy?: string[];
  rematchGameId?: string;
}

interface User {
  _id: string;
  name: string;
  email?: string;
  profileImage?: string;
}

interface BingoCard {
  _id: string;
  gameId: string;
  playerId: string;
  numbers: number[][];
  marked: boolean[][];
}

interface Me {
  _id: string;
  userId: User;
  isReady: boolean;
  isWinner: boolean;
  joinedAt: string;
  card: BingoCard;
}

interface Opponent {
  _id: string;
  userId: User;
  isReady: boolean;
  isWinner: boolean;
  joinedAt: string;
}

interface GameResponse {
  success: boolean;
  data: {
    game: BingoGame;
    me: Me;
    opponent: Opponent | null;
  };
}

const TOTAL_LINES = 5;
const TOTAL_NUMBERS = 25;
const CONFETTI_COLORS = [GAME.accent, "#3b82f6", "#ef4444", "#22c55e", "#ffffff"];

const countCompletedLines = (marked: boolean[][]): number => {
  if (!marked) return 0;
  let count = 0;

  for (let row = 0; row < 5; row++) {
    if (marked[row]?.every(Boolean)) count++;
  }

  for (let col = 0; col < 5; col++) {
    let completed = true;
    for (let row = 0; row < 5; row++) {
      if (!marked[row]?.[col]) {
        completed = false;
        break;
      }
    }
    if (completed) count++;
  }

  let mainDiagonal = true;
  for (let i = 0; i < 5; i++) {
    if (!marked[i]?.[i]) {
      mainDiagonal = false;
      break;
    }
  }
  if (mainDiagonal) count++;

  let antiDiagonal = true;
  for (let i = 0; i < 5; i++) {
    if (!marked[i]?.[4 - i]) {
      antiDiagonal = false;
      break;
    }
  }
  if (antiDiagonal) count++;

  return count;
};

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <div className="eyebrow">{children}</div>
);

const STATUS_LABEL: Record<BingoGame["status"], [string, string]> = {
  waiting: ["In lobby", "bg-accent"],
  started: ["Live", "bg-go"],
  finished: ["Finished", "bg-subtle"],
  cancelled: ["Cancelled", "bg-stop"],
};

const GameLobby = () => {
  const navigate = useNavigate();
  const { gameId } = useParams();
  const { width, height } = useWindowSize();
  const { message } = App.useApp();

  const [game, setGame] = useState<BingoGame | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [opponent, setOpponent] = useState<Opponent | null>(null);
  const [selectingNumber, setSelectingNumber] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [readyLoading, setReadyLoading] = useState(false);
  const [rematchLoading, setRematchLoading] = useState(false);
  /** Game id whose final board is being previewed instead of the result screen. */
  const [boardViewFor, setBoardViewFor] = useState<string | null>(null);
  const { user } = useAuth();
  const myId = String(user?._id ?? "");

  // Sounds are driven by state transitions, so they fire the same way whether the
  // change came from my own click or from the opponent via the socket.
  const prevSnapshot = useRef<{
    id: string;
    status: BingoGame["status"];
    called: number;
    lines: number;
    turn?: string;
  } | null>(null);

  useEffect(() => {
    if (!game || !me) return;

    const snap = {
      id: game._id,
      status: game.status,
      called: game.calledNumbers?.length ?? 0,
      lines: countCompletedLines(me.card?.marked),
      turn: game.currentTurn ? String(game.currentTurn) : undefined,
    };
    const prev = prevSnapshot.current;
    prevSnapshot.current = snap;
    const mine = String(me.userId._id);

    if (!prev || prev.id !== snap.id) {
      // Navigated from a finished game into its rematch, which starts immediately.
      if (prev && snap.status === "started" && snap.called === 0) sounds.start();
      return;
    }
    if (prev.status === "waiting" && snap.status === "started") {
      sounds.start();
      return;
    }
    if (prev.status !== "finished" && snap.status === "finished") {
      if (me.isWinner) sounds.win();
      else sounds.lose();
      return;
    }
    if (snap.status !== "started") return;

    if (snap.called > prev.called) sounds.stamp();
    if (snap.lines > prev.lines) setTimeout(sounds.line, 140);
    if (snap.turn === mine && prev.turn !== mine) setTimeout(sounds.turn, 260);
  }, [game, me]);

  const refreshGame = async () => {
    if (!gameId) return;

    try {
      const response = await axiosInstance.get<GameResponse>(`/games/${gameId}`);
      const data = response.data.data;

      setGame(data.game);
      setMe(data.me);
      setOpponent(data.opponent);
    } catch (error) {
      console.error("Failed to refresh game:", error);
    }
  };

  useEffect(() => {
    if (!gameId) return;

    let cancelled = false;

    const loadGame = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get<GameResponse>(`/games/${gameId}`);
        if (cancelled) return;

        const data = response.data.data;
        setGame(data.game);
        setMe(data.me);
        setOpponent(data.opponent);
      } catch (error) {
        if (!cancelled) {
          message.error(getApiErrorMessage(error, "Failed to load game"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadGame();

    return () => {
      cancelled = true;
    };
  }, [gameId, message]);

  useEffect(() => {
    if (!gameId) return;

    // Join Bingo room — and re-join after any reconnect, otherwise the server
    // loses this socket's room membership and marks us as left after 15s.
    const joinRoom = () => socket.emit("bingo:join-room", gameId);
    joinRoom();

    const handleRematchUpdated = (event: RematchUpdatedEvent) => {
      if (String(event.gameId) !== String(gameId)) return;
      const ids = event.requestedBy.map(String);
      if (!ids.includes(myId) && ids.some((id) => id !== myId)) sounds.invite();
      refreshGame();
    };

    const handlePlayerJoined = (event?: { userId?: string }) => {
      if (event?.userId && String(event.userId) !== myId) sounds.join();
      refreshGame();
    };

    const handleReadyUpdated = (event?: {
      userId?: string;
      isReady?: boolean;
      gameStatus?: string;
    }) => {
      // Game start has its own sound (from the transition effect).
      if (event?.isReady && event.gameStatus === "waiting" && String(event.userId) !== myId) {
        sounds.ready();
      }
      refreshGame();
    };

    const handleRematchReady = (event: RematchReadyEvent) => {
      if (String(event.gameId) !== String(gameId)) return;
      message.success("Rematch starting");
      navigate(`/games/${event.rematchGameId}`);
    };

    const handleRefresh = () => {
      refreshGame();
    };

    const handlePlayerLeft = async () => {
      sounds.decline();
      message.warning("Your opponent has left the game.");
      await refreshGame();
    };

    socket.on("bingo:player-joined", handlePlayerJoined);
    socket.on("bingo:ready-updated", handleReadyUpdated);
    socket.on("bingo:number-selected", handleRefresh);
    socket.on("bingo:game-finished", handleRefresh);
    socket.on("bingo:player-left", handlePlayerLeft);
    socket.on("bingo:rematch-updated", handleRematchUpdated);
    socket.on("bingo:rematch-ready", handleRematchReady);
    socket.on("connect", joinRoom);

    return () => {
      socket.off("bingo:player-joined", handlePlayerJoined);
      socket.off("bingo:ready-updated", handleReadyUpdated);
      socket.off("bingo:number-selected", handleRefresh);
      socket.off("bingo:game-finished", handleRefresh);
      socket.off("bingo:player-left", handlePlayerLeft);
      socket.off("bingo:rematch-updated", handleRematchUpdated);
      socket.off("bingo:rematch-ready", handleRematchReady);
      socket.off("connect", joinRoom);
    };
    // refreshGame only depends on gameId; navigate/message are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, myId]);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4">
        <Spin size="large" />
        <div className="text-sm text-muted">Loading match…</div>
      </div>
    );
  }

  if (!game || !me) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        <div className="panel max-w-sm p-8 text-center">
          <div className="text-xl font-bold text-fg">Game not found</div>
          <p className="mt-2 text-sm text-muted">
            This match may have expired, or you're not one of its players.
          </p>
          <Button type="primary" className="mt-6" onClick={() => navigate("/")}>
            Back to home
          </Button>
        </div>
      </div>
    );
  }

  const myCard = me.card;
  const completedLinesCount = myCard ? countCompletedLines(myCard.marked) : 0;

  const isWaiting = game.status === "waiting";
  const isStarted = game.status === "started";
  const isGameFinished = game.status === "finished";
  const isMyTurn = isStarted && String(game.currentTurn) === String(me.userId._id);
  const isOpponentTurn =
    isStarted && !!opponent && String(game.currentTurn) === String(opponent.userId._id);
  const calledCount = game.calledNumbers?.length ?? 0;

  const myUserId = String(me.userId._id);
  const rematchRequestedBy = (game.rematchRequestedBy ?? []).map(String);
  const iWantRematch = rematchRequestedBy.includes(myUserId);
  const opponentWantsRematch =
    !!opponent && rematchRequestedBy.includes(String(opponent.userId._id));
  const opponentName = opponent?.userId.name || "Your opponent";

  const copyGameCode = async () => {
    try {
      await navigator.clipboard.writeText(game.gameCode);
      setCopied(true);
      message.success("Game code copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      message.error("Failed to copy game code");
    }
  };

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/join/${game.gameCode}`);
      message.success("Invite link copied");
    } catch {
      message.error("Failed to copy invite link");
    }
  };

  const handleRematch = async () => {
    if (!gameId) return;
    try {
      setRematchLoading(true);
      const state = await requestRematch(gameId);
      if (state.status === "ready" && state.rematchGameId) {
        message.success("Rematch starting");
        navigate(`/games/${state.rematchGameId}`);
      } else {
        setGame((prev) => (prev ? { ...prev, rematchRequestedBy: state.requestedBy } : prev));
      }
    } catch (error) {
      message.error(getApiErrorMessage(error, "Failed to request rematch"));
    } finally {
      setRematchLoading(false);
    }
  };

  const handleCancelRematch = async () => {
    if (!gameId) return;
    try {
      setRematchLoading(true);
      const state = await cancelRematch(gameId);
      setGame((prev) => (prev ? { ...prev, rematchRequestedBy: state.requestedBy } : prev));
    } catch (error) {
      message.error(getApiErrorMessage(error, "Failed to cancel rematch"));
    } finally {
      setRematchLoading(false);
    }
  };

  const handleToggleReady = async () => {
    if (!gameId || !me) return;

    try {
      setReadyLoading(true);
      const response = await axiosInstance.patch(`/games/${gameId}/ready`);
      const data = response.data.data;

      setMe((prev) => (prev ? { ...prev, isReady: data.player.isReady } : prev));
      setGame(data.game);

      if (data.game.status === "started") {
        message.success("Match started");
      }
    } catch (error) {
      message.error(getApiErrorMessage(error, "Failed to update ready status"));
    } finally {
      setReadyLoading(false);
    }
  };

  const handleSelectNumber = async (number: number) => {
    if (!gameId || !isStarted) return;

    if (!isMyTurn) {
      message.warning("It is not your turn");
      return;
    }
    if (game.calledNumbers.includes(number)) {
      message.warning("This number has already been selected");
      return;
    }

    try {
      setSelectingNumber(number);

      const response = await axiosInstance.post(`/games/${gameId}/select-number`, { number });
      const data = response.data.data;
      setGame(data.game);

      // Refresh your card because the backend marked it.
      const gameResponse = await axiosInstance.get<GameResponse>(`/games/${gameId}`);
      const refreshed = gameResponse.data.data;
      setGame(refreshed.game);
      setMe(refreshed.me);
      setOpponent(refreshed.opponent);
    } catch (error) {
      message.error(getApiErrorMessage(error, "Failed to select number"));
    } finally {
      setSelectingNumber(null);
    }
  };

  /* ------------------------------------------------------------------ */
  /* Lobby (waiting for players / ready-up)                              */
  /* ------------------------------------------------------------------ */
  const lobby = (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-5">
        <section className="panel animate-rise px-5 py-8 md:px-10">
          <div className="text-center">
            <Eyebrow>Lobby</Eyebrow>
            <h1 className="mt-2 text-2xl font-bold text-fg md:text-3xl">
              {opponent ? "Opponent joined" : "Waiting for an opponent"}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {opponent
                ? "The match starts as soon as both players are ready."
                : "Invite a player or share your game code."}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2 md:gap-8">
            <PlayerSeat
              name={me.userId.name}
              caption="You"
              isMe
              isHost={String(me.userId._id) === String(game.hostId)}
              isReady={me.isReady}
              showReady
            />
            <span className="font-display text-lg text-ink-700 md:text-2xl">VS</span>
            <PlayerSeat
              name={opponent?.userId.name}
              caption="Opponent"
              isHost={!!opponent && String(opponent.userId._id) === String(game.hostId)}
              isReady={opponent?.isReady}
              showReady={!!opponent}
            />
          </div>

          <div className="mt-10 flex flex-col items-center gap-3">
            {opponent ? (
              me.isReady ? (
                <>
                  <Button size="large" loading={readyLoading} onClick={handleToggleReady} className="min-w-48">
                    Cancel ready
                  </Button>
                  <span className="text-sm text-muted">
                    {opponent.isReady ? "Starting…" : `Waiting for ${opponentName}…`}
                  </span>
                </>
              ) : (
                <>
                  <Button
                    type="primary"
                    size="large"
                    icon={<CheckOutlined />}
                    loading={readyLoading}
                    onClick={handleToggleReady}
                    className="h-12! min-w-56 text-base!"
                  >
                    Ready
                  </Button>
                  {opponent.isReady && (
                    <span className="text-sm text-go">{opponentName} is ready</span>
                  )}
                </>
              )
            ) : (
              <div className="flex flex-wrap justify-center gap-3">
                <Button type="primary" icon={copied ? <CheckOutlined /> : <CopyOutlined />} onClick={copyGameCode}>
                  {copied ? "Copied" : "Copy game code"}
                </Button>
                <Button icon={<LinkOutlined />} onClick={copyInviteLink}>
                  Copy invite link
                </Button>
              </div>
            )}
          </div>
        </section>

        <section className="panel p-5 md:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <Eyebrow>Your card</Eyebrow>
              <div className="mt-1 font-semibold text-fg">
                {me.isReady ? "Locked in" : "Sealed until you're ready"}
              </div>
            </div>
            {me.isReady && (
              <span className="flex items-center gap-1.5 text-sm font-medium text-go">
                <CheckOutlined /> Ready
              </span>
            )}
          </div>
          <div className="mx-auto max-w-md">
            <BingoBoard hidden={!me.isReady} numbers={myCard?.numbers} marked={myCard?.marked} />
          </div>
        </section>
      </div>

      <aside className="space-y-5">
        <section className="panel p-5">
          <Eyebrow>Game code</Eyebrow>
          <button
            type="button"
            onClick={copyGameCode}
            aria-label="Copy game code"
            className="mt-3 grid w-full cursor-pointer grid-cols-6 gap-1.5"
          >
            {game.gameCode.split("").map((ch, i) => (
              <span
                key={i}
                className="flex aspect-[4/5] items-center justify-center rounded-lg border border-line bg-ink-800 font-mono text-xl font-bold text-fg transition-colors hover:border-ink-700"
              >
                {ch}
              </span>
            ))}
          </button>
          <div className="mt-3 flex items-center justify-between text-xs text-subtle">
            <span>
              Players {opponent ? 2 : 1} / {game.maxPlayers}
            </span>
            <button type="button" onClick={copyGameCode} className="cursor-pointer font-medium text-muted hover:text-fg">
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </section>

        {isWaiting && !opponent && <InvitePlayerPanel gameId={game._id} />}

        <section className="panel p-5">
          <Eyebrow>Rules</Eyebrow>
          <ol className="mt-3 space-y-3 text-sm text-muted">
            {[
              "Both players get the same 25 numbers, shuffled differently.",
              "Take turns calling a number. It's stamped on both cards.",
              "Complete 5 lines — rows, columns or diagonals — to spell BINGO.",
            ].map((rule, i) => (
              <li key={rule} className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line text-[11px] font-semibold text-fg">
                  {i + 1}
                </span>
                {rule}
              </li>
            ))}
          </ol>
        </section>
      </aside>
    </div>
  );

  /* ------------------------------------------------------------------ */
  /* In-game / result                                                     */
  /* ------------------------------------------------------------------ */
  const showBoard = boardViewFor === game._id;
  const resultTitle = me.isWinner ? "VICTORY" : "DEFEAT";
  const resultLine = me.isWinner
    ? "You completed BINGO first."
    : `${opponentName} completed BINGO first.`;

  /** Rematch progress line, shared by the result screen and the board view. */
  const rematchStatus = !game.rematchGameId && (
    <div className="min-h-6 text-sm">
      {!opponent ? (
        <span className="text-muted">Your opponent left. Start a new game and invite them back.</span>
      ) : iWantRematch ? (
        <span className="inline-flex items-center gap-2 text-muted">
          <Spin size="small" /> Waiting for {opponentName} to accept…
        </span>
      ) : opponentWantsRematch ? (
        <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-3 py-1 font-medium text-accent">
          <ReloadOutlined /> {opponentName} wants a rematch
        </span>
      ) : null}
    </div>
  );

  /** Rematch + view toggle + home, shared by the result screen and the board view. */
  const finishedActions = (size: "middle" | "large") => (
    <div className="flex flex-wrap justify-center gap-3">
      {game.rematchGameId ? (
        <Button
          type="primary"
          size={size}
          icon={<ReloadOutlined />}
          onClick={() => navigate(`/games/${game.rematchGameId}`)}
        >
          Go to rematch
        </Button>
      ) : !opponent ? (
        <Button type="primary" size={size} icon={<PlusOutlined />} onClick={() => navigate("/")}>
          New game
        </Button>
      ) : iWantRematch ? (
        <Button size={size} loading={rematchLoading} onClick={handleCancelRematch}>
          Cancel request
        </Button>
      ) : (
        <Button
          type="primary"
          size={size}
          icon={<ReloadOutlined />}
          loading={rematchLoading}
          onClick={handleRematch}
        >
          {opponentWantsRematch ? "Accept rematch" : "Rematch"}
        </Button>
      )}

      <Button
        size={size}
        icon={showBoard ? <TrophyOutlined /> : <AppstoreOutlined />}
        onClick={() => setBoardViewFor(showBoard ? null : game._id)}
      >
        {showBoard ? "Show result" : "View board"}
      </Button>

      <Button size={size} icon={<HomeOutlined />} onClick={() => navigate("/")}>
        Home
      </Button>
    </div>
  );

  /** Full-screen result that replaces the board when the match ends. */
  const resultScreen = (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-ink-950">
      <div className="animate-rise flex min-h-full flex-col items-center justify-center px-4 py-12 text-center">
        <span
          className={`flex h-20 w-20 items-center justify-center rounded-full text-4xl ${
            me.isWinner ? "bg-accent text-accent-ink" : "border border-line bg-ink-900 text-muted"
          }`}
        >
          {me.isWinner ? <TrophyFilled /> : <FlagOutlined />}
        </span>

        <div className="eyebrow mt-8">Match over · #{game.gameCode}</div>
        <h1
          className={`font-display mt-3 text-6xl leading-none md:text-8xl ${
            me.isWinner ? "text-accent" : "text-fg"
          }`}
        >
          {resultTitle}
        </h1>
        <p className="mt-4 text-lg text-muted">{resultLine}</p>

        {/* Scoreline */}
        <div className="panel mt-10 grid w-full max-w-lg grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 py-6">
          <PlayerSeat compact name={me.userId.name} caption="You" isMe isWinner={me.isWinner} />
          <div className="flex divide-x divide-line rounded-xl border border-line">
            <div className="px-4 py-2">
              <div className="text-xl font-bold text-fg tabular-nums">{completedLinesCount}</div>
              <div className="text-[11px] text-subtle">Your lines</div>
            </div>
            <div className="px-4 py-2">
              <div className="text-xl font-bold text-fg tabular-nums">{calledCount}</div>
              <div className="text-[11px] text-subtle">Calls</div>
            </div>
          </div>
          <PlayerSeat
            compact
            name={opponent?.userId.name ?? "Opponent"}
            caption="Opponent"
            isWinner={!me.isWinner}
          />
        </div>

        <div className="mt-8">{rematchStatus}</div>
        <div className="mt-4">{finishedActions("large")}</div>
      </div>
    </div>
  );

  /** Compact result bar shown above the final board. */
  const finishedBar = (
    <section className="panel flex flex-col items-center justify-between gap-4 px-5 py-4 text-center md:flex-row md:text-left">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            me.isWinner ? "bg-accent text-accent-ink" : "bg-ink-800 text-muted"
          }`}
        >
          {me.isWinner ? <TrophyFilled /> : <FlagOutlined />}
        </span>
        <div>
          <div className={`font-display text-lg ${me.isWinner ? "text-accent" : "text-fg"}`}>
            {resultTitle}
          </div>
          <div className="text-sm text-muted">{resultLine}</div>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 md:items-end">
        {finishedActions("middle")}
        {rematchStatus}
      </div>
    </section>
  );

  const turnLabel = isGameFinished ? (
    <span className="text-sm font-medium text-muted">Match over</span>
  ) : isMyTurn ? (
    <span className="rounded-full bg-go px-3.5 py-1 text-sm font-bold text-ink-950">Your turn</span>
  ) : (
    <span className="rounded-full border border-line px-3.5 py-1 text-sm font-medium text-muted">
      Opponent's turn
    </span>
  );

  const match = (
    <div className="space-y-5">
      {isGameFinished && finishedBar}

      <section className="panel px-4 py-5 md:px-8">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <PlayerSeat
            compact
            name={me.userId.name}
            caption="You"
            isMe
            isTurn={isMyTurn}
            isWinner={isGameFinished && me.isWinner}
          />
          <div className="flex flex-col items-center gap-2">
            {turnLabel}
            <div className="text-xs text-subtle">
              {isGameFinished ? `${calledCount} calls` : `Round ${calledCount + 1}`}
            </div>
          </div>
          <PlayerSeat
            compact
            name={opponent?.userId.name ?? "Opponent"}
            caption="Opponent"
            isTurn={isOpponentTurn}
            isWinner={isGameFinished && !!opponent?.isWinner}
          />
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section
          className={`panel p-4 transition-colors md:p-8 ${isMyTurn ? "border-go/50!" : ""}`}
        >
          <div className="mx-auto max-w-md space-y-3 sm:space-y-4">
            <BingoLetters lines={completedLinesCount} />
            <BingoBoard
              numbers={myCard?.numbers}
              marked={myCard?.marked}
              latest={game.currentNumber}
              playable={isMyTurn}
              locked={!isMyTurn}
              selectingNumber={selectingNumber}
              onSelect={handleSelectNumber}
            />
            <p className="pt-1 text-center text-sm text-muted">
              {isGameFinished
                ? "Final card"
                : isMyTurn
                  ? "Pick any open number to call it."
                  : `${opponentName} is picking a number…`}
            </p>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="panel p-5">
            <CalledNumbers called={game.calledNumbers ?? []} />
          </section>

          <section className="panel space-y-5 p-5">
            {[
              { label: "Lines", value: completedLinesCount, total: TOTAL_LINES, bar: "bg-accent" },
              { label: "Numbers called", value: calledCount, total: TOTAL_NUMBERS, bar: "bg-muted" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="flex items-baseline justify-between">
                  <Eyebrow>{stat.label}</Eyebrow>
                  <span className="font-semibold text-fg tabular-nums">
                    {stat.value}
                    <span className="text-subtle"> / {stat.total}</span>
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-800">
                  <div
                    className={`h-full rounded-full ${stat.bar} transition-all duration-500`}
                    style={{ width: `${Math.min(100, (stat.value / stat.total) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </div>
  );

  const [statusText, statusDot] = STATUS_LABEL[game.status];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
      {isGameFinished && me.isWinner && (
        <Confetti
          width={width}
          height={height}
          numberOfPieces={180}
          recycle={false}
          colors={CONFETTI_COLORS}
          // Sit above the full-screen result overlay.
          style={{ position: "fixed", zIndex: 50, pointerEvents: "none" }}
        />
      )}

      {isGameFinished && !showBoard && resultScreen}

      <div className="mb-5 flex items-center justify-between gap-3">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate("/")}>
          <span className="hidden sm:inline">Home</span>
        </Button>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden font-mono text-subtle sm:inline">#{game.gameCode}</span>
          <span className="flex items-center gap-2 font-medium text-muted">
            <span className={`h-2 w-2 rounded-full ${statusDot} ${isStarted ? "animate-pulse" : ""}`} />
            {statusText}
          </span>
        </div>
      </div>

      {isWaiting ? lobby : match}
    </div>
  );
};

export default GameLobby;
