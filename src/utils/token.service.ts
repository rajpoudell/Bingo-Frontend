const ACCESS_TOKEN_KEY = "accessToken";
const USER_KEY = "user";

export interface AuthUser {
  _id: string;
  userId?: string;
  employeeId?: string;
  name: string;
  email: string;
  phone?: string;
  role:
    | "mastersuperadmin"
    | "owner"
    | "manager"
    | "waiter"
    | "kitchen"
    | "cashier"
    | "customer"
    | "gameuser";
  businessId?: { _id: string; name?: string };
  permissions: string[];
  position?: string;
  salary?: number;
  hireDate?: string;
  isActive?: boolean;
  isOnline?: boolean;
  emailNotifications?: boolean;
  smsNotifications?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const getAccessToken = (): string | null =>
  localStorage.getItem(ACCESS_TOKEN_KEY);

export const setAccessToken = (token: string): void => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const getUser = (): AuthUser | null => {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as AuthUser) : null;
};

export const setUser = (user: AuthUser): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

/** Persist the JWT + user returned by POST /auth/login. */
export const setSession = ({
  token,
}: {
  token: string;
  user: AuthUser;
}): void => {
  setAccessToken(token);
};

export const removeTokens = (): void => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const isAuthenticated = (): boolean => !!getAccessToken();
