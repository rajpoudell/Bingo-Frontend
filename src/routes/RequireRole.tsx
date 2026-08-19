import { Button, Result } from "antd";
import type { ReactNode } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../utils/permission";

/**
 * Page-level guard, mirroring the backend's route `requireRole([...])`.
 * Not logged in -> /login. Logged in but wrong role -> 403 screen.
 * (Assumes it's nested under <ProtectedRoute>, which handles the loading state.)
 */
const RequireRole = ({
  roles,
  children,
}: {
  roles: Role | Role[];
  children: ReactNode;
}) => {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!hasRole(roles)) {
    return (
      <Result
        status="403"
        title="403"
        subTitle="You don't have permission to access this page."
        extra={
          <Button type="primary" onClick={() => navigate("/")}>
            Back to Dashboard
          </Button>
        }
      />
    );
  }

  return <>{children}</>;
};

export default RequireRole;
