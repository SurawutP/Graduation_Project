import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import authService from '../services/authService';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerData, setRegisterData] = useState({ username: '', password: '', email: '' });
  const [registerError, setRegisterError] = useState('');
  const [registerLoading, setRegisterLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!username || !password) {
      setError('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authService.login({ username, password });

      onLogin(true);
      toast.success('เข้าสู่ระบบสำเร็จ!');
      navigate('/officer'); // นำไปสู่หน้า Map.jsx สำหรับเจ้าหน้าที่
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message || 'การเข้าสู่ระบบล้มเหลว กรุณาลองใหม่');
      toast.error('การเข้าสู่ระบบล้มเหลว');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!registerData.username || !registerData.password || !registerData.email) {
      setRegisterError('กรุณากรอกข้อมูลให้ครบทุกช่อง');
      return;
    }

    setRegisterLoading(true);
    setRegisterError('');

    try {
      const response = await authService.register({
        username: registerData.username,
        password: registerData.password,
        email: registerData.email,
        created_at: new Date().toISOString(),
      });

      toast.success('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ');
      setIsRegistering(false); // กลับไปหน้า login หลังสมัครสำเร็จ
      setRegisterData({ username: '', password: '', email: '' }); // รีเซ็ตฟอร์ม
    } catch (error) {
      console.error('Registration error:', error);
      setRegisterError(error.message || 'การสมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่');
      toast.error('การสมัครสมาชิกไม่สำเร็จ');
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleGuestAccess = () => {
    navigate('/user'); // นำไปสู่หน้า UserMap.jsx สำหรับผู้ใช้ทั่วไป
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-zinc-800">
          {isRegistering ? 'สมัครสมาชิก (สำหรับเจ้าหน้าที่)' : 'เข้าสู่ระบบ (สำหรับเจ้าหน้าที่)'}
        </h2>

        {!isRegistering ? (
          <>
            <div className="mb-4">
              <label htmlFor="username" className="block text-sm font-medium text-zinc-700">
                ชื่อผู้ใช้
              </label>
              <input
                id="username"
                type="text"
                placeholder="กรอกชื่อผู้ใช้"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-zinc-300 rounded-md shadow-sm focus:ring-2 focus:ring-zinc-600 focus:outline-none"
              />
            </div>

            <div className="mb-6">
              <label htmlFor="password" className="block text-sm font-medium text-zinc-700">
                รหัสผ่าน
              </label>
              <input
                id="password"
                type="password"
                placeholder="กรอกรหัสผ่าน"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-zinc-300 rounded-md shadow-sm focus:ring-2 focus:ring-zinc-600 focus:outline-none"
              />
            </div>

            {error && <div className="text-red-500 text-sm mb-4">{error}</div>}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-blue-500 text-white hover:bg-blue-600 py-2 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>

            <p className="mt-4 text-center text-sm text-zinc-600">
              ยังไม่มีบัญชี?{' '}
              <button
                onClick={() => setIsRegistering(true)}
                className="text-blue-500 hover:underline"
              >
                สมัครสมาชิก
              </button>
            </p>
          </>
        ) : (
          <>
            <div className="mb-4">
              <label htmlFor="reg-username" className="block text-sm font-medium text-zinc-700">
                ชื่อผู้ใช้
              </label>
              <input
                id="reg-username"
                type="text"
                placeholder="กรอกชื่อผู้ใช้"
                value={registerData.username}
                onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-zinc-300 rounded-md shadow-sm focus:ring-2 focus:ring-zinc-600 focus:outline-none"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="reg-email" className="block text-sm font-medium text-zinc-700">
                อีเมล
              </label>
              <input
                id="reg-email"
                type="email"
                placeholder="กรอกอีเมล"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-zinc-300 rounded-md shadow-sm focus:ring-2 focus:ring-zinc-600 focus:outline-none"
              />
            </div>

            <div className="mb-6">
              <label htmlFor="reg-password" className="block text-sm font-medium text-zinc-700">
                รหัสผ่าน
              </label>
              <input
                id="reg-password"
                type="password"
                placeholder="กรอกรหัสผ่าน"
                value={registerData.password}
                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-zinc-300 rounded-md shadow-sm focus:ring-2 focus:ring-zinc-600 focus:outline-none"
              />
            </div>

            {registerError && <div className="text-red-500 text-sm mb-4">{registerError}</div>}

            <button
              onClick={handleRegister}
              disabled={registerLoading}
              className="w-full bg-green-500 text-white hover:bg-green-600 py-2 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {registerLoading ? 'กำลังสมัครสมาชิก...' : 'สมัครสมาชิก'}
            </button>

            <p className="mt-4 text-center text-sm text-zinc-600">
              มีบัญชีแล้ว?{' '}
              <button
                onClick={() => setIsRegistering(false)}
                className="text-blue-500 hover:underline"
              >
                เข้าสู่ระบบ
              </button>
            </p>
          </>
        )}

        <div className="mt-6 text-center">
          <p className="text-sm text-zinc-600 mb-2">หรือดูข้อมูลฝุ่น PM2.5 โดยไม่ต้องล็อกอิน</p>
          <button
            onClick={handleGuestAccess}
            className="w-full bg-gray-600 text-white hover:bg-gray-700 py-2 px-4 rounded-md transition"
          >
            เข้าสู่ระบบในฐานะผู้ใช้ทั่วไป
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;