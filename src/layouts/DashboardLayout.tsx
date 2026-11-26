import { CopyOutlined, DownOutlined, LogoutOutlined, UserOutlined } from "@ant-design/icons";
import type { MenuProps } from "antd";
import { App as AntdApp, ConfigProvider, Dropdown } from "antd";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import ConnectionStatus from "../components/ConnectionStatus";
import InvitesBell from "../components/InvitesBell";
import RematchNotifier from "../components/RematchNotifier";
import SoundToggle from "../components/SoundToggle";
import Ball from "../components/game/Ball";
import { useAuth } from "../context/AuthContext";
import { GAME, gameTheme } from "../lib/theme";

const Shell = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { message } = AntdApp.useApp();

  const initials = (user?.name ?? "P")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const userMenu: MenuProps = {
    items: [
      {
        key: "who",
        disabled: true,
        label: (
          <div className="py-1">
            <div className="font-semibold text-fg">{user?.name}</div>
            <div className="text-xs text-subtle">{user?.email}</div>
          </div>
        ),
      },
      { type: "divider" },
      { key: "profile", icon: <UserOutlined />, label: "Profile & history" },
      ...(user?.userId
        ? [{ key: "copy-id", icon: <CopyOutlined />, label: `Copy player ID (${user.userId})` }]
        : []),
      { key: "logout", icon: <LogoutOutlined />, label: "Log out", danger: true },
    ],
    onClick: async ({ key }) => {
      if (key === "profile") navigate("/profile");
      if (key === "logout") {
        logout();
        navigate("/login", { replace: true });
      }
      if (key === "copy-id" && user?.userId) {
        await navigator.clipboard.writeText(user.userId);
        message.success("Player ID copied. Friends can search it to invite you.");
      }
    },
  };

  return (
    <div className="font-game min-h-screen bg-ink-950 text-fg">
      <header className="sticky top-0 z-30 border-b border-line bg-ink-950/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5">
              <Ball label="B" size={34} color={GAME.accent} />
              <span className="font-display hidden text-lg tracking-wide text-fg sm:inline">BINGO</span>
            </Link>

            <nav className="flex items-center gap-1 text-sm font-medium">
              {[
                { to: "/", label: "Play", end: true },
                { to: "/profile", label: "Profile", end: false },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-full px-3.5 py-1.5 transition-colors ${
                      isActive ? "bg-ink-800 text-fg" : "text-muted hover:text-fg"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ConnectionStatus />
            <SoundToggle />
            <InvitesBell />
            <RematchNotifier />

            <Dropdown menu={userMenu} trigger={["click"]} placement="bottomRight">
              <button
                type="button"
                className="flex cursor-pointer items-center gap-2.5 rounded-full border border-line py-1 pl-1 pr-3 transition-colors hover:bg-ink-800"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-fg text-xs font-bold text-ink-950">
                  {initials}
                </span>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block max-w-32 truncate text-sm font-semibold text-fg">
                    {user?.name ?? "Player"}
                  </span>
                  <span className="block font-mono text-[11px] text-subtle">
                    {user?.userId ?? "Player"}
                  </span>
                </span>
                <DownOutlined className="text-[10px] text-subtle" />
              </button>
            </Dropdown>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
};

/** Dark game shell. Its own ConfigProvider + App so antd popups (messages,
 *  notifications, popovers) inside it render with the game theme. */
const DashboardLayout = () => (
  <ConfigProvider theme={gameTheme}>
    <AntdApp>
      <Shell />
    </AntdApp>
  </ConfigProvider>
);

export default DashboardLayout;
