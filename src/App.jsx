import React, { useState } from "react";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import SuperAdminDashboard from "./components/SuperAdminDashboard";
import Footer from "./components/Footer";
import StudentDashboard from "./components/StudentDashboard";
import { getUser, clearAuth } from "./utils/auth";

export default function App() {
  const [user, setUser] = useState(() => getUser());

  const handleLogout = () => {
    clearAuth();
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="pt-16">
        {!user && (
          <Login onAuthSuccess={(loggedUser) => setUser(loggedUser)} />
        )}

        {user && user.role === "admin" && (
          <AdminDashboard user={user} onLogout={handleLogout} />
        )}

        {user && String(user.role).toLowerCase() === "superadmin" && (
          <SuperAdminDashboard user={user} onLogout={handleLogout} />
        )}

        {user && user.role === "mahasiswa" && (
          <StudentDashboard user={user} onLogout={handleLogout} />
        )}
      </main>

      <Footer />
    </div>
  );
}
