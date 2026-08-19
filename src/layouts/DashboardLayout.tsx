import {
  BarChartOutlined,
  BellOutlined,
  CoffeeOutlined,
  DashboardOutlined,
  FireOutlined,
  LogoutOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { PiPicnicTableBold } from "react-icons/pi";

import { MdDinnerDining } from "react-icons/md";

import type { MenuProps } from "antd";
import { Avatar, Badge, Button, Dropdown, Layout, Typography } from "antd";
import { type ReactNode } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../utils/permission";

const { Header, Content } = Layout;
const { Text } = Typography;

interface NavItem {
  key: string;
  icon: ReactNode;
  label: string;
  /** If omitted, the item is visible to every role. */
  roles?: Role[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Main",
    items: [
      { key: "/", icon: <DashboardOutlined />, label: "Bingo " },
      { key: "/orders", icon: <ShoppingCartOutlined />, label: "Orders" },
      {
        key: "/item-categories",
        icon: <MdDinnerDining />,
        label: "Categories",
      },
      { key: "/tables", icon: <PiPicnicTableBold />, label: "Tables" },
      { key: "/menu", icon: <CoffeeOutlined />, label: "Menu" },
      { key: "/kitchen", icon: <FireOutlined />, label: "Kitchen" },
    ],
  },
  {
    title: "Management",
    items: [
      {
        key: "/staff",
        icon: <TeamOutlined />,
        label: "Staff",
        roles: ["mastersuperadmin", "owner", "manager"],
      },
      {
        key: "/reports",
        icon: <BarChartOutlined />,
        label: "Reports",
        roles: ["mastersuperadmin", "owner", "manager", "cashier"],
      },
      {
        key: "/settings",
        icon: <SettingOutlined />,
        label: "Settings",
        roles: ["mastersuperadmin", "owner"],
      },
    ],
  },
];

const ALL_ITEMS = NAV_SECTIONS.flatMap((s) => s.items);

const ROLE_LABEL: Record<Role, string> = {
  mastersuperadmin: "Super Admin",
  owner: "Owner",
  manager: "Manager",
  waiter: "Waiter",
  kitchen: "Kitchen",
  cashier: "Cashier",
  customer: "Customer",
  gameuser: "gameuser",
};

const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  // Highlight the deepest matching nav entry (so /orders/123 still lights Orders).
  const selectedKey =
    ALL_ITEMS.map((i) => i.key)
      .filter((key) => key !== "/" && location.pathname.startsWith(key))
      .sort((a, b) => b.length - a.length)[0] ?? "/";

  const pageTitle =
    ALL_ITEMS.find((i) => i.key === selectedKey)?.label ?? "Player";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const userMenu: MenuProps = {
    items: [
      {
        key: "divider",
        type: "divider",
      },
      {
        key: "profile",
        icon: <UserOutlined />,
        label: "Profile",
        onClick: () => navigate("/profile"),
      },
      { type: "divider" },
      {
        key: "logout",
        icon: <LogoutOutlined />,
        label: "Log out",
        danger: true,
      },
    ],
    onClick: ({ key }) => {
      if (key === "logout") handleLogout();
    },
  };

  const initials = (user?.name ?? "U")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Layout className="min-h-screen">
      <Layout>
        <Header className="bg-white! px-4 flex items-center justify-between border-b border-gray-200">
          <div className="flex items-center gap-3">
            <span className="text-base font-semibold text-gray-800">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Badge count={0} size="small">
              <Button type="text" icon={<BellOutlined />} />
            </Badge>

            <Dropdown
              menu={userMenu}
              trigger={["click"]}
              placement="bottomRight"
            >
              <button className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 hover:bg-gray-100">
                <Avatar className="bg-violet-600!">{initials}</Avatar>
                <div className="hidden text-left leading-tight sm:block">
                  <div className="text-sm font-medium text-gray-800">
                    {user?.name ?? "User"}
                  </div>
                  <Text type="secondary" className="text-xs!">
                    {user ? ROLE_LABEL[user.role] : ""}
                  </Text>{" "}
                  <br />
                </div>
              </button>
            </Dropdown>
          </div>
        </Header>

        <Content className="bg-gray-50 p-4 sm:p-6">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default DashboardLayout;
