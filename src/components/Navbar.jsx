import React from 'react';
import logo from "../assets/logobps.png";

const Navbar = ({ user, onLogout }) => {
  return (
    // Container utama Navbar
    // bg-blue-950: Memberikan warna "Dark Blue" (sangat gelap)
    // shadow-md: Memberikan sedikit bayangan di bawah agar terlihat melayang
    <nav className="bg-orange-300 shadow-md w-full fixed top-0 left-0 z-50">
      
      {/* Wrapper untuk membatasi lebar konten dan mengatur layout */}
      {/* px-4 py-3: Padding horizontal dan vertikal */}
      {/* flex: Mengaktifkan Flexbox */}
      {/* justify-between: Mendorong elemen pertama ke kiri (Logo) dan elemen terakhir ke kanan (Teks) */}
      {/* items-center: Menengahkan elemen secara vertikal */}
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        
        {/* --- BAGIAN KIRI (GAMBAR) --- */}
        <div className="flex items-center">
          {/* Ganti 'src' dengan path logo Anda */}
          <img 
            src={logo}
            alt="Logo Simponi" 
            className="h-16 w-auto object-contain cursor-pointer hover:opacity-80 transition"
          />
        </div>

        {/* --- BAGIAN KANAN (LOGIN STATUS / USER) --- */}
        <div className="text-black flex items-center gap-4">
          {user ? (
            <>
              <div className="text-sm text-slate-800">Halo, <strong>{user.username}</strong></div>
              <button onClick={onLogout} className="px-3 py-1 bg-white rounded shadow text-sm hover:bg-gray-100">Keluar</button>
            </>
          ) : (
            <span className=" text-lg font-bold font-candal text-black" >
              Statistik untuk Mahasiswa dan Pengalaman Berinovasi
            </span>
          )}
        </div>

      </div>
    </nav>
  );
};

export default Navbar;