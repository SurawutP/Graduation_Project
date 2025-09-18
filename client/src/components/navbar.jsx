import React from 'react';
import { Link } from 'react-router-dom';
// import authService from '../services/authService';

export default function Navbar({ onLogout }) {
  // const user = authService.getCurrentUser();

  return (
    <nav className="flex justify-between items-center mb-6 bg-white shadow-sm p-4 rounded-lg">
      <div>
        <h1 className="text-2xl font-bold text-blue-900">
          แบบจำลองการแพร่กระจายของฝุ่น PM2.5
        </h1>
      </div>
      <div className="flex items-center space-x-4">
        <button
          onClick={onLogout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
        >
          ออกจากระบบ
        </button>
      </div>
    </nav>
  );
}