import React, { useState } from 'react';
import robot from "../assets/robot.png";

const Login = () => {
  const [role, setRole] = useState('mahasiswa');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Login sebagai ${role.toUpperCase()} berhasil!`);
  };

  return (
    // CONTAINER UTAMA: Full Height & Flex Row
    <div className="w-full min-h-screen flex">
      
      {/* --- BAGIAN KIRI: FORM LOGIN (50% width pada layar besar) --- */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-8 sm:p-12 lg:p-32">
        
        {/* Wrapper Form (Lebar maksimum agar rapi) */}
        <div className="w-full max-w-md">
          
          
          {/* Role Switcher (Tab) */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            <button
              onClick={() => setRole('mahasiswa')}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all duration-300 ${
                role === 'mahasiswa'
                  ? 'bg-white text-blue-950 shadow-sm border border-gray-200'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Mahasiswa
            </button>
            <button
              onClick={() => setRole('admin')}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all duration-300 ${
                role === 'admin'
                  ? 'bg-white text-blue-950 shadow-sm border border-gray-200'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Admin
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Input NIM / Username */}
            <div>
              <label className="block text-sm font-bold text-blue-950 mb-1">
                {role === 'mahasiswa' ? 'NIM' : 'Username'}
              </label>
              <input
                type="text"
                required
                placeholder={role === 'mahasiswa' ? 'Contoh: 12345678' : 'Masukkan username'}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-950 focus:border-blue-950 outline-none transition bg-gray-50 focus:bg-white"
              />
            </div>

            {/* Input Password */}
            <div>
              <label className="block text-sm font-bold text-blue-950 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-950 focus:border-blue-950 outline-none transition bg-gray-50 focus:bg-white"
              />
            </div>

            {/* Checkbox & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-gray-600 cursor-pointer">
                <input type="checkbox" className="mr-2 h-4 w-4 text-blue-950 rounded border-gray-300 focus:ring-blue-950" />
                Ingat Saya
              </label>
              <a href="#" className="text-blue-600 font-semibold hover:underline">
                Lupa Password?
              </a>
            </div>

            {/* Tombol Login */}
            <button
              type="submit"
              className="w-full bg-blue-950 text-black font-bold py-3.5 rounded-lg hover:bg-blue-900 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Masuk Sebagai {role === 'mahasiswa' ? 'Mahasiswa' : 'Admin'}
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