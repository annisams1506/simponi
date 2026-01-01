import React, { useState } from 'react';
import robot from "../assets/robot.png";
import { setAuth } from "../utils/auth";

/**
 * Login component
 * Props:
 *  - onAuthSuccess(user)  // dipanggil saat login berhasil, user = { role, username }
 *
 * Demo auth:
 *  - admin     -> password "adminpass"
 *  - mahasiswa -> password "studentpass"
 *
 * Notes:
 *  - Pastikan file image berada di src/assets/robot.png (atau ubah path)
 *  - Gunakan onAuthSuccess untuk menyimpan user di App (contoh di bawah)
 */

const Login = ({ onAuthSuccess } = {}) => {
  const [role, setRole] = useState('mahasiswa');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  function resetForm() {
    setUsername('');
    setPassword('');
    setRemember(false);
  }

const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    const res = await fetch("http://localhost:4000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username,
        password
      })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Login gagal");
      setLoading(false);
      return;
    }

    // Simpan token & user sesuai pilihan 'Ingat Saya'
    setAuth({ token: data.token, user: data.user }, remember);

    // kirim ke App.jsx
    if (typeof onAuthSuccess === "function") {
      onAuthSuccess(data.user);
      resetForm();
    }

  } catch (err) {
    console.error(err);
    alert("Gagal koneksi ke server");
  } finally {
    setLoading(false);
  }
};



  return (
    // CONTAINER UTAMA: Full Height & Flex Row
    <div className="w-full min-h-screen flex bg-white">

      {/* --- BAGIAN KIRI: FORM LOGIN (50% width pada layar besar) --- */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-8 sm:p-12 lg:p-32">
        {/* Wrapper Form (Lebar maksimum agar rapi) */}
        <div className="w-full max-w-md">
          

          {/* Role Switcher (Tab) */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6" role="tablist" aria-label="Pilih role">
            <button
              type="button"
              aria-pressed={role === 'mahasiswa'}
              onClick={() => setRole('mahasiswa')}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all duration-300 focus:outline-none ${
                role === 'mahasiswa'
                  ? 'bg-white text-[#0A2A43] shadow-sm border border-gray-200'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Mahasiswa
            </button>
            <button
              type="button"
              aria-pressed={role === 'admin'}
              onClick={() => setRole('admin')}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all duration-300 focus:outline-none ${
                role === 'admin'
                  ? 'bg-white text-[#0A2A43] shadow-sm border border-gray-200'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Admin
            </button>
            <button
              type="button"
              aria-pressed={role === 'superadmin'}
              onClick={() => setRole('superadmin')}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all duration-300 focus:outline-none ${
                role === 'superadmin'
                  ? 'bg-white text-[#0A2A43] shadow-sm border border-gray-200'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              SuperAdmin
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5" aria-label="Form login">
            {/* Input NIM / Username */}
            <div>
              <label className="block text-sm font-medium text-[#0A2A43] mb-1">
                {role === 'mahasiswa' ? 'NIM' : 'Username'}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder={role === 'mahasiswa' ? 'Contoh: 12345678' : 'Masukkan username'}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1C4E80] focus:border-[#1C4E80] outline-none transition bg-gray-50 focus:bg-white"
                aria-label={role === 'mahasiswa' ? 'NIM' : 'Username'}
              />
            </div>

            {/* Input Password */}
            <div>
              <label className="block text-sm font-medium text-[#0A2A43] mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1C4E80] focus:border-[#1C4E80] outline-none transition bg-gray-50 focus:bg-white"
                aria-label="Password"
              />
            </div>

            
            {/* Tombol Login */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1C4E80] text-black font-semibold py-3.5 rounded-lg hover:bg-[#163d63] transition-all duration-300 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
              aria-label="Masuk"
            >
              {loading ? 'Memproses...' : `Masuk Sebagai ${role === 'mahasiswa' ? 'Mahasiswa' : role === 'admin' ? 'Admin' : 'SuperAdmin'}`}
            </button>
          </form>

          
        </div>
      </div>

      {/* --- BAGIAN KANAN: GAMBAR / ILUSTRASI (50% width) --- */}
           {/* 'hidden lg:flex' artinya di HP hilang, di Laptop muncul */}
           <div className="hidden lg:flex w-1/2 m-32 relative  items-center justify-center">
             
             {/* Gambar Background */}
             <div className="absolute inset-0 z-0">
                 {/* Ganti URL ini dengan gambar gedung kampus Anda */}
                 <img 
                     src={robot}
                     alt="Kampus Background" 
                     className="w-full h-full "
                 />
             </div>
     
             {/* Konten Text di atas Gambar (Opsional) */}
             <div className="relative z-10 text-center px-10">
                 <h2 className="text-4xl font-bold text-transparent mb-4 tracking-wider">SIMPONI</h2>
                 <p className="text-transparent text-lg max-w-md mx-auto leading-relaxed">
                     Sistem Informasi Manajemen & Portal Online Terintegrasi Universitas.
                 </p>
             </div>
             
             {/* Hiasan Dekoratif (Circle) */}
             <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-pulse"></div>
             <div className="absolute -top-24 -left-24 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-pulse"></div>
           </div>
    </div>
  );
};

export default Login;
