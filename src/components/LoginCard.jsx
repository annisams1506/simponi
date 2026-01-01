import React, { useState } from "react";
import RoleSelector from "./RoleSelector";
import LoginForm from "./LoginForm";

export default function LoginCard({ onLogin }) {
  const [role, setRole] = useState(null); // 'admin' | 'mahasiswa' | null

  return (
    <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl p-10 border border-[#1C4E80]/10">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-[#0A2A43]">SIMPONI — SIM Magang</h1>
        <p className="text-sm text-gray-500 mt-1">BPS Kabupaten Bekasi</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Left: brief info */}
        <div className="p-4">
          <h3 className="text-lg font-semibold text-[#1C4E80]">Selamat Datang</h3>
          <p className="text-gray-600 mt-2">
            Sistem Informasi Manajemen Magang. Pilih peran Anda, lalu masuk menggunakan akun yang diberikan admin.
          </p>

          <ul className="mt-4 text-sm text-gray-600 space-y-2">
            <li>• Permohonan via surat fisik → diinput oleh admin</li>
            <li>• Mahasiswa dapat diizinkan untuk mengunggah hasil jika admin membuat akun</li>
            <li>• Semua berkas tersimpan terstruktur</li>
          </ul>
        </div>

        {/* Right: selector or form */}
        <div>
          {!role ? (
            <div className="space-y-4">
              <p className="text-center text-gray-600">Masuk sebagai</p>
              <RoleSelector onChoose={(r) => setRole(r)} />
            </div>
          ) : (
            <LoginForm
              loginRole={role}
              onBack={() => setRole(null)}
              onLogin={(username) => onLogin({ role, username })}
            />
          )}
        </div>
      </div>

      <footer className="mt-8 text-xs text-gray-400 text-center">
        Versi demo • BPS Kab. Bekasi
      </footer>
    </div>
  );
}
