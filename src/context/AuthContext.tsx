import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { fetchMe } from "../api/auth.api";
import type { Role } from "../utils/permission";
import {
  userHasAnyPermission,
  userHasPermission,
  userHasRole,
} from "../utils/permission";
import { disconnectSocket, reconnectSocket } from "../utils/socketInstance";
import type { AuthUser } from "../utils/token.service";
import {
  getAccessToken,
  removeTokens,
  setAccessToken,
} from "../utils/token.service";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  /** Store the JWT and load the user from GET /auth/me. */
  login: (token: string) => Promise<void>;
  logout: () => void;
  /** Re-fetch the current user (e.g. after a profile update). */
  refresh: () => Promise<void>;
  hasRole: (roles: Role | Role[]) => boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  // Start in "loading" only if there's a token to resolve.
  const [loading, setLoading] = useState<boolean>(!!getAccessToken());

  const loadUser = useCallback(async () => {
    try {
      setUser(await fetchMe());
    } catch {
      // Token invalid/expired — drop it.
      removeTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only resolve a user if there's a token; otherwise the initial state
    // (user=null, loading=false) is already correct. This is a genuine
    // on-mount data fetch, so the set-state-in-effect rule doesn't apply.
    if (getAccessToken()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadUser();
    }
  }, [loadUser]);

  const login = useCallback(
    async (token: string) => {
      console.log("token in context", token);
      setAccessToken(token);
      reconnectSocket();
      setLoading(true);
      await loadUser();
    },
    [loadUser],
  );

  const logout = useCallback(() => {
    disconnectSocket();
    removeTokens();
    setUser(null);
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    login,
    logout,
    refresh: loadUser,
    hasRole: (roles) => userHasRole(user, roles),
    hasPermission: (permission) => userHasPermission(user, permission),
    hasAnyPermission: (permissions) => userHasAnyPermission(user, permissions),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
};
