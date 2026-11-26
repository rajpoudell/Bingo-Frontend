import { ArrowRightOutlined, CheckOutlined, CopyOutlined, PlusOutlined } from "@ant-design/icons";
import { App, Button, Input } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiErrorMessage, joinGameByCode, PENDING_JOIN_KEY } from "../../api/games.api";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../lib/axiosInstance";

/** A static sample card for the "Create" panel: one diagonal stamped, like a real line. */
const SAMPLE = [
  [7, 31, 48, 62, 90],
  [14, 22, 55, 71, 83],
  [3, 39, 44, 67, 95],
  [18, 26, 51, 79, 86],
  [9, 35, 58, 64, 99],
];

const SampleCard = () => (
  <div className="grid w-44 grid-cols-5 gap-1 sm:w-52" aria-hidden>
    {SAMPLE.flatMap((row, r) =>
      row.map((n, c) => (
        <span
          key={`${r}-${c}`}
          className={`tile flex items-center justify-center rounded-md! text-[11px] sm:text-xs ${
            r === c || (r === 1 && c === 3) ? "tile-marked" : "text-muted"
          }`}
        >
          {n}
        </span>
      )),
    )}
  </div>
);

const STEPS = [
  ["Open a lobby", "Create a game, then invite a player or share the 6-character code."],
  ["Ready up", "Both players get the same 25 numbers, each shuffled differently."],
  ["Call and stamp", "Take turns calling numbers. First to complete 5 lines wins."],
];

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { message } = App.useApp();

  const [gameCode, setGameCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [idCopied, setIdCopied] = useState(false);

  // Resume an invite link that was opened while logged out.
  useEffect(() => {
    const pending = sessionStorage.getItem(PENDING_JOIN_KEY);
    if (pending) {
      sessionStorage.removeItem(PENDING_JOIN_KEY);
      navigate(`/join/${pending}`, { replace: true });
    }
  }, [navigate]);

  const handleCreateGame = async () => {
    try {
      setCreating(true);
      const response = await axiosInstance.post("/games");
      navigate(`/games/${response?.data?.data?.game?._id}`);
    } catch (error) {
      message.error(getApiErrorMessage(error, "Failed to create game"));
    } finally {
      setCreating(false);
    }
  };

  const handleJoinGame = async (code = gameCode) => {
    if (code.length !== 6 || joining) return;
    try {
      setJoining(true);
      const gameId = await joinGameByCode(code);
      navigate(`/games/${gameId}`);
    } catch (error) {
      message.error(getApiErrorMessage(error, "Failed to join game"));
    } finally {
      setJoining(false);
    }
  };

  const copyPlayerId = async () => {
    if (!user?.userId) return;
    await navigator.clipboard.writeText(user.userId);
    setIdCopied(true);
    setTimeout(() => setIdCopied(false), 2000);
  };

  const firstName = (user?.name ?? "Player").split(" ")[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
      {/* Greeting */}
      <div className="animate-rise flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="eyebrow">1v1 Bingo</div>
          <h1 className="mt-2 text-3xl font-bold text-fg md:text-4xl">Welcome back, {firstName}</h1>
          <p className="mt-1 text-muted">Start a match or jump into a friend's lobby.</p>
        </div>

        {user?.userId && (
          <button
            type="button"
            onClick={copyPlayerId}
            className="group flex cursor-pointer items-center gap-3 self-start rounded-xl border border-line bg-ink-900 px-4 py-2.5 text-left transition-colors hover:border-ink-700 sm:self-auto"
          >
            <div>
              <div className="text-[11px] text-subtle">Your player ID</div>
              <div className="font-mono text-sm font-semibold text-fg">{user.userId}</div>
            </div>
            <span className="text-muted group-hover:text-fg">
              {idCopied ? <CheckOutlined className="text-go" /> : <CopyOutlined />}
            </span>
          </button>
        )}
      </div>

      {/* Play */}
      <div className="mt-8 grid gap-5 md:grid-cols-[1.25fr_1fr]">
        <section className="panel flex flex-col justify-between gap-8 overflow-hidden p-6 sm:flex-row sm:items-center md:p-8">
          <div className="max-w-xs">
            <div className="eyebrow">Host</div>
            <h2 className="mt-2 text-2xl font-bold text-fg">Create a game</h2>
            <p className="mt-2 text-sm text-muted">
              Open a lobby and invite a friend by name, player ID or link.
            </p>
            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              loading={creating}
              onClick={handleCreateGame}
              className="mt-6 h-12! px-6!"
            >
              Create game
            </Button>
          </div>
          <div className="self-center sm:self-auto">
            <SampleCard />
          </div>
        </section>

        <section className="panel p-6 md:p-8">
          <div className="eyebrow">Join</div>
          <h2 className="mt-2 text-2xl font-bold text-fg">Have a code?</h2>
          <p className="mt-2 text-sm text-muted">Enter the 6-character code from the host.</p>

          <form
            className="mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              handleJoinGame();
            }}
          >
            <Input.OTP
              length={6}
              size="large"
              value={gameCode}
              formatter={(v) => v.toUpperCase().replace(/[^A-Z0-9]/g, "")}
              onInput={(chars) => setGameCode(chars.join(""))}
              onChange={(v) => {
                setGameCode(v);
                handleJoinGame(v);
              }}
            />
            <Button
              htmlType="submit"
              size="large"
              block
              loading={joining}
              disabled={gameCode.length !== 6}
              icon={<ArrowRightOutlined />}
              iconPlacement="end"
              className="mt-4"
            >
              Join game
            </Button>
          </form>
        </section>
      </div>

      {/* How it works */}
      <section className="panel mt-5 grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {STEPS.map(([title, body], i) => (
          <div key={title} className="flex gap-4 p-5 md:p-6">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-xs font-semibold text-fg">
              {i + 1}
            </span>
            <div>
              <h3 className="font-semibold text-fg">{title}</h3>
              <p className="mt-1 text-sm text-muted">{body}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

export default Home;
