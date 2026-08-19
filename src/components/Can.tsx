import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../utils/permission";

interface CanProps {
  /** Allow if the user has one of these roles. */
  role?: Role | Role[];
  /** Allow if the user has this exact permission (e.g. "orders:create"). */
  permission?: string;
  /** Allow if the user has ANY of these permissions. */
  anyPermission?: string[];
  /** Rendered when allowed. */
  children: ReactNode;
  /** Rendered when NOT allowed (defaults to nothing). */
  fallback?: ReactNode;
}

/**
 * Declarative show/hide gate, reading the current user from AuthContext.
 *
 *   <Can role={["owner", "manager"]}>...</Can>
 *   <Can permission="orders:create"><Button>New order</Button></Can>
 *
 * When multiple props are given, ALL must pass. With no props, always renders.
 */
const Can = ({
  role,
  permission,
  anyPermission,
  children,
  fallback = null,
}: CanProps) => {
  const { hasRole, hasPermission, hasAnyPermission } = useAuth();

  let allowed = true;
  if (role) allowed = allowed && hasRole(role);
  if (permission) allowed = allowed && hasPermission(permission);
  if (anyPermission) allowed = allowed && hasAnyPermission(anyPermission);

  return <>{allowed ? children : fallback}</>;
};

export default Can;
