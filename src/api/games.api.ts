import axiosInstance from "../lib/axiosInstance";

export interface PlayerSummary {
  _id: string;
  name: string;
  userId?: string;
  profileImage?: string;
}

export interface PlayerSearchResult extends PlayerSummary {
  maskedEmail?: string;
  inGame: boolean;
  invited: boolean;
}

export type InviteStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "cancelled"
  | "expired";

export interface GameInvite {
  _id: string;
  gameId: string;
  gameCode: string;
  fromUserId: PlayerSummary;
  toUserId: PlayerSummary;
  status: InviteStatus;
  expiresAt: string;
  createdAt: string;
}

/** Payload of bingo:invite-accepted / -declined / -cancelled socket events. */
export interface InviteEvent {
  inviteId: string;
  gameId: string;
  toUserId?: string;
}

export const searchPlayers = async (
  q: string,
  gameId?: string,
): Promise<PlayerSearchResult[]> => {
  const { data } = await axiosInstance.get("/games/players/search", {
    params: { q, gameId },
  });
  return data.data;
};

export const sendInvite = async (
  gameId: string,
  toUserId: string,
): Promise<GameInvite> => {
  const { data } = await axiosInstance.post(`/games/${gameId}/invites`, {
    toUserId,
  });
  return data.data;
};

export const fetchGameInvites = async (
  gameId: string,
): Promise<GameInvite[]> => {
  const { data } = await axiosInstance.get(`/games/${gameId}/invites`);
  return data.data;
};

export const fetchMyInvites = async (): Promise<GameInvite[]> => {
  const { data } = await axiosInstance.get("/games/invites");
  return data.data;
};

/** Accepting joins the game; resolves to the joined game's id. */
export const acceptInvite = async (inviteId: string): Promise<string> => {
  const { data } = await axiosInstance.post(
    `/games/invites/${inviteId}/accept`,
  );
  return data.data.game._id;
};

export const declineInvite = async (inviteId: string): Promise<void> => {
  await axiosInstance.post(`/games/invites/${inviteId}/decline`);
};

export const cancelInvite = async (inviteId: string): Promise<void> => {
  await axiosInstance.delete(`/games/invites/${inviteId}`);
};

export interface RematchState {
  status: "waiting" | "ready";
  requestedBy: string[];
  rematchGameId?: string;
}

/** Payloads of bingo:rematch-updated / bingo:rematch-ready socket events. */
export interface RematchUpdatedEvent {
  gameId: string;
  requestedBy: string[];
}
export interface RematchReadyEvent {
  gameId: string;
  rematchGameId: string;
}

/** "Play again" — once every player has asked, the response carries the new game's id. */
export const requestRematch = async (gameId: string): Promise<RematchState> => {
  const { data } = await axiosInstance.post(`/games/${gameId}/rematch`);
  return data.data;
};

export const cancelRematch = async (gameId: string): Promise<RematchState> => {
  const { data } = await axiosInstance.delete(`/games/${gameId}/rematch`);
  return data.data;
};

export interface MatchHistoryItem {
  _id: string;
  gameId: string;
  gameCode: string;
  result: "win" | "loss";
  opponent: PlayerSummary | null;
  calls: number;
  isRematch: boolean;
  wasHost: boolean;
  startedAt?: string;
  finishedAt: string;
  durationSec: number | null;
}

export interface HistoryPage {
  items: MatchHistoryItem[];
  total: number;
  page: number;
  limit: number;
}

export interface HeadToHead {
  opponent: PlayerSummary;
  played: number;
  wins: number;
  losses: number;
  lastPlayedAt: string;
}

export interface PlayerStats {
  played: number;
  wins: number;
  losses: number;
  winRate: number;
  currentStreak: { type: "win" | "loss"; count: number } | null;
  bestWinStreak: number;
  opponentsCount: number;
  lastPlayedAt: string | null;
  opponents: HeadToHead[];
}

export const fetchHistory = async (
  page: number,
  limit: number,
  result?: "win" | "loss",
): Promise<HistoryPage> => {
  const { data } = await axiosInstance.get("/games/history", {
    params: { pagination_page: page, pagination_limit: limit, result },
  });
  return data.data;
};

export const fetchStats = async (): Promise<PlayerStats> => {
  const { data } = await axiosInstance.get("/games/stats");
  return data.data;
};

/** sessionStorage key holding an invite-link game code opened while logged out. */
export const PENDING_JOIN_KEY = "pendingJoinCode";

export const joinGameByCode = async (gameCode: string): Promise<string> => {
  const { data } = await axiosInstance.post("/games/join", { gameCode });
  return data.data.game._id;
};

export const getApiErrorMessage = (error: unknown, fallback: string) =>
  (error as { response?: { data?: { message?: string } } })?.response?.data
    ?.message || fallback;
