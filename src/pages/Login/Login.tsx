import {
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
    <div className="min-h-screen w-full flex bg-white">
      {/* Left Brand Panel */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-600 via-violet-700 to-violet-900 p-12 text-white">
        <div className="z-10 text-2xl font-bold tracking-tight">Bingo</div>

        <div className="z-10 flex flex-1 flex-col items-center justify-center">
          <img src={hero} alt="Bingo" className="w-64 drop-shadow-2xl" />

          <h2 className="mt-10 text-center text-3xl font-semibold leading-snug">
            Play Bingo.
            <br />
            Have Fun.
            <br />
            Win Big.
          </h2>

          <p className="mt-4 max-w-sm text-center text-violet-100/80">
            Join exciting Bingo games, compete with other players and enjoy the
            thrill of every number.
          </p>
        </div>

        <div className="z-10 text-sm text-violet-200/70">
          © {new Date().getFullYear()} Bingo. All rights reserved.
        </div>

        {/* Decorative glows */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-fuchsia-400/20 blur-3xl" />
      </div>

      {/* Right Form Panel */}
      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          {/* Mobile Logo */}
          <div className="mb-8 lg:hidden">
            <div className="text-2xl font-bold text-violet-700">Bingo</div>
          </div>

          {/* Header */}
          <div className="mb-8">
            <Title level={2} className="!mb-1 !text-gray-900">
              {isRegister ? "Create your account" : "Welcome back"}
            </Title>

            <Text type="secondary">
              {isRegister
                ? "Register to start playing Bingo"
                : "Sign in to continue playing Bingo"}
            </Text>
          </div>

          {/* LOGIN */}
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
                label="Email"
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
                  prefix={<MailOutlined className="text-gray-400" />}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="Password"
                rules={[
                  {
                    required: true,
                    message: "Password is required",
                  },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined className="text-gray-400" />}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </Form.Item>

              <Form.Item className="!mb-0 !mt-6">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                >
                  Sign in
                </Button>
              </Form.Item>
            </Form>
          )}

          {/* REGISTER */}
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
                label="Full Name"
                rules={[
                  {
                    required: true,
                    message: "Name is required",
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined className="text-gray-400" />}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </Form.Item>

              <Form.Item
                name="email"
                label="Email"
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
                  prefix={<MailOutlined className="text-gray-400" />}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </Form.Item>

              <Form.Item
                name="phone"
                label="Phone"
                rules={[
                  {
                    required: true,
                    message: "Phone number is required",
                  },
                ]}
              >
                <Input
                  prefix={<PhoneOutlined className="text-gray-400" />}
                  placeholder="98XXXXXXXX"
                  autoComplete="tel"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="Password"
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
                  prefix={<LockOutlined className="text-gray-400" />}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="Confirm Password"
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
                  prefix={<LockOutlined className="text-gray-400" />}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item className="!mb-0 !mt-6">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                >
                  Create Account
                </Button>
              </Form.Item>
            </Form>
          )}

          {/* Switch Login / Register */}
          <div className="mt-6 text-center">
            <Text type="secondary">
              {isRegister
                ? "Already have an account?"
                : "Don't have an account?"}
            </Text>

            <button
              type="button"
              onClick={() => setIsRegister((prev) => !prev)}
              className="ml-1 font-medium text-violet-600 hover:text-violet-700"
            >
              {isRegister ? "Sign in" : "Create account"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
