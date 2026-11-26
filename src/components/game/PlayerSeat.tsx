import { CheckOutlined, CrownFilled, UserAddOutlined } from "@ant-design/icons";

interface PlayerSeatProps {
  name?: string;
  /** "You" / "Opponent" caption. */
  caption: string;
  isMe?: boolean;
  isHost?: boolean;
  isReady?: boolean;
  /** Highlight as the active turn (in-game). */
  isTurn?: boolean;
  isWinner?: boolean;
  /** Show the readiness label (lobby only). */
  showReady?: boolean;
  compact?: boolean;
}

const initialsOf = (name?: string) =>
  (name ?? "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** A player's seat in the lobby / scoreboard. Renders an empty seat when `name` is absent. */
const PlayerSeat = ({
  name,
  caption,
  isMe,
  isHost,
  isReady,
  isTurn,
  isWinner,
  showReady,
  compact,
}: PlayerSeatProps) => {
  const avatar = compact ? "h-11 w-11 text-sm" : "h-20 w-20 text-2xl";

  if (!name) {
    return (
      <div className={`flex flex-col items-center text-center ${compact ? "gap-1.5" : "gap-3"}`}>
        <div
          className={`${avatar} flex items-center justify-center rounded-full border-2 border-dashed border-ink-700 text-subtle`}
        >
          <UserAddOutlined />
        </div>
        <div>
          <div className="font-semibold text-muted">Open seat</div>
          {!compact && <div className="mt-0.5 text-xs text-subtle">Waiting for a player</div>}
        </div>
      </div>
    );
  }

  // Ring colour carries meaning only: turn = green, winner = accent, otherwise neutral.
  const ring = isWinner
    ? "ring-accent"
    : isTurn
      ? "ring-go"
      : "ring-ink-700";

  return (
    <div className={`flex flex-col items-center text-center ${compact ? "gap-1.5" : "gap-3"}`}>
      <div className="relative">
        <div
          className={`${avatar} flex items-center justify-center rounded-full font-bold ring-2 ring-offset-4 ring-offset-ink-900 transition ${ring} ${
            isMe ? "bg-fg text-ink-950" : "bg-ink-700 text-fg"
          }`}
        >
          {initialsOf(name)}
        </div>
        {isHost && !compact && (
          <span
            title="Host"
            className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink-900 bg-ink-800 text-xs text-accent"
          >
            <CrownFilled />
          </span>
        )}
        {showReady && isReady && (
          <span className="animate-stamp absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink-900 bg-go text-xs text-ink-950">
            <CheckOutlined />
          </span>
        )}
      </div>

      <div className="min-w-0">
        <div className={`max-w-40 truncate font-semibold text-fg ${compact ? "text-sm" : "text-base"}`}>
          {name}
        </div>
        <div className="text-xs text-subtle">
          {showReady ? (
            <span className={isReady ? "text-go" : ""}>{isReady ? "Ready" : "Not ready"}</span>
          ) : (
            caption
          )}
        </div>
      </div>
    </div>
  );
};

export default PlayerSeat;
