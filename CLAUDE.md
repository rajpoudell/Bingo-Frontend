# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

DineDash frontend — React + Vite client for the multi-tenant restaurant ordering platform whose API lives in the sibling `../backend` (see `backend/CLAUDE.md` for the API/domain model). As of now this is essentially an unbuilt scaffold: `App.tsx` renders a placeholder (`hii`), there is one stub page (`src/pages/Login/Login.tsx`, just `<div>Login</div>`), and there is no routing, API client, auth/state management, or styling system wired up yet despite the relevant packages already being installed.

## Commands

```bash
npm run dev       # vite dev server on port 3000 (see vite.config.ts: server.port)
npm run build      # tsc -b && vite build — type-checks via project references then bundles
npm run lint        # eslint .
npm run preview    # vite preview (serves the production build)
```

No test framework is configured.

## Stack

- React 19 + react-dom 19, Vite 8 (`@vitejs/plugin-react`)
- TypeScript with project references: root `tsconfig.json` points at `tsconfig.app.json` (src, bundler resolution, `noUnusedLocals`/`noUnusedParameters`/`noFallthroughCasesInSwitch` enabled — keep code clean of unused vars) and `tsconfig.node.json` (covers `vite.config.ts`, Node module resolution)
- Tailwind CSS v4 via `@tailwindcss/vite` plugin — `src/index.css` is just `@import "tailwindcss";`, no custom theme/config file yet
- `antd` (v6) + `@ant-design/icons` are installed but not yet imported anywhere — expect this to be the component library going forward
- `react-router-dom` v7 is installed but not yet wired up — there is no router/`<Routes>` setup yet; `App.tsx` doesn't render `Login` or anything else
- ESLint flat config (`eslint.config.js`): `js.configs.recommended` + `tseslint.configs.recommended` + `eslint-plugin-react-hooks` (flat recommended) + `eslint-plugin-react-refresh` (vite preset). `dist/` is ignored.

## Backend integration contract

There is no API client/fetch wrapper yet. When building one, the relevant backend facts (full detail in `backend/CLAUDE.md`) are:

- Base path: `/api/v1`, default port `5000` (backend's `PORT` env, separate from this app's port 3000)
- Auth: JWT bearer token (`Authorization: Bearer <token>`) obtained from `POST /api/v1/auth/login`; decoded payload shape is `{ userId, email, role, businessId, permissions }`
- Roles to design UI/permissions around: `mastersuperadmin`, `owner`, `manager`, `waiter`, `kitchen`, `cashier`, `customer`
- List/search endpoints share query conventions: `pagination_page`, `pagination_limit`, `search`, `sortBy`, `noLimit`, `select` (see `reusableMongoose` in the backend)
- Real-time updates are via Socket.IO — client must emit `join_business` with `{ businessId, role, userId }` after connecting to receive room-scoped events (`order_created`, `order_updated`, `order_status_changed`, `order_ready`, `kot_created`, `table_status_changed`, `payment_recorded`, etc.)
- Response envelope (when backend uses `apiResponse`, not all controllers do consistently): `{ status: "success"|"failed", message, data, total_records?, errors?, errorType? }`

## Notes for future work

- `src/pages/Login/` establishes a `pages/<PageName>/<PageName>.tsx` folder convention — likely intended to be followed for new pages.
- `src/assets/` currently only has leftover Vite/React template assets (`react.svg`, `vite.svg`) plus one real asset (`hero.png`) — clean up template leftovers when no longer needed.
- `public/` has `favicon.svg` and `icons.svg` (referenced/usable as static assets, served from `/`).
