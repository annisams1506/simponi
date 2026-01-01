import React, { useState } from "react";

export default function AdminInputForm({ onSubmit, creating = false, error = null }) {
  const [form, setForm] = useState({
    nama: "",
    nim: "",
    universitas: "",
    jurusan: "",
    tanggal_terima: "",
    start_date: "",
    end_date: "",
    catatan: "",
  });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();

    console.log('[ADMIN-FORM] Submitting form', form);

    if (!form.nama || !form.tanggal_terima) {
      alert("Nama mahasiswa dan tanggal terima wajib diisi!");
      return;
    }

    if (typeof onSubmit === "function") {
      try {
        const p = onSubmit({ ...form });
        if (p && typeof p.then === "function") {
          await p;
        }
        // reset form setelah submit (only on success)
        setForm({
          nama: "",
          nim: "",
          universitas: "",
          jurusan: "",
          tanggal_terima: "",
          start_date: "",
          end_date: "",
          catatan: "",
        });
      } catch (err) {
        // error handled by parent via createError; keep form values so user can retry
        console.log('Submit failed:', err);
      }
    }
  }

  return (
    <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-200">
      <h2 className="text-xl font-bold text-[#0A2A43] mb-4">
        Input Data Mahasiswa
      </h2>

      <form className="space-y-5" action="javascript:void(0)" onSubmit={(e) => { e.preventDefault(); handleSubmit(e); return false; }}>
        {/* Nama + NIM */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-700">Nama Mahasiswa *</label>
            <input
              type="text"
              name="nama"
              value={form.nama}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#1C4E80]"
              placeholder="Contoh: Rini Saputri"
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-700">NIM</label>
            <input
              type="text"
              name="nim"
              value={form.nim}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#1C4E80]"
              placeholder="Contoh: 21012345"
            />
          </div>
        </div>

        {/* Universitas + Jurusan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-700">Universitas</label>
            <input
              type="text"
              name="universitas"
              value={form.universitas}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#1C4E80]"
              placeholder="Contoh: Universitas Indonesia"
            />
          </div>

          <div>
            <label className="text-sm text-gray-700">Jurusan</label>
            <input
              type="text"
              name="jurusan"
              value={form.jurusan}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#1C4E80]"
              placeholder="Contoh: Ilmu Komputer"
            />
          </div>
        </div>

        {/* Tanggal Terima */}
        <div>
          <label className="text-sm text-gray-700">
            Tanggal Terima Surat *
          </label>
          <input
            type="date"
            name="tanggal_terima"
            value={form.tanggal_terima}
            onChange={handleChange}
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#1C4E80]"
            required
          />
        </div>

        {/* Periode Magang */}
        <div>
          <label className="text-sm text-gray-700">Periode Magang</label>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="date"
              name="start_date"
              value={form.start_date}
              onChange={handleChange}
              className="p-2 border rounded-lg focus:ring-2 focus:ring-[#1C4E80]"
            />
            <input
              type="date"
              name="end_date"
              value={form.end_date}
              onChange={handleChange}
              className="p-2 border rounded-lg focus:ring-2 focus:ring-[#1C4E80]"
            />
          </div>
        </div>

        {/* Catatan */}
        <div>
          <label className="text-sm text-gray-700">Catatan Admin</label>
          <textarea
            name="catatan"
            value={form.catatan}
            onChange={handleChange}
            rows="3"
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#1C4E80]"
            placeholder="Catatan tambahan..."
          />
        </div>

        {/* Submit */}
        {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
        <div className="text-right">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={creating}
            className={`bg-[#1C4E80] text-black px-5 py-2 rounded-lg hover:bg-[#163d63] shadow transition ${creating ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {creating ? 'Menyimpan...' : 'Simpan Data'}
          </button>
        </div>
      </form>
    </div>
  );
}
