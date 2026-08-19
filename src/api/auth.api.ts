import axiosInstance from "../lib/axiosInstance";
import type { AuthUser } from "../utils/token.service";

/** GET /auth/me — resolves the current user from the JWT (backend reads req.user.userId). */
export const fetchMe = async (): Promise<AuthUser> => {
  const { data } = await axiosInstance.get("/auth/me-player");
  // Backend responds: { message, data: user }
  return data.data as AuthUser;
};
