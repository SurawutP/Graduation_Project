import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './page/login';
// import Home from './page/home';
import Map from './page/map';
import authService from './services/authService';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  
  console.log("first render");

  useEffect(() => {
    const checkAuth = async () => {
      // Check if user has token or refresh token
      if (authService.isAuthenticated()) {
        // If only refresh token exists (no access token), it will be refreshed on first API call
        setIsLoggedIn(true);
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogin = (status) => {
    setIsLoggedIn(status);
  };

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
      <div>
        <Routes>
          <Route 
            path="/login" 
            element={
              isLoggedIn ? <Navigate to="/map" replace /> : <Login onLogin={handleLogin} />
            } 
          />
          <Route 
            path="/map" 
            element={
              isLoggedIn ? <Map onLogout={handleLogout} /> : <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/" 
            element={
              isLoggedIn ? <Map onLogout={handleLogout} /> : <Navigate to="/login" replace />
            } 
          />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    </Router>
  );
}

export default App;