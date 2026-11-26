import { SearchOutlined, UserAddOutlined } from "@ant-design/icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Input, Spin, Typography } from "antd";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import {
  cancelInvite,
  fetchGameInvites,
  getApiErrorMessage,
  searchPlayers,
  sendInvite,
  type InviteEvent,
} from "../api/games.api";
import socket from "../utils/socketInstance";
import { sounds } from "../utils/sound";

const { Text } = Typography;

/** Lobby card: search for a player, invite them, and track invites sent for this game. */
const InvitePlayerPanel = ({ gameId }: { gameId: string }) => {
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounce(query.trim(), 350);
  const [busyId, setBusyId] = useState<string | null>(null);

  const searchKey = ["games", "player-search", gameId, debouncedQuery];
  const sentKey = ["games", gameId, "invites"];

  const { data: results = [], isFetching: searching } = useQuery({
    queryKey: searchKey,
    queryFn: () => searchPlayers(debouncedQuery, gameId),
    enabled: debouncedQuery.length >= 2,
    staleTime: 0,
  });

  const { data: sent = [] } = useQuery({
    queryKey: sentKey,
    queryFn: () => fetchGameInvites(gameId),
    staleTime: 0,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: sentKey });
    queryClient.invalidateQueries({ queryKey: ["games", "player-search", gameId] });
  };

  useEffect(() => {
    const onAnswered = (event: InviteEvent) => {
      if (String(event.gameId) !== String(gameId)) return;
      queryClient.invalidateQueries({ queryKey: ["games", gameId, "invites"] });
      queryClient.invalidateQueries({ queryKey: ["games", "player-search", gameId] });
    };
    const onDeclined = (event: InviteEvent) => {
      if (String(event.gameId) !== String(gameId)) return;
      sounds.decline();
      message.info("Your invite was declined.");
      onAnswered(event);
    };

    socket.on("bingo:invite-accepted", onAnswered);
    socket.on("bingo:invite-declined", onDeclined);
    return () => {
      socket.off("bingo:invite-accepted", onAnswered);
      socket.off("bingo:invite-declined", onDeclined);
    };
  }, [gameId, queryClient, message]);

  const handleInvite = async (toUserId: string, name: string) => {
    setBusyId(toUserId);
    try {
      await sendInvite(gameId, toUserId);
      message.success(`Invite sent to ${name}`);
      refresh();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Failed to send invite"));
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (inviteId: string) => {
    setBusyId(inviteId);
    try {
      await cancelInvite(inviteId);
      refresh();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Failed to cancel invite"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="panel p-5">
      <div className="eyebrow">Invite a player</div>
      <Input
        allowClear
        className="mt-3"
        prefix={<SearchOutlined className="text-subtle" />}
        placeholder="Name, email or player ID"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {debouncedQuery.length >= 2 && (
        <div className="mt-3 space-y-2">
          {searching && results.length === 0 ? (
            <div className="flex justify-center py-3">
              <Spin size="small" />
            </div>
          ) : results.length === 0 ? (
            <Text type="secondary" className="block py-2 text-center text-sm">
              No players found
            </Text>
          ) : (
            results.map((player) => (
              <div
                key={player._id}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-ink-800 px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-700 text-sm font-bold text-fg">
                    {player.name?.charAt(0)?.toUpperCase() ?? "?"}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-fg">{player.name}</div>
                    <div className="truncate font-mono text-xs text-subtle">
                      {player.userId ?? player.maskedEmail}
                    </div>
                  </div>
                </div>

                {player.inGame ? (
                  <span className="text-xs font-medium text-go">In game</span>
                ) : player.invited ? (
                  <span className="text-xs font-medium text-muted">Invited</span>
                ) : (
                  <Button
                    size="small"
                    type="primary"
                    icon={<UserAddOutlined />}
                    loading={busyId === player._id}
                    onClick={() => handleInvite(player._id, player.name)}
                    className="h-8!"
                  >
                    Invite
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {sent.length > 0 && (
        <div className="mt-5">
          <div className="eyebrow">Sent invites</div>
          <div className="mt-2 divide-y divide-line">
            {sent.map((invite) => (
              <div key={invite._id} className="flex items-center justify-between py-2">
                <span className="truncate text-sm text-fg">{invite.toUserId?.name ?? "Player"}</span>
                {invite.status === "pending" ? (
                  <div className="flex items-center gap-1">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                      Waiting
                    </span>
                    <Button
                      size="small"
                      type="link"
                      danger
                      loading={busyId === invite._id}
                      onClick={() => handleCancel(invite._id)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <span className="text-xs font-medium text-stop">Declined</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default InvitePlayerPanel;
