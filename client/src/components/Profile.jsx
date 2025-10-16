// src/components/Profile.jsx
import React, { useState, useEffect } from "react";
import { User, LogOut, Edit3, Save } from "lucide-react";
import { toast } from "react-toastify";
import axios from "axios";
import authService from "../services/authService";
import Navbar from "../components/navbar";

function Profile({ onLogout }) {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    id: "",
    fullname: "",
    username: "",
    email: "",
  });

  // ✅ โหลดข้อมูลเจ้าหน้าที่ที่ล็อกอินอยู่
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = authService.getToken();
        if (!token) {
          toast.error("ไม่พบข้อมูลผู้ใช้ โปรดเข้าสู่ระบบใหม่");
          onLogout();
          return;
        }

        // 🔹 ดึงข้อมูลจาก API ด้วย token (ต้องให้ backend คืนข้อมูล user จาก token)
        const res = await axios.get("http://localhost:3001/api/auth/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const user = res.data?.data || res.data;

        setProfile({
          id: user.id,
          fullname: user.fullname,
          username: user.username,
          email: user.email,
        });

        localStorage.setItem("user", JSON.stringify(user));
      } catch (err) {
        console.error(err);
        toast.error("โหลดข้อมูลโปรไฟล์ไม่สำเร็จ");
      }
    };

    fetchProfile();
  }, [onLogout]);

  // ✅ ฟังก์ชันแก้ไขข้อมูลใน state
  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  // ✅ บันทึกข้อมูลไปยัง API
  const handleSave = async () => {
    try {
      const token = authService.getToken();
      const res = await axios.put(
        "http://localhost:3001/api/auth/profile",
        {
          fullname: profile.fullname,
          email: profile.email,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 200) {
        toast.success("บันทึกข้อมูลโปรไฟล์สำเร็จ ✅");
        const updatedUser = res.data.data; // ข้อมูล officer ที่ backend ส่งกลับ
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setProfile(updatedUser);
        setIsEditing(false);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "ไม่สามารถบันทึกข้อมูลได้");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navbar */}
      <Navbar onLogout={onLogout} />

      <div className="max-w-3xl mx-auto pt-24 p-6">
        <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-100 text-blue-600 p-4 rounded-full">
              <User size={36} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">
              ข้อมูลโปรไฟล์เจ้าหน้าที่
            </h2>
          </div>

          {/* ฟอร์มโปรไฟล์ */}
          <div className="space-y-4">
            <ProfileField
              label="ชื่อ-นามสกุล"
              value={profile.fullname}
              editable={isEditing}
              onChange={(v) => handleChange("fullname", v)}
            />
            <ProfileField
              label="ชื่อผู้ใช้"
              value={profile.username}
              editable={false}
            />
            <ProfileField
              label="อีเมล"
              value={profile.email}
              editable={isEditing}
              onChange={(v) => handleChange("email", v)}
            />
          </div>

          {/* ปุ่มจัดการ */}
          <div className="flex justify-end gap-3 mt-8">
            {isEditing ? (
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
              >
                <Save size={18} /> บันทึก
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                <Edit3 size={18} /> แก้ไข
              </button>
            )}

            <button
              onClick={onLogout}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
            >
              <LogOut size={18} /> ออกจากระบบ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 🔹 Component input field
function ProfileField({ label, value, editable, onChange }) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <input
        value={value || ""}
        disabled={!editable}
        onChange={(e) => onChange && onChange(e.target.value)}
        className={`w-full rounded-lg border px-3 py-2.5 ${
          editable
            ? "border-blue-400 focus:ring-2 focus:ring-blue-500"
            : "border-gray-300 bg-gray-100"
        }`}
      />
    </div>
  );
}

export default Profile;
