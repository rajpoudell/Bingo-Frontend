import { BellOutlined } from "@ant-design/icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Badge, Button, Empty, Popover } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  acceptInvite,
  declineInvite,
  fetchMyInvites,
  getApiErrorMessage,
  type GameInvite,
  type InviteEvent,
} from "../api/games.api";
import socket from "../utils/socketInstance";
import { sounds } from "../utils/sound";

const MY_INVITES_KEY = ["games", "my-invites"];

const timeAgo = (iso: string) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  return `${Math.round(mins / 60)}h ago`;
};

/** Header bell listing pending game invites, with live socket updates. */
const InvitesBell = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { message, notification } = App.useApp();
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data: invites = [] } = useQuery({
    queryKey: MY_INVITES_KEY,
    queryFn: fetchMyInvites,
    // Socket is the primary signal; polling covers missed events / reconnects.
    refetchInterval: 60 * 1000,
    staleTime: 0,
  });

  const removeInvite = (inviteId: string) =>
    queryClient.setQueryData<GameInvite[]>(MY_INVITES_KEY, (prev) =>
      (prev ?? []).filter((i) => i._id !== inviteId),
    );

  const respond = async (invite: GameInvite, action: "accept" | "decline") => {
    setBusyId(invite._id);
    try {
      if (action === "accept") {
        const gameId = await acceptInvite(invite._id);
        message.success(`Joined ${invite.fromUserId?.name ?? "the"}'s game`);
        setOpen(false);
        navigate(`/games/${gameId}`);
      } else {
        await declineInvite(invite._id);
      }
    } catch (error) {
      message.error(getApiErrorMessage(error, `Failed to ${action} invite`));
    } finally {
      // Either way this invite is no longer actionable.
      removeInvite(invite._id);
      notification.destroy(invite._id);
      setBusyId(null);
    }
  };

  useEffect(() => {
    const onReceived = (invite: GameInvite) => {
      sounds.invite();
      queryClient.setQueryData<GameInvite[]>(MY_INVITES_KEY, (prev) => [
        invite,
        ...(prev ?? []).filter((i) => i._id !== invite._id),
      ]);

      notification.open({
        key: invite._id,
        title: "Game invite",
        description: `${invite.fromUserId?.name ?? "A player"} invited you to play Bingo.`,
        icon: <BellOutlined className="text-accent!" />,
        duration: 15,
        actions: (
          <div className="flex gap-2">
            <Button size="small" onClick={() => respond(invite, "decline")}>
              Decline
            </Button>
            <Button size="small" type="primary" onClick={() => respond(invite, "accept")}>
              Accept
            </Button>
          </div>
        ),
      });
    };

    const onCancelled = ({ inviteId }: InviteEvent) => {
      removeInvite(inviteId);
      notification.destroy(inviteId);
    };

    // Rooms are re-joined server-side on reconnect, but events may have been missed.
    const onConnect = () => queryClient.invalidateQueries({ queryKey: MY_INVITES_KEY });

    socket.on("bingo:invite-received", onReceived);
    socket.on("bingo:invite-cancelled", onCancelled);
    socket.on("connect", onConnect);
    return () => {
      socket.off("bingo:invite-received", onReceived);
      socket.off("bingo:invite-cancelled", onCancelled);
      socket.off("connect", onConnect);
    };
    // respond/removeInvite only close over stable refs (queryClient, navigate, App hooks).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient, notification]);

  const content = (
    <div className="w-72">
      {invites.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No pending invites" />
      ) : (
        <div className="max-h-80 space-y-2 overflow-y-auto">
          {invites.map((invite) => (
            <div key={invite._id} className="rounded-xl border border-line bg-ink-800 p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-700 font-bold text-fg">
                  {invite.fromUserId?.name?.charAt(0)?.toUpperCase() ?? "?"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-fg">
                    {invite.fromUserId?.name ?? "A player"}
                  </div>
                  <div className="text-xs text-subtle">
                    Invited you to a match · {timeAgo(invite.createdAt)}
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button
                  size="small"
                  disabled={busyId === invite._id}
                  onClick={() => respond(invite, "decline")}
                  className="h-8!"
                >
                  Decline
                </Button>
                <Button
                  size="small"
                  type="primary"
                  loading={busyId === invite._id}
                  onClick={() => respond(invite, "accept")}
                  className="h-8!"
                >
                  Accept
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <Popover
      content={content}
      title="Game invites"
      trigger="click"
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
    >
      <Badge count={invites.length} size="small" offset={[-4, 4]}>
        <button
          type="button"
          aria-label="Game invites"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-ink-800 hover:text-fg"
        >
          <BellOutlined />
        </button>
      </Badge>
    </Popover>
  );
};

export default InvitesBell;
