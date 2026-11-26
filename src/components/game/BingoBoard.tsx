import { LockOutlined } from "@ant-design/icons";
import { Spin } from "antd";

const LETTERS = ["B", "I", "N", "G", "O"];

/** B-I-N-G-O header; one letter lights per completed line (5 lines wins). */
export const BingoLetters = ({ lines }: { lines: number }) => (
  <div className="grid grid-cols-5 gap-2 sm:gap-3">
    {LETTERS.map((letter, i) => {
      const lit = lines > i;
      return (
        <div
          key={letter}
          className={`font-display flex h-11 items-center justify-center rounded-xl text-xl transition-colors duration-300 sm:h-12 sm:text-2xl ${
            lit ? "bg-accent text-accent-ink" : "border border-line text-ink-700"
          }`}
        >
          {letter}
        </div>
      );
    })}
  </div>
);

interface BingoBoardProps {
  numbers?: number[][];
  marked?: boolean[][];
  latest?: number;
  /** Tiles can be picked (it's my turn). */
  playable?: boolean;
  /** Dim unmarked tiles (opponent's turn / game over). */
  locked?: boolean;
  /** Show the card face-down (before the player readies up). */
  hidden?: boolean;
  selectingNumber?: number | null;
  onSelect?: (n: number) => void;
}

const BingoBoard = ({
  numbers,
  marked,
  latest,
  playable,
  locked,
  hidden,
  selectingNumber,
  onSelect,
}: BingoBoardProps) => {
  if (hidden || !numbers || !marked) {
    return (
      <div className="relative">
        <div className="grid grid-cols-5 gap-2 sm:gap-3" aria-hidden>
          {Array.from({ length: 25 }).map((_, i) => (
            <div key={i} className="tile" />
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ink-900 text-muted">
            <LockOutlined />
          </span>
          <div className="font-semibold text-fg">Card sealed</div>
          <div className="max-w-56 text-xs text-muted">
            Your numbers are revealed once you're ready.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-5 gap-2 sm:gap-3">
      {numbers.flatMap((row, r) =>
        row.map((n, c) => {
          const isMarked = marked[r]?.[c];
          const canPick = playable && !isMarked && selectingNumber === null;
          const state = isMarked
            ? "tile-marked"
            : canPick
              ? "tile-playable"
              : locked
                ? "tile-locked"
                : "";

          return (
            <button
              key={`${r}-${c}`}
              type="button"
              disabled={!canPick}
              onClick={() => onSelect?.(n)}
              aria-label={`Number ${n}${isMarked ? ", marked" : ""}`}
              className={`tile flex items-center justify-center text-lg sm:text-2xl ${state} ${
                isMarked && n === latest ? "tile-latest" : ""
              }`}
            >
              {selectingNumber === n ? <Spin size="small" /> : n}
            </button>
          );
        }),
      )}
    </div>
  );
};

export default BingoBoard;
