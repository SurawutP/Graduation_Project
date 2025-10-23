import { useNavigate, useLocation } from "react-router-dom";
import { Activity, LogOut, User } from "lucide-react";

function Navbar({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  // path ปัจจุบัน เช่น "/map", "/history"
  const currentPath = location.pathname;

  return (
    <nav className="w-full fixed top-0 left-0 z-50 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 shadow-2xl border-b border-gray-700">
      <div className="max-w-[1920px] mx-auto px-8">
        <div className="w-full px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-3">
          {/* โลโก้ */}
          <div className="flex items-center gap-4">
            <div className="bg-red-600 p-3 rounded-lg shadow-md">
              <Activity className="text-white" size={32} />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-white tracking-wide">
                PM2.5 Dispersion Model
              </h1>
              <p className="text-xs text-gray-400 hidden lg:block">
                ระบบจำลองการแพร่กระจายของฝุ่นละอองแบบเรียลไทม์
              </p>
            </div>
          </div>

          {/* เมนู */}
          <div className="flex items-center gap-2">
            {/* ปุ่ม: แผนที่ */}
            <button
              onClick={() => navigate("/map")}
              className={`px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                currentPath === "/map"
                  ? "bg-gray-700 text-white"
                  : "text-gray-300 hover:text-white hover:bg-gray-700"
              }`}
            >
              แผนที่
            </button>

            {/* ปุ่ม: ประวัติการจุดเผา */}
            <button
              onClick={() => navigate("/history")}
              className={`px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                currentPath === "/history"
                  ? "bg-gray-700 text-white"
                  : "text-gray-300 hover:text-white hover:bg-gray-700"
              }`}
            >
              ประวัติการจุดเผา
            </button>

            {/* ปุ่ม: โปรไฟล์ */}
            <button
              onClick={() => navigate("/profile")}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                currentPath === "/profile"
                  ? "bg-gray-700 text-white"
                  : "text-gray-300 hover:text-white hover:bg-gray-700"
              }`}
            >
              <User size={18} />
              <span className="hidden md:inline">โปรไฟล์</span>
            </button>

            {/* ปุ่ม: ออกจากระบบ */}
            <button
              onClick={onLogout}
              className="flex items-center gap-2 ml-4 px-6 py-3 bg-red-600 text-white hover:bg-red-700 rounded-lg text-sm font-medium shadow-md transition-all duration-200"
            >
              <LogOut size={18} />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
