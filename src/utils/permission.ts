import type { AuthUser } from "./token.service";

/**
 * Frontend mirror of the backend authorization model
 * (backend/src/utils/permission.ts + auth.middleware.ts#requireRole).
 *
 * These are PURE predicates that take the current user (from AuthContext).
 * They only decide what the UI shows — the backend is still the real gatekeeper.
 */

export type Role = AuthUser["role"];

/** Permission strings match the backend: `resource:action` (e.g. "orders:create"). */
export const PERMISSIONS = {
  ORDERS: {
    CREATE: "orders:create",
    READ: "orders:read",
    UPDATE: "orders:update",
    DELETE: "orders:delete",
  },
  TABLES: {
    CREATE: "tables:create",
    READ: "tables:read",
    UPDATE: "tables:update",
    DELETE: "tables:delete",
    MANAGE: "table:manage",
  },
  MENU: {
    CREATE: "menu:create",
    READ: "menu:read",
    UPDATE: "menu:update",
    DELETE: "menu:delete",
    MANAGE: "menu:manage",
  },
  USERS: {
    CREATE: "users:create",
    READ: "users:read",
    UPDATE: "users:update",
    MANAGE: "users:manage",
  },
  KITCHEN: {
    VIEW: "kitchen:view",
    UPDATE: "kitchen:update",
    COMPLETE: "kitchen:complete",
  },
  REPORTS: { VIEW: "reports:view", EXPORT: "reports:export" },
  SETTINGS: { READ: "settings:read", UPDATE: "settings:update" },
} as const;

/** Like backend `requireRole([...])` — true if the user has one of the roles. */
export const userHasRole = (
  user: AuthUser | null,
  roles: Role | Role[],
): boolean => {
  if (!user) return false;
  const allowed = Array.isArray(roles) ? roles : [roles];
  return allowed.includes(user.role);
};

/** Like backend User.hasPermission — superadmin and `*` bypass, else exact match. */
export const userHasPermission = (
  user: AuthUser | null,
  permission: string,
): boolean => {
  if (!user) return false;
  if (user.role === "mastersuperadmin") return true;
  if (user.permissions?.includes("*")) return true;
  return user.permissions?.includes(permission) ?? false;
};

/** True if the user has at least one of the given permissions. */
export const userHasAnyPermission = (
  user: AuthUser | null,
  permissions: string[],
): boolean => permissions.some((p) => userHasPermission(user, p));
