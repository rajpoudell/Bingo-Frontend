import { App as AntdApp } from "antd";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";
import DashboardLayout from "./layouts/DashboardLayout";
import GameLobby from "./pages/Games/GameLobby";
import Home from "./pages/Games/Home";
import JoinByLink from "./pages/Games/JoinByLink";

import Login from "./pages/Login/Login";
import Profile from "./pages/Profile/Profile";

import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <AntdApp>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/join/:gameCode" element={<JoinByLink />} />

            {/* Protected app — everything renders inside the dashboard shell */}
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Home />} />
              <Route path="/games/:gameId" element={<GameLobby />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </AntdApp>
  );
}

export default App;
