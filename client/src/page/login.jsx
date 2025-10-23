"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import authService from "../services/authService";
import "./index.css";

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerData, setRegisterData] = useState({
    fullname: "",
    username: "",
    password: "",
    email: "",
  });
  const [registerError, setRegisterError] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!username || !password) {
      setError("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await authService.login({ username, password });
      console.log(response);
      onLogin(true);
      toast.success("เข้าสู่ระบบสำเร็จ!");
      navigate("/map");
    } catch (error) {
      console.error("Login error:", error);
      setError(error.message || "การเข้าสู่ระบบล้มเหลว กรุณาลองใหม่");
      toast.error("การเข้าสู่ระบบล้มเหลว");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (
      !registerData.fullname ||
      !registerData.username ||
      !registerData.email ||
      !registerData.password
    ) {
      setRegisterError("กรุณากรอกข้อมูลให้ครบทุกช่อง");
      return;
    }

    setRegisterLoading(true);
    setRegisterError("");

    try {
      const response = await authService.register({
        fullname: registerData.fullname,
        username: registerData.username,
        email: registerData.email,
        password: registerData.password,
      });

      toast.success(response?.message || "สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ");
      setIsRegistering(false);
      setRegisterData({ fullname: "", username: "", email: "", password: "" });
    } catch (error) {
      console.error("Registration error:", error.response?.data || error);
      let backendMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "การสมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่";
      if (backendMessage.includes("Duplicate entry")) {
        backendMessage = "ข้อมูลนี้มีอยู่ในระบบแล้ว";
      }
      setRegisterError(backendMessage);
      toast.error(backendMessage, {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "colored",
      });
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleGuestAccess = () => {
    navigate("/user");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-slate-400/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md">
        <div className="glass-card rounded-3xl shadow-2xl shadow-slate-900/10 p-8 backdrop-blur-xl bg-white/80 border border-white/20 animate-fade-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 mb-4 shadow-lg shadow-blue-500/30">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-semibold text-slate-900 mb-2">
              {isRegistering ? "สมัครสมาชิก" : "ยินดีต้อนรับ"}
            </h1>
            <p className="text-slate-600 text-sm">
              {isRegistering
                ? "สร้างบัญชีสำหรับเจ้าหน้าที่"
                : "เข้าสู่ระบบสำหรับเจ้าหน้าที่"}
            </p>
          </div>

          {!isRegistering ? (
            <>
              <div className="space-y-5 mb-6">
                <div className="relative">
                  <input
                    id="username"
                    type="text"
                    placeholder=" "
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="peer w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-transparent"
                  />
                  <label
                    htmlFor="username"
                    className="absolute left-4 -top-2.5 bg-white px-2 text-sm text-slate-600 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-slate-400 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600"
                  >
                    ชื่อผู้ใช้
                  </label>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    type="password"
                    placeholder=" "
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="peer w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-transparent"
                  />
                  <label
                    htmlFor="password"
                    className="absolute left-4 -top-2.5 bg-white px-2 text-sm text-slate-600 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-slate-400 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600"
                  >
                    รหัสผ่าน
                  </label>
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm animate-fade-in">
                  {error}
                </div>
              )}

              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium py-3.5 rounded-xl hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    กำลังเข้าสู่ระบบ...
                  </span>
                ) : (
                  "เข้าสู่ระบบ"
                )}
              </button>

              <p className="mt-6 text-center text-sm text-slate-600">
                ยังไม่มีบัญชี?{" "}
                <button
                  onClick={() => setIsRegistering(true)}
                  className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                  สมัครสมาชิก
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="space-y-5 mb-6">
                <div className="relative">
                  <input
                    id="reg-fullname"
                    type="text"
                    placeholder=" "
                    value={registerData.fullname}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        fullname: e.target.value,
                      })
                    }
                    className="peer w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-transparent"
                  />
                  <label
                    htmlFor="reg-fullname"
                    className="absolute left-4 -top-2.5 bg-white px-2 text-sm text-slate-600 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-slate-400 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600"
                  >
                    ชื่อ-นามสกุล
                  </label>
                </div>
                <div className="relative">
                  <input
                    id="reg-username"
                    type="text"
                    placeholder=" "
                    value={registerData.username}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        username: e.target.value,
                      })
                    }
                    className="peer w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-transparent"
                  />
                  <label
                    htmlFor="reg-username"
                    className="absolute left-4 -top-2.5 bg-white px-2 text-sm text-slate-600 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-slate-400 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600"
                  >
                    ชื่อผู้ใช้
                  </label>
                </div>

                <div className="relative">
                  <input
                    id="reg-email"
                    type="email"
                    placeholder=" "
                    value={registerData.email}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        email: e.target.value,
                      })
                    }
                    className="peer w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-transparent"
                  />
                  <label
                    htmlFor="reg-email"
                    className="absolute left-4 -top-2.5 bg-white px-2 text-sm text-slate-600 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-slate-400 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600"
                  >
                    อีเมล
                  </label>
                </div>

                <div className="relative">
                  <input
                    id="reg-password"
                    type="password"
                    placeholder=" "
                    value={registerData.password}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        password: e.target.value,
                      })
                    }
                    className="peer w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-transparent"
                  />
                  <label
                    htmlFor="reg-password"
                    className="absolute left-4 -top-2.5 bg-white px-2 text-sm text-slate-600 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-slate-400 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600"
                  >
                    รหัสผ่าน
                  </label>
                  <span className="text-red-500 text-xs font-normal">
                    (ต้องมีอย่างน้อย 6 ตัวอักษร)
                  </span>
                </div>
              </div>

              {registerError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm animate-fade-in">
                  {registerError}
                </div>
              )}

              <button
                onClick={handleRegister}
                disabled={registerLoading}
                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium py-3.5 rounded-xl hover:from-emerald-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:-translate-y-0.5"
              >
                {registerLoading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    กำลังสมัครสมาชิก...
                  </span>
                ) : (
                  "สมัครสมาชิก"
                )}
              </button>

              <p className="mt-6 text-center text-sm text-slate-600">
                มีบัญชีแล้ว?{" "}
                <button
                  onClick={() => setIsRegistering(false)}
                  className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                  เข้าสู่ระบบ
                </button>
              </p>
            </>
          )}

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-slate-500">หรือ</span>
            </div>
          </div>

          <button
            onClick={handleGuestAccess}
            className="w-full bg-slate-100 text-slate-700 font-medium py-3.5 rounded-xl hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 transition-all duration-200 hover:-translate-y-0.5"
          >
            <span className="flex items-center justify-center">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              เข้าสู่ระบบในฐานะผู้ใช้ทั่วไป
            </span>
          </button>

          <p className="mt-6 text-center text-xs text-slate-500">
            ระบบตรวจวัดคุณภาพอากาศ PM2.5
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
