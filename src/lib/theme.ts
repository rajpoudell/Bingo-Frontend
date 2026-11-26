import { theme as antdTheme, type ThemeConfig } from "antd";

/**
 * Central Ant Design theme. Brand accent is violet to match the hero art.
 * Keep these tokens in sync with the Tailwind classes used across the app
 * (violet-600 = #7c3aed).
 */
export const BRAND = {
  primary: "#7c3aed",
  primaryHover: "#6d28d9",
  primaryDark: "#4c1d95",
} as const;

/**
 * Dark theme for the in-game shell (navbar, home, lobby). Applied by a nested
 * ConfigProvider in DashboardLayout, so the login page keeps `theme`.
 * Mirrors the `--color-*` tokens in index.css.
 */
export const GAME = {
  page: "#0e0d12",
  panel: "#16151c",
  raised: "#1e1d26",
  line: "#27252f",
  fg: "#ecebf1",
  muted: "#9c99aa",
  accent: "#ffc53d",
  accentInk: "#241a00",
} as const;

export const gameTheme: ThemeConfig = {
  algorithm: antdTheme.darkAlgorithm,
  token: {
    colorPrimary: GAME.accent,
    colorLink: GAME.accent,
    colorBgBase: GAME.page,
    colorBgContainer: GAME.raised,
    colorBgElevated: GAME.panel,
    colorBorder: "#34323e",
    colorBorderSecondary: GAME.line,
    colorText: GAME.fg,
    colorTextSecondary: GAME.muted,
    borderRadius: 10,
    fontFamily: "Outfit, system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  components: {
    // Dark text on the yellow accent for contrast.
    Button: {
      controlHeight: 44,
      fontWeight: 600,
      primaryColor: GAME.accentInk,
      primaryShadow: "none",
      defaultShadow: "none",
    },
    Input: { controlHeight: 44 },
  },
};

export const theme: ThemeConfig = {
  token: {
    colorPrimary: BRAND.primary,
    colorLink: BRAND.primary,
    borderRadius: 10,
    fontFamily:
      "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
  components: {
    Button: {
      controlHeight: 44,
      fontWeight: 500,
    },
    Input: {
      controlHeight: 44,
    },
  },
};
