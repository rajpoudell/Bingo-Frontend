import { CheckOutlined, CopyOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Button, Empty, Pagination, Segmented, Skeleton } from "antd";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  fetchHistory,
  fetchStats,
  type HeadToHead,
  type MatchHistoryItem,
} from "../../api/games.api";
import { useAuth } from "../../context/AuthContext";

dayjs.extend(relativeTime);

const PAGE_SIZE = 10;
type Filter = "all" | "win" | "loss";

const initialsOf = (name?: string) =>
  (name ?? "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const formatDuration = (sec: number | null) => {
  if (sec === null) return null;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m ? `${m}m ${s.toString().padStart(2, "0")}s` : `${s}s`;
};

/** Square W / L marker used in history rows and the recent-form strip. */
const ResultMark = ({ result, size = "md" }: { result: "win" | "loss"; size?: "sm" | "md" }) => (
  <span
    className={`flex shrink-0 items-center justify-center rounded-lg font-bold ${
      size === "sm" ? "h-7 w-7 text-xs" : "h-10 w-10 text-sm"
    } ${result === "win" ? "bg-accent text-accent-ink" : "border border-line bg-ink-800 text-muted"}`}
    title={result === "win" ? "Win" : "Loss"}
  >
    {result === "win" ? "W" : "L"}
  </span>
);

const Stat = ({ label, value, hint }: { label: string; value: string | number; hint?: string }) => (
  <div className="panel px-4 py-4">
    <div className="eyebrow">{label}</div>
    <div className="mt-1.5 text-2xl font-bold text-fg tabular-nums">{value}</div>
    {hint && <div className="mt-0.5 text-xs text-subtle">{hint}</div>}
  </div>
);

const HistoryRow = ({ item }: { item: MatchHistoryItem }) => {
  const duration = formatDuration(item.durationSec);
  return (
    <li className="flex items-center gap-4 py-3">
      <ResultMark result={item.result} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold text-fg">
            vs {item.opponent?.name ?? "Unknown player"}
          </span>
          {item.isRematch && (
            <span className="rounded-md border border-line px-1.5 py-0.5 text-[10px] font-medium text-muted">
              Rematch
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-subtle">
          <span>{item.calls} calls</span>
          {duration && <span>{duration}</span>}
          <span className="font-mono">#{item.gameCode}</span>
        </div>
      </div>
      <time
        className="shrink-0 text-right text-xs text-muted"
        dateTime={item.finishedAt}
        title={dayjs(item.finishedAt).format("D MMM YYYY, h:mm A")}
      >
        {dayjs(item.finishedAt).fromNow()}
      </time>
    </li>
  );
};

const OpponentRow = ({ rec }: { rec: HeadToHead }) => {
  const pct = rec.played ? (rec.wins / rec.played) * 100 : 0;
  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-700 text-xs font-bold text-fg">
          {initialsOf(rec.opponent.name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-fg">{rec.opponent.name}</div>
          <div className="text-xs text-subtle">
            {rec.played} {rec.played === 1 ? "match" : "matches"} · last {dayjs(rec.lastPlayedAt).fromNow()}
          </div>
        </div>
        <div className="text-right text-sm font-semibold tabular-nums">
          <span className="text-accent">{rec.wins}</span>
          <span className="text-subtle"> – </span>
          <span className="text-fg">{rec.losses}</span>
        </div>
      </div>
      <div className="mt-2 ml-12 h-1 overflow-hidden rounded-full bg-ink-800" aria-hidden>
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
    </li>
  );
};

const Profile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [idCopied, setIdCopied] = useState(false);

  const stats = useQuery({ queryKey: ["games", "stats"], queryFn: fetchStats, staleTime: 0 });

  const history = useQuery({
    queryKey: ["games", "history", filter, page],
    queryFn: () => fetchHistory(page, PAGE_SIZE, filter === "all" ? undefined : filter),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  // Recent form = latest results regardless of the active filter.
  const form = useQuery({
    queryKey: ["games", "history", "form"],
    queryFn: () => fetchHistory(1, 10),
    staleTime: 0,
  });

  const copyId = async () => {
    if (!user?.userId) return;
    await navigator.clipboard.writeText(user.userId);
    setIdCopied(true);
    setTimeout(() => setIdCopied(false), 2000);
  };

  const s = stats.data;
  const streak = s?.currentStreak
    ? `${s.currentStreak.type === "win" ? "W" : "L"}${s.currentStreak.count}`
    : "–";
  const noMatches = s && s.played === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
      {/* Identity */}
      <section className="animate-rise flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-fg text-xl font-bold text-ink-950">
            {initialsOf(user?.name)}
          </span>
          <div>
            <h1 className="text-2xl font-bold text-fg md:text-3xl">{user?.name ?? "Player"}</h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
              {user?.userId && (
                <button
                  type="button"
                  onClick={copyId}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono hover:text-fg"
                >
                  {user.userId}
                  {idCopied ? <CheckOutlined className="text-go" /> : <CopyOutlined className="text-xs" />}
                </button>
              )}
              {user?.createdAt && <span>Joined {dayjs(user.createdAt).format("MMM YYYY")}</span>}
            </div>
          </div>
        </div>

        {form.data && form.data.items.length > 0 && (
          <div>
            <div className="eyebrow mb-2 sm:text-right">Recent form</div>
            <div className="flex gap-1.5">
              {[...form.data.items].reverse().map((m) => (
                <ResultMark key={m._id} result={m.result} size="sm" />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Totals */}
      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.isLoading || !s ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="panel px-4 py-4">
              <Skeleton active paragraph={false} title={{ width: "60%" }} />
            </div>
          ))
        ) : (
          <>
            <Stat label="Played" value={s.played} />
            <Stat label="Wins" value={s.wins} />
            <Stat label="Losses" value={s.losses} />
            <Stat label="Win rate" value={`${s.winRate}%`} />
            <Stat label="Streak" value={streak} hint="Current" />
            <Stat label="Best streak" value={s.bestWinStreak} hint="Wins in a row" />
          </>
        )}
      </section>

      {noMatches ? (
        <section className="panel mt-5 flex flex-col items-center px-6 py-14 text-center">
          <div className="text-lg font-semibold text-fg">No matches yet</div>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Finished games show up here with your opponents and your record against each of them.
          </p>
          <Button type="primary" icon={<PlusOutlined />} className="mt-6" onClick={() => navigate("/")}>
            Play your first game
          </Button>
        </section>
      ) : (
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Match history */}
          <section className="panel p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="eyebrow">Match history</div>
                <div className="mt-1 text-sm text-muted">
                  {history.data ? `${history.data.total} matches` : " "}
                </div>
              </div>
              <Segmented<Filter>
                value={filter}
                onChange={(v) => {
                  setFilter(v);
                  setPage(1);
                }}
                options={[
                  { label: "All", value: "all" },
                  { label: "Wins", value: "win" },
                  { label: "Losses", value: "loss" },
                ]}
              />
            </div>

            {history.isLoading ? (
              <div className="mt-4">
                <Skeleton active avatar paragraph={{ rows: 1 }} />
                <Skeleton active avatar paragraph={{ rows: 1 }} />
              </div>
            ) : history.isError ? (
              <div className="mt-6 flex flex-col items-center gap-3 py-6 text-sm text-muted">
                Couldn't load your history.
                <Button icon={<ReloadOutlined />} onClick={() => history.refetch()}>
                  Retry
                </Button>
              </div>
            ) : history.data && history.data.items.length > 0 ? (
              <>
                <ul className={`mt-2 divide-y divide-line ${history.isFetching ? "opacity-60" : ""}`}>
                  {history.data.items.map((item) => (
                    <HistoryRow key={item._id} item={item} />
                  ))}
                </ul>
                {history.data.total > PAGE_SIZE && (
                  <div className="mt-4 flex justify-center">
                    <Pagination
                      simple
                      current={page}
                      pageSize={PAGE_SIZE}
                      total={history.data.total}
                      onChange={setPage}
                    />
                  </div>
                )}
              </>
            ) : (
              <Empty
                className="py-8"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={filter === "win" ? "No wins yet" : "No losses yet"}
              />
            )}
          </section>

          {/* Head-to-head */}
          <section className="panel p-5 md:p-6">
            <div className="eyebrow">Opponents</div>
            <div className="mt-1 text-sm text-muted">
              {s ? `${s.opponentsCount} played · your record (W – L)` : " "}
            </div>
            {s && s.opponents.length > 0 ? (
              <ul className="mt-2 divide-y divide-line">
                {s.opponents.map((rec) => (
                  <OpponentRow key={String(rec.opponent._id)} rec={rec} />
                ))}
              </ul>
            ) : (
              <div className="mt-4">
                <Skeleton active avatar paragraph={{ rows: 1 }} loading={stats.isLoading} />
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default Profile;
