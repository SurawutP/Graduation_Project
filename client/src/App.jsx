import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./page/login";
import Map from "./page/map";
import UserMap from "./components/UserMap";
import History from "./components/History";
import Profile from "./components/Profile"; // ✅ อย่าลืม import
import authService from "./services/authService";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const authStatus = authService.isAuthenticated();
        setIsLoggedIn(authStatus);
      } catch (error) {
        console.error("Auth check error:", error);
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const handleLogin = (status) => setIsLoggedIn(status);
  const handleLogout = () => {
    authService.logout();
    setIsLoggedIn(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* 🔹 หน้า Login */}
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/map" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />

        {/* 🔹 แผนที่หลัก */}
        <Route
          path="/map"
          element={
            isLoggedIn ? (
              <Map onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* 🔹 หน้าประวัติการจุดเผา */}
        <Route
          path="/history"
          element={
            isLoggedIn ? (
              <History onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* ✅ เพิ่มเส้นทางโปรไฟล์ */}
        <Route
          path="/profile"
          element={
            isLoggedIn ? (
              <Profile onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* 🔹 แผนที่สำหรับผู้ใช้ทั่วไป */}
        <Route path="/user" element={<UserMap />} />
        <Route path="/usermap" element={<UserMap />} />

        {/* 🔹 เส้นทางเริ่มต้น */}
        <Route
          path="/"
          element={
            isLoggedIn ? (
              <Navigate to="/map" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>

      <ToastContainer position="top-right" autoClose={3000} />
    </Router>
  );
}

export default App;
