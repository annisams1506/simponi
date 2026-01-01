import React, { useState } from "react";

/**
 * Demo LoginForm: replace handleSubmit with real API auth later.
 * For demo passwords:
 *  - admin => adminpass
 *  - mahasiswa => studentpass
 */

export default function LoginForm({ loginRole, onBack, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (loginRole === "admin" && password !== "adminpass") {
      alert("Password demo admin: adminpass");
      return;
    }
    if (loginRole === "mahasiswa" && password !== "studentpass") {
      alert("Password demo mahasiswa: studentpass");
      return;
    }

    // success
    onLogin(username || (loginRole === "admin" ? "admin" : "mahasiswa"));
  }

  return (
    <div className="bg-[#f8fbff] rounded-lg p-6 shadow-sm border">
      <button onClick={onBack} className="text-sm text-[#1C4E80] hover:underline mb-3">← Kembali</button>

      <h2 className="text-2xl font-semibold text-[#0A2A43] mb-4 text-center">
        Login {loginRole === "admin" ? "Admin" : "Mahasiswa"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-600">Username</label>
          <input
            value={username}
            onChange={(e)=>setUsername(e.target.value)}
            placeholder={loginRole === "admin" ? "admin@bps.go.id" : "NIM / Email Mahasiswa"}
            className="mt-1 w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#1C4E80] outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            placeholder="Masukkan password"
            className="mt-1 w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#1C4E80] outline-none"
            required
          />
        </div>

        <button className="w-full py-3 rounded-xl bg-[#1C4E80] hover:bg-[#163d63] text-white font-semibold">
          Masuk
        </button>

        <div className="text-xs text-gray-400 text-center mt-2">
          Demo password: <span className="font-medium">admin</span>=<code className="bg-gray-100 px-1 rounded">adminpass</code> · <span className="font-medium">mahasiswa</span>=<code className="bg-gray-100 px-1 rounded">studentpass</code>
        </div>
      </form>
    </div>
  );
}
