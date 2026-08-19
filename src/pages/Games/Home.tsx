import {
  LogoutOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Button, Card, Input, message, Modal, Typography } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../lib/axiosInstance";

const { Title, Text } = Typography;

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [gameCode, setGameCode] = useState("");

  const handleCreateGame = async () => {
    try {
      const response = await axiosInstance.post("/games");

      console.log("Created game:", response);

      message.success("Game created successfully");

      // We'll navigate to lobby here
      navigate(`/games/${response?.data?.data?.game?._id}`);
    } catch (error: any) {
      console.error("Create game error:", error);

      message.error(error?.response?.data?.message || "Failed to create game");
    }
  };

  const handleJoinGame = async () => {
    if (gameCode.length !== 6) return;

    try {
      const response = await axiosInstance.post("/games/join", {
        gameCode,
      });

      const gameData = response.data.data;

      message.success("Joined game successfully!");

      setJoinModalOpen(false);
      setGameCode("");

      navigate(`/games/${gameData.game._id}`);
    } catch (error: any) {
      console.error("Join game error:", error);

      message.error(error?.response?.data?.message || "Failed to join game");
    }
  };

  const handleLogout = () => {
    // Use your existing logout method here
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div>
            <h1 className="text-xl font-bold text-violet-700">Bingo</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 sm:flex">
              <UserOutlined className="text-gray-400" />

              <div>
                <p className="text-sm font-medium text-gray-800">
                  {user?.name || "Player"}
                </p>

                <p className="text-xs text-gray-400">Player</p>
              </div>
            </div>

            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={handleLogout}
            >
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Welcome */}
        <div className="mb-10">
          <Text className="text-gray-500">Welcome back</Text>

          <Title level={2} className="!mb-2 !mt-1">
            {user?.name || "Player"} 👋
          </Title>

          <Text type="secondary">Ready to play Bingo?</Text>
        </div>

        {/* Actions */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Create Game */}
          <Card
            className="cursor-pointer overflow-hidden border-0 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
            styles={{
              body: {
                padding: 0,
              },
            }}
            onClick={handleCreateGame}
          >
            <div className="bg-gradient-to-br from-violet-600 to-violet-800 p-8 text-white">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                <PlusOutlined className="text-2xl" />
              </div>

              <h2 className="text-2xl font-bold">Create Game</h2>

              <p className="mt-2 text-violet-100">
                Create a new Bingo game and invite another player.
              </p>

              <div className="mt-8 flex items-center gap-2 text-sm font-medium">
                Create a game
                <PlayCircleOutlined />
              </div>
            </div>
          </Card>

          {/* Join Game */}
          <Card
            className="cursor-pointer border-0 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
            onClick={() => setJoinModalOpen(true)}
          >
            <div className="p-8">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50">
                <TeamOutlined className="text-2xl text-violet-600" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900">Join Game</h2>

              <p className="mt-2 text-gray-500">
                Enter a game code to join another player's Bingo game.
              </p>

              <div className="mt-8 text-sm font-medium text-violet-600">
                Join with game code →
              </div>
            </div>
          </Card>
        </div>

        {/* How to Play */}
        <section className="mt-12">
          <Title level={4}>How to play</Title>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Card className="border-0 shadow-sm">
              <div className="text-2xl font-bold text-violet-600">01</div>

              <h3 className="mt-3 font-semibold">Create or Join</h3>

              <p className="mt-1 text-sm text-gray-500">
                Create a game or enter a friend's game code.
              </p>
            </Card>

            <Card className="border-0 shadow-sm">
              <div className="text-2xl font-bold text-violet-600">02</div>

              <h3 className="mt-3 font-semibold">Get Your Card</h3>

              <p className="mt-1 text-sm text-gray-500">
                You'll receive a random 5×5 Bingo card.
              </p>
            </Card>

            <Card className="border-0 shadow-sm">
              <div className="text-2xl font-bold text-violet-600">03</div>

              <h3 className="mt-3 font-semibold">Get Bingo</h3>

              <p className="mt-1 text-sm text-gray-500">
                Mark your numbers and complete a winning line.
              </p>
            </Card>
          </div>
        </section>
      </main>

      {/* Join Modal */}
      <Modal
        title="Join Bingo Game"
        open={joinModalOpen}
        onCancel={() => setJoinModalOpen(false)}
        footer={null}
        centered
      >
        <div className="py-4">
          <Text type="secondary">
            Enter the 6-character game code shared by the host.
          </Text>

          <Input
            size="large"
            className="mt-5 uppercase"
            placeholder="Example: B7K9P2"
            maxLength={6}
            value={gameCode}
            onChange={(e) => setGameCode(e.target.value.toUpperCase())}
          />

          <Button
            type="primary"
            size="large"
            block
            className="mt-4"
            disabled={gameCode.length !== 6}
            onClick={handleJoinGame}
          >
            Join Game
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default Home;
