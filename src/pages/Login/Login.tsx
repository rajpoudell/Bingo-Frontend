import {
  ArrowRightOutlined,
  CheckCircleFilled,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { App, Button, Form, Input, Typography } from "antd";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import hero from "../../assets/hero.png";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../lib/axiosInstance";

const { Title, Text } = Typography;

interface LoginFormValues {
  email: string;
  phone: string;
  password: string;
}

interface RegisterFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { message } = App.useApp();

  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  // -----------------------------
  // LOGIN API - UNCHANGED
  // -----------------------------
  const onLogin = async (values: LoginFormValues) => {
    setLoading(true);

    try {
      const { data } = await axiosInstance.post("/auth/login-player", {
        email: values.email,
        phone: values.phone,
        password: values.password,
      });

      console.log("🔑 Login response:", data);
      console.log("🔑 Token:", data.token);

      await login(data.token);

      message.success("Welcome back!");

      navigate("/", { replace: true });
    } catch (error) {
      const msg = axios.isAxiosError(error)
        ? (error.response?.data?.message ?? "Login failed. Please try again.")
        : "Something went wrong. Please try again.";

      message.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // REGISTER API - UNCHANGED
  // -----------------------------
  const onRegister = async (values: RegisterFormValues) => {
    setLoading(true);

    try {
      const { data } = await axiosInstance.post("/auth/register-player", {
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });

      await login(data.token);

      message.success("Account created successfully!");

      navigate("/", { replace: true });
    } catch (error) {
      const msg = axios.isAxiosError(error)
        ? (error.response?.data?.message ??
          "Registration failed. Please try again.")
        : "Something went wrong. Please try again.";

      message.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07111f] text-white">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        {/* =====================================================
            LEFT SIDE - BRAND / HERO
        ===================================================== */}
        <section className="relative hidden overflow-hidden lg:flex">
          {/* Background */}
          <div className="absolute inset-0 bg-[#07111f]" />

          {/* Gradient shapes */}
          <div className="absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[100px]" />

          <div className="absolute -bottom-32 right-0 h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />

          <div className="absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/5 blur-[100px]" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400 text-xl font-black text-[#07111f] shadow-lg shadow-cyan-500/20">
                B
              </div>

              <div>
                <div className="text-xl font-bold tracking-tight">Bingo</div>

                <div className="text-xs uppercase tracking-[0.25em] text-slate-500">
                  Game Arena
                </div>
              </div>
            </div>

            {/* Hero */}
            <div className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center text-center">
              {/* Hero image */}
              <div className="relative mb-10">
                <div className="absolute inset-0 scale-75 rounded-full bg-cyan-400/10 blur-[70px]" />

                <img
                  src={hero}
                  alt="Bingo game"
                  className="relative z-10 w-60 drop-shadow-[0_30px_50px_rgba(0,0,0,0.45)] xl:w-72"
                />
              </div>

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-cyan-300 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                LIVE BINGO EXPERIENCE
              </div>

              <h1 className="text-4xl font-black leading-tight tracking-tight xl:text-5xl">
                Your next
                <span className="block text-cyan-400">winning number</span>
                is waiting.
              </h1>

              <p className="mt-5 max-w-md text-sm leading-7 text-slate-400 xl:text-base">
                Join exciting Bingo games, compete with players, and experience
                every number as it gets called.
              </p>

              {/* Features */}
              <div className="mt-8 grid grid-cols-3 gap-3">
                {["Fast Games", "Live Players", "Big Wins"].map((item) => (
                  <div
                    key={item}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3"
                  >
                    <CheckCircleFilled className="mb-1 text-emerald-400" />

                    <div className="text-xs font-medium text-slate-300">
                      {item}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>© {new Date().getFullYear()} Bingo</span>

              <span>Play. Compete. Win.</span>
            </div>
          </div>
        </section>

        {/* =====================================================
            RIGHT SIDE - AUTH
        ===================================================== */}
        <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8fafc] px-5 py-10 text-slate-900 sm:px-8">
          {/* Mobile background decorations */}
          <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-cyan-400/10 blur-[90px]" />

          <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-emerald-400/10 blur-[90px]" />

          <div className="relative z-10 w-full max-w-md">
            {/* Mobile logo */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#07111f] font-black text-cyan-400">
                B
              </div>

              <div>
                <div className="font-bold text-slate-900">Bingo</div>

                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  Game Arena
                </div>
              </div>
            </div>

            {/* Auth card */}
            <div className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-[0_25px_80px_rgba(15,23,42,0.08)] sm:p-9">
              {/* Header */}
              <div className="mb-8">
                <div className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-cyan-600">
                  {isRegister ? "Get Started" : "Welcome Back"}
                </div>

                <Title
                  level={2}
                  className="!mb-2 !text-[30px] !font-bold !tracking-tight !text-slate-900"
                >
                  {isRegister ? "Create your account" : "Ready to play?"}
                </Title>

                <Text className="!text-sm !text-slate-500">
                  {isRegister
                    ? "Create your account and join the Bingo arena."
                    : "Sign in to continue your Bingo journey."}
                </Text>
              </div>

              {/* ================= LOGIN ================= */}
              {!isRegister && (
                <Form<LoginFormValues>
                  layout="vertical"
                  onFinish={onLogin}
                  disabled={loading}
                  requiredMark={false}
                  size="large"
                >
                  <Form.Item
                    name="email"
                    label={
                      <span className="font-medium text-slate-700">
                        Email address
                      </span>
                    }
                    rules={[
                      {
                        required: true,
                        message: "Email is required",
                      },
                      {
                        type: "email",
                        message: "Enter a valid email",
                      },
                    ]}
                  >
                    <Input
                      prefix={<MailOutlined className="mr-1 text-slate-400" />}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="!h-12 !rounded-xl !border-slate-200 hover:!border-cyan-400 focus:!border-cyan-500"
                    />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    label={
                      <span className="font-medium text-slate-700">
                        Password
                      </span>
                    }
                    rules={[
                      {
                        required: true,
                        message: "Password is required",
                      },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined className="mr-1 text-slate-400" />}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="!h-12 !rounded-xl !border-slate-200 hover:!border-cyan-400 focus:!border-cyan-500"
                    />
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                    icon={!loading && <ArrowRightOutlined />}
                    iconPosition="end"
                    className="!mt-3 !h-12 !rounded-xl !border-0 !bg-[#07111f] !font-semibold !shadow-lg !shadow-slate-900/10 hover:!bg-cyan-600"
                  >
                    Sign in
                  </Button>
                </Form>
              )}

              {/* ================= REGISTER ================= */}
              {isRegister && (
                <Form<RegisterFormValues>
                  layout="vertical"
                  onFinish={onRegister}
                  disabled={loading}
                  requiredMark={false}
                  size="large"
                >
                  <Form.Item
                    name="name"
                    label={
                      <span className="font-medium text-slate-700">
                        Full name
                      </span>
                    }
                    rules={[
                      {
                        required: true,
                        message: "Name is required",
                      },
                    ]}
                  >
                    <Input
                      prefix={<UserOutlined className="mr-1 text-slate-400" />}
                      placeholder="Your name"
                      autoComplete="name"
                      className="!h-12 !rounded-xl !border-slate-200"
                    />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    label={
                      <span className="font-medium text-slate-700">
                        Email address
                      </span>
                    }
                    rules={[
                      {
                        required: true,
                        message: "Email is required",
                      },
                      {
                        type: "email",
                        message: "Enter a valid email",
                      },
                    ]}
                  >
                    <Input
                      prefix={<MailOutlined className="mr-1 text-slate-400" />}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="!h-12 !rounded-xl !border-slate-200"
                    />
                  </Form.Item>

                  <Form.Item
                    name="phone"
                    label={
                      <span className="font-medium text-slate-700">
                        Phone number
                      </span>
                    }
                    rules={[
                      {
                        required: true,
                        message: "Phone number is required",
                      },
                    ]}
                  >
                    <Input
                      prefix={<PhoneOutlined className="mr-1 text-slate-400" />}
                      placeholder="98XXXXXXXX"
                      autoComplete="tel"
                      className="!h-12 !rounded-xl !border-slate-200"
                    />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    label={
                      <span className="font-medium text-slate-700">
                        Password
                      </span>
                    }
                    rules={[
                      {
                        required: true,
                        message: "Password is required",
                      },
                      {
                        min: 6,
                        message: "Password must be at least 6 characters",
                      },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined className="mr-1 text-slate-400" />}
                      placeholder="Create a password"
                      autoComplete="new-password"
                      className="!h-12 !rounded-xl !border-slate-200"
                    />
                  </Form.Item>

                  <Form.Item
                    name="confirmPassword"
                    label={
                      <span className="font-medium text-slate-700">
                        Confirm password
                      </span>
                    }
                    dependencies={["password"]}
                    rules={[
                      {
                        required: true,
                        message: "Please confirm your password",
                      },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue("password") === value) {
                            return Promise.resolve();
                          }

                          return Promise.reject(
                            new Error("Passwords do not match"),
                          );
                        },
                      }),
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined className="mr-1 text-slate-400" />}
                      placeholder="Repeat your password"
                      autoComplete="new-password"
                      className="!h-12 !rounded-xl !border-slate-200"
                    />
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                    icon={!loading && <ArrowRightOutlined />}
                    iconPosition="end"
                    className="!mt-3 !h-12 !rounded-xl !border-0 !bg-[#07111f] !font-semibold hover:!bg-emerald-600"
                  >
                    Create Account
                  </Button>
                </Form>
              )}

              {/* Switch */}
              <div className="mt-7 border-t border-slate-100 pt-6 text-center">
                <Text className="!text-sm !text-slate-500">
                  {isRegister
                    ? "Already have an account?"
                    : "Don't have an account?"}
                </Text>

                <button
                  type="button"
                  onClick={() => setIsRegister((prev) => !prev)}
                  className="ml-1 text-sm font-bold text-cyan-600 transition-colors hover:text-cyan-700"
                >
                  {isRegister ? "Sign in" : "Create account"}
                </button>
              </div>
            </div>

            {/* Bottom text */}
            <p className="mt-6 text-center text-xs text-slate-400">
              Secure authentication · Fast gameplay · Real-time Bingo
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;
