import { useNavigate } from "react-router-dom";
import { Activity, LogOut } from "lucide-react";

function Navbar({ onLogout }) {
  const navigate = useNavigate();

  // 👉 ฟังก์ชันเมื่อกด "ประวัติการจุดเผา"
  const onHistoryClick = () => {
    navigate("/history");
  };

  return (
    <nav className="max-w-7xl mx-auto mb-8">
      <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          {/* ----------------------------- */}
          {/* ส่วนหัวด้านซ้าย (โลโก้ + ชื่อระบบ) */}
          {/* ----------------------------- */}
          <div className="flex items-center gap-4">
            <div className="bg-blue-500 p-3 rounded-xl">
              <Activity className="text-white" size={32} />
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                แบบจำลองการแพร่กระจายของฝุ่น PM2.5
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                ระบบจำลองการกระจายตัวของฝุ่นละอองขนาดเล็กแบบเรียลไทม์
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            {/* ปุ่ม: ประวัติการจุดเผา */}
            <button
              onClick={onHistoryClick}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-5 py-2.5 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200"
            >
              <span>ประวัติการจุดเผา</span>
            </button>

            {/* ปุ่ม: ออกจากระบบ */}
            <button
              onClick={onLogout}
              className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white px-5 py-2.5 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200"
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
