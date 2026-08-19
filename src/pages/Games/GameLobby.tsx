import {
  BackwardOutlined,
  CheckCircleOutlined,
  CopyOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Button, Card, message, Spin, Tag, Typography } from "antd";
import { useEffect, useState } from "react";
import Confetti from "react-confetti";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../../lib/axiosInstance";
import socket from "../../utils/socketInstance";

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

const { Title, Text } = Typography;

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

const countCompletedLines = (marked: boolean[][]): number => {
  if (!marked) return 0;
  let count = 0;

  // Horizontal lines
  for (let row = 0; row < 5; row++) {
    if (marked[row]?.every(Boolean)) {
      count++;
    }
  }

  // Vertical lines
  for (let col = 0; col < 5; col++) {
    let completed = true;
    for (let row = 0; row < 5; row++) {
      if (!marked[row]?.[col]) {
        completed = false;
        break;
      }
    }
    if (completed) {
      count++;
    }
  }

  // Main diagonal
  let mainDiagonal = true;
  for (let i = 0; i < 5; i++) {
    if (!marked[i]?.[i]) {
      mainDiagonal = false;
      break;
    }
  }
  if (mainDiagonal) {
    count++;
  }

  // Anti diagonal
  let antiDiagonal = true;
  for (let i = 0; i < 5; i++) {
    if (!marked[i]?.[4 - i]) {
      antiDiagonal = false;
      break;
    }
  }
  if (antiDiagonal) {
    count++;
  }

  return count;
};

const GameLobby = () => {
  const navigate = useNavigate();
  const { gameId } = useParams();
  const { width, height } = useWindowSize();

  const [game, setGame] = useState<BingoGame | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [opponent, setOpponent] = useState<Opponent | null>(null);
  const [selectingNumber, setSelectingNumber] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [readyLoading, setReadyLoading] = useState(false);
  const refreshGame = async () => {
    if (!gameId) return;

    try {
      const response = await axiosInstance.get<GameResponse>(
        `/games/${gameId}`,
      );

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

    const loadGame = async (showSpinner: boolean) => {
      try {
        if (showSpinner) setLoading(true);

        const response = await axiosInstance.get<GameResponse>(
          `/games/${gameId}`,
        );

        if (cancelled) return;

        const data = response.data.data;

        setGame(data.game);
        setMe(data.me);
        setOpponent(data.opponent);
      } catch (error: any) {
        if (!cancelled) {
          console.error("Failed to load game:", error);
          message.error(
            error?.response?.data?.message || "Failed to load game",
          );
        }
      } finally {
        if (showSpinner && !cancelled) setLoading(false);
      }
    };

    loadGame(true);

    return () => {
      cancelled = true;
    };
  }, [gameId]);

  useEffect(() => {
    if (!gameId) return;

    // Join Bingo room
    socket.emit("bingo:join-room", gameId);

    const handlePlayerJoined = () => {
      refreshGame();
    };

    const handleReadyUpdated = () => {
      refreshGame();
    };

    const handleNumberSelected = () => {
      refreshGame();
    };

    const handleGameFinished = () => {
      refreshGame();
    };
    const handlePlayerLeft = async () => {
      message.warning("Your opponent has left the game.");

      await refreshGame();
    };
    socket.on("bingo:player-joined", handlePlayerJoined);
    socket.on("bingo:ready-updated", handleReadyUpdated);
    socket.on("bingo:number-selected", handleNumberSelected);
    socket.on("bingo:game-finished", handleGameFinished);
    socket.on("bingo:player-left", handlePlayerLeft);

    return () => {
      socket.off("bingo:player-joined", handlePlayerJoined);
      socket.off("bingo:ready-updated", handleReadyUpdated);
      socket.off("bingo:number-selected", handleNumberSelected);
      socket.off("bingo:game-finished", handleGameFinished);
      socket.off("bingo:player-left", handlePlayerLeft);
    };
  }, [gameId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Spin size="large" />
      </div>
    );
  }

  if (!game || !me) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Card>
          <Text>Game not found.</Text>
        </Card>
      </div>
    );
  }

  const myCard = me.card;
  const completedLinesCount = myCard ? countCompletedLines(myCard.marked) : 0;

  const isWaiting = game.status === "waiting";
  const isStarted = game.status === "started";
  const isGameFinished = game.status === "finished";
  const isMyTurn =
    isStarted && String(game.currentTurn) === String(me.userId._id);
  const playerCount = opponent ? 2 : 1;

  const copyGameCode = async () => {
    try {
      await navigator.clipboard.writeText(game.gameCode);

      setCopied(true);
      message.success("Game code copied!");

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      message.error("Failed to copy game code");
    }
  };

  const handleToggleReady = async () => {
    if (!gameId || !me) return;

    try {
      setReadyLoading(true);

      const response = await axiosInstance.patch(`/games/${gameId}/ready`);

      const data = response.data.data;

      setMe((prev) =>
        prev
          ? {
              ...prev,
              isReady: data.player.isReady,
            }
          : prev,
      );

      setGame(data.game);

      if (data.game.status === "started") {
        message.success("Game started!");
      } else {
        message.success(
          data.player.isReady ? "You are ready!" : "You are not ready",
        );
      }
    } catch (error: any) {
      message.error(
        error?.response?.data?.message || "Failed to update ready status",
      );
    } finally {
      setReadyLoading(false);
    }
  };

  const handleSelectNumber = async (number: number) => {
    console.log(number);
    console.log(game);
    if (!gameId || !me || !game) return;

    if (!isStarted) {
      return;
    }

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

      const response = await axiosInstance.post(
        `/games/${gameId}/select-number`,
        {
          number,
        },
      );

      const data = response.data.data;

      // Update game state
      setGame(data.game);

      // Refresh your card because backend marked it
      if (data.game) {
        const gameResponse = await axiosInstance.get<GameResponse>(
          `/games/${gameId}`,
        );

        const refreshedData = gameResponse.data.data;

        setGame(refreshedData.game);
        setMe(refreshedData.me);
        setOpponent(refreshedData.opponent);
      }

      if (data.winner) {
        if (String(data.winner.userId) === String(me.userId._id)) {
          message.success("🎉 You won!");
        } else {
          message.info("Game finished. Your opponent won.");
        }
      }
    } catch (error: any) {
      message.error(
        error?.response?.data?.message || "Failed to select number",
      );
    } finally {
      setSelectingNumber(null);
    }
  };
  return (
    <div className="min-h-screen bg-slate-50">
      {isGameFinished && me.isWinner && (
        <Confetti
          width={width}
          height={height}
          numberOfPieces={200}
          recycle={false}
        />
      )}
      {/* Header */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-8">
          <div>
            <Button
              size="small"
              icon={<BackwardOutlined />}
              onClick={() => navigate("/")}
              className="rounded-xl bg-violet-500! px-6 text-white!"
            >
              Back to Home
            </Button>
            <div>
              <Title level={3} className="mb-0!">
                Bingo
              </Title>

              <Text type="secondary">
                {isWaiting
                  ? opponent
                    ? "Opponent joined — get ready!"
                    : "Waiting for your opponent"
                  : isStarted
                    ? "Game in progress"
                    : "Game finished"}
              </Text>
            </div>
          </div>

          <Tag
            color={isWaiting ? "gold" : isStarted ? "green" : "default"}
            className="m-0! rounded-full! px-4! py-1.5!"
          >
            {game.status.toUpperCase()}
          </Tag>
        </div>
      </header>
      {!opponent ? (
        <div className="mx-auto max-w-6xl px-4 pt-4 md:px-8">
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-center text-sm font-medium text-orange-700">
            ⚠️ Your opponent has left the game.
          </div>
        </div>
      ) : (
        <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
          <div
            className={
              isStarted || isGameFinished
                ? "mx-auto max-w-lg"
                : "grid grid-cols-1 gap-6 md:grid-cols-3"
            }
          >
            {/* LEFT COLUMN — all status & info */}
            {!(isStarted || isGameFinished) && (
              <div className="space-y-6 md:col-span-1">
                {/* Game Code */}
                <Card variant="borderless" className="rounded-2xl! shadow-sm">
                  <Text
                    type="secondary"
                    className="text-xs font-semibold tracking-wider"
                  >
                    GAME CODE
                  </Text>

                  <div className="mt-2 flex items-center gap-3">
                    <span className="font-mono text-2xl font-bold tracking-[0.2em] text-gray-900">
                      {game.gameCode}
                    </span>

                    <Button
                      type="text"
                      icon={copied ? <CheckCircleOutlined /> : <CopyOutlined />}
                      onClick={copyGameCode}
                    />
                  </div>

                  <Text type="secondary" className="mt-2 block text-sm">
                    {opponent
                      ? "Both players have joined."
                      : "Share this code with your opponent."}
                  </Text>
                </Card>

                {/* Player count */}
                <Card variant="borderless" className="rounded-2xl! shadow-sm">
                  <Text
                    type="secondary"
                    className="text-xs font-semibold tracking-wider"
                  >
                    PLAYERS
                  </Text>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50">
                        <UserOutlined className="text-lg text-violet-600" />
                      </div>

                      <div>
                        <div className="text-2xl font-bold">
                          {playerCount}
                          <span className="text-gray-400">
                            {" "}
                            / {game.maxPlayers}
                          </span>
                        </div>

                        <Text type="secondary" className="text-sm">
                          {opponent
                            ? "Players connected"
                            : "Waiting for player"}
                        </Text>
                      </div>
                    </div>

                    {opponent && <Tag color="success">Full</Tag>}
                  </div>
                </Card>

                {/* Players list */}
                <Card
                  variant="borderless"
                  className="rounded-2xl! shadow-sm"
                  title="Players"
                >
                  <div className="space-y-3">
                    {/* YOU */}
                    <div className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-200 font-semibold text-violet-700">
                          {me.userId.name?.charAt(0)?.toUpperCase() || "?"}
                        </div>

                        <div>
                          <div className="font-medium">
                            {me.userId.name}
                            <Tag color="purple" className="ml-2">
                              You
                            </Tag>
                            {me.userId._id === game.hostId && (
                              <Tag color="gold">Host</Tag>
                            )}
                          </div>

                          <Text type="secondary" className="text-xs">
                            {me.isReady ? "Ready" : "Not ready"}
                          </Text>
                        </div>
                      </div>

                      {me.isReady ? (
                        <CheckCircleOutlined className="text-lg text-green-500" />
                      ) : (
                        <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                      )}
                    </div>

                    {/* OPPONENT */}
                    {opponent ? (
                      <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-600">
                            {opponent.userId.name?.charAt(0)?.toUpperCase() ||
                              "?"}
                          </div>

                          <div>
                            <div className="font-medium">
                              {opponent.userId.name}
                            </div>

                            <Text type="secondary" className="text-xs">
                              {opponent.isReady ? "Ready" : "Not ready"}
                            </Text>
                          </div>
                        </div>

                        {opponent.isReady ? (
                          <CheckCircleOutlined className="text-lg text-green-500" />
                        ) : (
                          <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 rounded-xl border border-dashed border-gray-300 px-4 py-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                          <UserOutlined className="text-gray-400" />
                        </div>

                        <div>
                          <div className="font-medium text-gray-400">
                            Waiting for player...
                          </div>

                          <Text type="secondary" className="text-xs">
                            Share the game code to invite them
                          </Text>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Status message card (contextual) */}
                {isWaiting && !opponent && (
                  <Card variant="borderless" className="rounded-2xl! shadow-sm">
                    <div className="flex flex-col items-center py-6 text-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-violet-50">
                        <UserOutlined className="text-xl text-violet-600" />
                      </div>

                      <Title level={5} className="mb-1!">
                        Waiting for your opponent
                      </Title>

                      <Text type="secondary" className="text-sm">
                        Share <strong>{game.gameCode}</strong> to invite them.
                      </Text>

                      <Button
                        type="primary"
                        icon={<CopyOutlined />}
                        className="mt-4 rounded-xl"
                        onClick={copyGameCode}
                      >
                        {copied ? "Copied!" : "Copy Game Code"}
                      </Button>
                    </div>
                  </Card>
                )}

                {isWaiting && opponent && !me.isReady && (
                  <Card variant="borderless" className="!rounded-2xl shadow-sm">
                    <div className="flex flex-col items-center py-6 text-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-violet-50">
                        <CheckCircleOutlined className="text-xl text-violet-600" />
                      </div>

                      <Title level={5} className="!mb-1">
                        Ready to play?
                      </Title>

                      <Text type="secondary" className="text-sm">
                        Your card is revealed after you click Ready.
                      </Text>

                      <Button
                        type="primary"
                        size="large"
                        icon={<CheckCircleOutlined />}
                        onClick={handleToggleReady}
                        loading={readyLoading}
                        className="mt-4 h-11 min-w-40 rounded-xl px-6"
                      >
                        Ready
                      </Button>
                    </div>
                  </Card>
                )}

                {isStarted && (
                  <Card variant="borderless" className="!rounded-2xl shadow-sm">
                    <div className="flex flex-col items-center py-5 text-center">
                      <CheckCircleOutlined className="text-3xl text-green-500" />

                      <Title level={5} className="!mb-1 !mt-3">
                        Game Started!
                      </Title>

                      <Text type="secondary" className="text-sm">
                        Let the Bingo begin!
                      </Text>
                    </div>
                  </Card>
                )}
              </div>
            )}

            {/* RIGHT COLUMN — bingo card */}
            <div
              className={
                isStarted || isGameFinished ? "w-full" : "md:col-span-2"
              }
            >
              {(isStarted || isGameFinished) && (
                <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm mb-6 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="bg-violet-100 text-violet-700 font-bold h-10 w-10 rounded-full flex items-center justify-center">
                      {me.userId.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 text-sm sm:text-base">
                        {me.userId.name}
                      </div>
                      <div className="text-xs text-violet-600 font-medium">
                        You
                      </div>
                    </div>
                  </div>

                  <div className="text-sm font-bold text-gray-300 px-4">VS</div>

                  <div className="flex items-center gap-3 flex-row-reverse text-right">
                    <div className="bg-gray-100 text-gray-600 font-bold h-10 w-10 rounded-full flex items-center justify-center">
                      {opponent?.userId.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 text-sm sm:text-base">
                        {opponent?.userId.name || "Opponent"}
                      </div>
                      <div className="text-xs text-gray-400 font-medium">
                        Opponent
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {(isStarted || isGameFinished) &&
                game.calledNumbers &&
                game.calledNumbers.length > 0 && (
                  <Card
                    variant="borderless"
                    className="mb-6 !rounded-2xl shadow-sm border border-gray-100 text-center"
                  >
                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                      Last Called Numbers
                    </div>
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      {game.calledNumbers
                        .slice(-6)
                        .reverse()
                        .map((num, i) => (
                          <div
                            key={num}
                            className={`flex items-center justify-center rounded-full font-bold transition-all duration-300 ${
                              i === 0
                                ? "h-12 w-12 bg-violet-600 text-white text-lg scale-110 shadow-md animate-pulse"
                                : "h-9 w-9 bg-gray-100 text-gray-500 text-sm"
                            }`}
                          >
                            {num}
                          </div>
                        ))}
                    </div>
                  </Card>
                )}
              <div className="mb-4 flex justify-center">
                {isGameFinished ? (
                  <Tag color="default" className="!px-4 !py-1.5">
                    Game Finished
                  </Tag>
                ) : isMyTurn ? (
                  <Tag color="green" className="!px-4 !py-1.5">
                    🎯 Your Turn — Select a Number
                  </Tag>
                ) : (
                  <Tag color="orange" className="!px-4 !py-1.5">
                    ⏳ Opponent's Turn
                  </Tag>
                )}
              </div>
              {isGameFinished && (
                <Card
                  variant="borderless"
                  className="mb-6 !rounded-2xl shadow-sm"
                >
                  <div className="py-6 text-center">
                    {me.isWinner ? (
                      <>
                        <div className="text-4xl">🏆</div>

                        <Title level={3} className="!mb-1">
                          You Won!
                        </Title>

                        <Text type="secondary">Congratulations!</Text>
                      </>
                    ) : (
                      <>
                        <div className="text-4xl">😔</div>

                        <Title level={3} className="!mb-1">
                          Game Over
                        </Title>

                        <Text type="secondary">
                          {opponent?.userId.name || "Your opponent"} won the
                          game.
                        </Text>
                      </>
                    )}

                    <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
                      <Button
                        type="primary"
                        size="large"
                        onClick={() => navigate("/")}
                        className="rounded-xl px-6 bg-violet-600 hover:bg-violet-700 border-none"
                      >
                        Play Again / Create Game
                      </Button>
                      <Button
                        size="large"
                        onClick={() => navigate("/")}
                        className="rounded-xl px-6"
                      >
                        Back to Home
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
              {me.isReady || isStarted ? (
                <Card
                  variant="borderless"
                  className="!rounded-2xl shadow-sm"
                  title={
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold">
                        Your Bingo Card
                      </span>

                      {me.isReady && (
                        <Tag color="success" icon={<CheckCircleOutlined />}>
                          Ready
                        </Tag>
                      )}
                    </div>
                  }
                >
                  <div className="mx-auto max-w-md">
                    <div className="mb-3 grid grid-cols-5 gap-2">
                      {["B", "I", "N", "G", "O"].map((letter, index) => {
                        const isActive = completedLinesCount > index;
                        return (
                          <div
                            key={letter}
                            className={`flex h-10 items-center justify-center rounded-lg font-bold transition-all duration-300 ${
                              isActive
                                ? "bg-violet-600 text-white shadow-md scale-105"
                                : "bg-gray-100 text-gray-400 border border-gray-200"
                            }`}
                          >
                            {letter}
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {myCard.numbers.flatMap((row, rowIndex) =>
                        row.map((number, colIndex) => {
                          const marked = myCard.marked[rowIndex][colIndex];

                          const isCalled =
                            game?.calledNumbers?.includes(number);

                          const canSelect = isStarted && isMyTurn && !isCalled;
                          return (
                            <button
                              key={`${rowIndex}-${colIndex}`}
                              type="button"
                              onClick={() => handleSelectNumber(number)}
                              disabled={!canSelect || selectingNumber !== null}
                              className={`
                              aspect-square rounded-xl border
                              text-lg font-bold transition-all
                              cursor-pointer
                             ${
                               marked
                                 ? "border-violet-600 bg-violet-600 text-white shadow-md"
                                 : isCalled
                                   ? "border-gray-300 bg-gray-100 text-gray-400"
                                   : "border-gray-200 bg-white text-gray-800"
                             }
                              ${
                                isStarted && !marked
                                  ? "hover:-translate-y-0.5 hover:border-violet-400 hover:bg-violet-50"
                                  : ""
                              }
                              ${!isStarted ? "cursor-default opacity-80" : ""}
                              ${
                                canSelect && !marked
                                  ? "hover:-translate-y-0.5 hover:border-violet-400 hover:bg-violet-50"
                                  : ""
                              }
                            `}
                            >
                              {number}
                              {isCalled && !marked && (
                                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gray-400 text-[10px] text-white">
                                  ✓
                                </span>
                              )}
                            </button>
                          );
                        }),
                      )}
                    </div>
                  </div>

                  {isWaiting && (
                    <div className="mt-8 flex justify-center">
                      <Button
                        type="default"
                        size="large"
                        icon={<CheckCircleOutlined />}
                        onClick={handleToggleReady}
                        loading={readyLoading}
                        className="h-12 min-w-48 rounded-xl px-8"
                      >
                        Not Ready
                      </Button>
                    </div>
                  )}
                </Card>
              ) : (
                <Card
                  variant="borderless"
                  className="flex h-full min-h-[320px] items-center justify-center !rounded-2xl shadow-sm"
                >
                  <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                      <UserOutlined className="text-xl text-gray-400" />
                    </div>

                    <Text type="secondary">
                      Your card will appear here once you're ready.
                    </Text>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
};

export default GameLobby;
