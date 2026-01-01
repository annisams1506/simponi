import React from 'react';
import logo from "../assets/logobps.png"

const Footer = () => {
  return (
    // bg-blue-950: Warna latar belakang Dark Blue (sesuai tema Navbar)
    // text-white: Warna teks putih
    // py-4: Padding vertikal (atas-bawah)
    <footer className="bg-orange-300 text-white py-4 w-full mt-auto">
      
      {/* Container untuk membatasi lebar konten agar sejajar dengan elemen lain */}
      <div className="container mx-auto px-4 flex justify-between items-center">
        
        {/* --- BAGIAN KIRI (TEKS) --- */}
        <div className="text-xs font-medium tracking-wide">
          &copy; 2025 Annisa Maulana Sabilla
        </div>

        {/* --- BAGIAN KANAN (LOGO) --- */}
        <div>
          <img 
            src={logo} // Ganti dengan path logo asli Anda
            alt="Logo Instansi" 
            className="h-8 w-auto object-contain hover:opacity-80 transition-opacity duration-300"
          />
        </div>

      </div>
    </footer>
  );
};

export default Footer;