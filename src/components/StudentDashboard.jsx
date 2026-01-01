import React, { useEffect, useState, useRef } from "react";
import { getToken } from "../utils/auth";

/* ---------- Icons (Inline SVG) ---------- */
const Icons = {
  Home: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  Upload: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>,
  File: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
  Logout: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
  User: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  Download: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
};

/* ---------- Components ---------- */
function StatusBadge({ status }) {
  const styles = {
    in_progress: "bg-blue-50 text-blue-700 border-blue-200",
    completed: "bg-green-50 text-green-700 border-green-200",
    rejected: "bg-red-50 text-red-700 border-red-200"
  };
  const labels = {
    in_progress: "Sedang Magang",
    completed: "Selesai",
    rejected: "Ditolak"
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${styles[status] || "bg-gray-100"}`}>
      {labels[status] || status}
    </span>
  );
}

export default function StudentDashboard({ user = { username: "Mahasiswa" }, onLogout }) {
  /* ================= STATE ================= */
  // Profile is loaded from backend; remove dummy/default values
  const [profile, setProfile] = useState(null);
  const [magangId, setMagangId] = useState(null);
  const [noMagang, setNoMagang] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [category, setCategory] = useState("laporan");
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  
  const fileInputRef = useRef(null);
  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

  const displayName = profile?.nama?.split(' ')[0] || user?.username || 'Mahasiswa';
  const [sessionToast, setSessionToast] = useState(null);

  function handleSessionExpired(message) {
    // show short toast then trigger logout
    const msg = message || 'Sesi berakhir. Silakan login kembali.';
    setSessionToast(msg);
    setTimeout(() => {
      setSessionToast(null);
      if (onLogout) onLogout();
    }, 1200);
  }

  /* ================= EFFECTS ================= */
  useEffect(() => {
    setLoadingProfile(true);
    setNoMagang(false);

    const token = getToken();
    if (!token) {
      setLoadingProfile(false);
      return;
    }

    fetch(`${API_BASE}/api/magang/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          // session expired, invalid token, or forbidden
          let j = null;
          try { j = await res.json(); } catch (e) { /* ignore */ }
          handleSessionExpired(j && j.message ? j.message : null);
          return null;
        }
        if (res.status === 404) {
          setNoMagang(true);
          return null;
        }
        if (res.status >= 500) {
          console.error('Server error while fetching magang:', await res.text().catch(()=>null));
          setLoadingProfile(false);
          return null;
        }
        if (!res.ok) throw new Error("Gagal mengambil data magang");
        return res.json();
      })
      .then((data) => {
        if (!data) {
          setLoadingProfile(false);
          return;
        }



        const map = { accepted: 'in_progress', completed: 'completed', rejected: 'rejected' };
        const status = data.status === 'pending' ? 'in_progress' : (map[data.status] || data.status);

        setProfile({
          nama: data.nama || '',
          nim: data.nim || '',
          universitas: data.universitas || '',
          jurusan: data.jurusan || '',
          start_date: data.start_date || data.tanggal_terima || '',
          end_date: data.end_date || '',
          status
        });

        if (data.id) {
          setMagangId(data.id);

          // Fetch files for this magang
          const token = getToken();
          if (token) {
            fetch(`${API_BASE}/api/magangs/${data.id}/files`, { headers: { Authorization: `Bearer ${token}` } })
              .then((r)=> r.ok ? r.json() : [])
              .then((fs) => setFiles(Array.isArray(fs) ? fs : []))
              .catch((e)=> console.error('Failed fetching files', e));
          }
        }
        setLoadingProfile(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingProfile(false);
      });
  }, []);

  /* ================= HANDLERS ================= */
  function onFileChange(e) {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFiles(Array.from(e.target.files));
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!selectedFiles.length) return alert("Pilih file untuk diunggah.");
    setUploading(true);

    if (!magangId) {
      alert("Magang ID tidak ditemukan. Hubungi admin.");
      setUploading(false);
      return;
    }

    const form = new FormData();
    form.append("title", title || selectedFiles[0].name);
    form.append("file_type", category);
    form.append("magang_id", magangId);
    for (const f of selectedFiles) form.append("file", f);

    try {
      const token = getToken();
      const res = await fetch(`${API_BASE}/api/magangs/${magangId}/files`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: form
      });

      if (res.status === 401) {
        const j = await res.json().catch(() => null);
        handleSessionExpired(j && j.message ? j.message : null);
        return;
      }

      if (!res.ok) {
        console.error("Gagal mengunggah file ke server.");
        alert("Gagal mengunggah file. Coba lagi nanti.");
      } else {
        const data = await res.json();
        const newFiles = Array.isArray(data) ? data : [data];
        setFiles((prev) => [...newFiles, ...prev]);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat mengunggah file.");
    } finally {
      setUploading(false);
      setSelectedFiles([]);
      setTitle("");
      setCategory("laporan");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function syncSimulatedFiles() {
    if (!magangId) return;

    const toSync = files.filter((f) => f.simulated).map((f) => ({
      name: f.name,
      type: f.type,
      uploaded_at: f.uploaded_at,
      size: f.size
    }));

    if (!toSync.length) return;

    setSyncing(true);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE}/api/magangs/${magangId}/files/metadata`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(toSync)
      });

      if (res.ok) {
        const created = await res.json();
        setFiles((prev) => {
          const nonSim = prev.filter((p) => !p.simulated);
          return [...created, ...nonSim];
        });
      } else {
        console.error("Gagal menyinkronkan file", await res.text());
        alert("Gagal menyinkronkan file.");
      }
    } catch (e) {
      console.error(e);
      alert("Gagal menyinkronkan file.");
    } finally {
      setSyncing(false);
    }
  }

  function simulateAddFiles(fileList) {
    setTimeout(() => {
      const now = new Date().toISOString();
      const metas = fileList.map(f => ({
        id: "sim-" + Date.now() + "-" + Math.floor(Math.random() * 9999),
        name: f.name,
        type: category,
        uploaded_at: now,
        size: f.size,
        simulated: 1
      }));
      setFiles(prev => [...metas, ...prev]);
      // alert(`Berhasil mengunggah ${metas.length} file.`);
    }, 800); // delay dikit biar kerasa loadingnya
  }

  async function handleDownload(file) {
    if (file.simulated) return alert('File belum tersimpan ke server');
    const magId = file.magang_id || magangId;
    const url = `${API_BASE}/api/magangs/${magId}/files/${file.id}`;
    try {
      const token = getToken();
      const res = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      if (!res.ok) return alert('Gagal mengunduh file');
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = file.name || 'download';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
    } catch (e) {
      console.error(e);
      alert('Gagal mengunduh file');
    }
  }

  /* ================= RENDER ================= */
  return (
    <div className="flex h-screen bg-[#F3F6F9] font-sans overflow-hidden">
      
      {/* SIDEBAR FIXED */}
      <aside className="w-64 mt-2 bg-white border-r border-slate-200 hidden md:flex flex-col z-10 shadow-sm">
        <div className="px-6 py-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 bg-[#1C4E80] rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md">
            S
          </div>
          <div>
            <div className="text-base font-bold text-[#1C4E80]">SIMPONI</div>
            <div className="text-[10px] font-medium text-slate-400 uppercase">Student Portal</div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">Menu</div>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#1C4E80] text-black shadow-md shadow-blue-900/10 transition-all">
            <Icons.Home />
            <span className="font-medium text-sm">Dashboard Saya</span>
          </button>

        </nav>

        <div className="p-4 border-t border-slate-100">
           <button 
             onClick={onLogout}
             className="w-full flex items-center gap-2 justify-center px-4 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"
           >
             <Icons.Logout />
             <span>Keluar</span>
           </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        
        {/* HEADER MOBILE & DESKTOP */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-20">
          <div>
            <h1 className="text-lg font-bold text-slate-800">Halo, {displayName} 👋</h1>
            <p className="text-sm text-slate-500">Selamat datang di dashboard pemagangan.</p>
          </div>
          <div className="hidden md:block">
            {profile && <StatusBadge status={profile.status} />}
          </div>
          {/* Mobile Logout */}
          <button onClick={onLogout} className="md:hidden p-2 text-slate-600">
            <Icons.Logout />
          </button>

          {/* SESSION TOAST */}
          {sessionToast && (
            <div className="fixed top-6 right-6 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2 rounded shadow z-40 text-sm">
              {sessionToast}
            </div>
          )}
        </header>

        {/* SCROLLABLE AREA */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">



          {/* If there are simulated files present and magangId exists, show sync button */}
          {magangId && files.some(f => f.simulated) && (
            <div className="mb-4 text-right">
              <button onClick={async () => {
                const toSync = files.filter(f => f.simulated).map(f => ({ name: f.name, type: f.type, uploaded_at: f.uploaded_at, size: f.size }));
                setSyncing(true);
                try {
                  const token = getToken();
                  const res = await fetch(`${API_BASE}/api/magangs/${magangId}/files/metadata`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(toSync) });
                  if (res.ok) {
                    const created = await res.json();
                    // remove simulated and add created
                    setFiles(prev => {
                      const nonSim = prev.filter(p => !p.simulated);
                      return [...created, ...nonSim];
                    });
                  } else {
                    console.error('Failed to sync', await res.text());
                    alert('Gagal menyinkronkan file');
                  }
                } catch (e) {
                  console.error(e);
                  alert('Gagal menyinkronkan file');
                } finally {
                  setSyncing(false);
                }
              }} className="px-3 py-2 rounded bg-[#1C4E80] text-white text-sm">{syncing ? 'Menyinkronkan...' : 'Sinkronkan file yang belum tersimpan'}</button>
            </div>
          )}

          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* LEFT COLUMN: Profile Card */}
            <div className="space-y-6">
              {loadingProfile ? (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 text-center">
                  <div className="h-4 bg-slate-100 rounded animate-pulse mx-auto w-48 mb-4"></div>
                  <p className="text-sm text-slate-500">Memuat data magang...</p>
                </div>
              ) : noMagang ? (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 text-center">
                  <h2 className="text-lg font-bold text-slate-800">Belum terdaftar magang</h2>
                  <p className="text-sm text-slate-500 mt-1">Silakan hubungi admin untuk mendaftarkan magang Anda.</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="h-24 bg-gradient-to-r from-[#1C4E80] to-[#2A6FAD]"></div>
                  <div className="px-6 relative pb-6">
                    <div className="w-20 h-20 bg-white rounded-full border-4 border-white shadow-md -mt-10 flex items-center justify-center text-3xl">
                      🎓
                    </div>
                    <div className="mt-3">
                      <h2 className="text-lg font-bold text-slate-800">{profile.nama}</h2>
                      <p className="text-sm text-slate-500">{profile.universitas}</p>
                      <p className="text-xs text-slate-400 mt-1 font-mono">{profile.nim}</p>
                    </div>
                    
                    <div className="mt-6 space-y-3 pt-6 border-t border-slate-100 text-sm">
                       <div className="flex justify-between">
                         <span className="text-slate-500">Jurusan</span>
                         <span className="font-medium text-slate-700">{profile.jurusan}</span>
                       </div>
                       <div className="flex justify-between">
                         <span className="text-slate-500">Periode</span>
                         <span className="font-medium text-slate-700 text-xs bg-slate-100 px-2 py-1 rounded">
                           {profile.start_date} s/d {profile.end_date}
                         </span>
                       </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-[#1C4E80] rounded-2xl p-6 text-black shadow-lg shadow-blue-900/20">
                <h3 className="font-bold mb-2 flex items-center gap-2">
                   Butuh Bantuan?
                </h3>
                <p className="text-blue-100 text-sm mb-4">
                  Jika terdapat kesalahan data atau kendala teknis, silakan hubungi admin.
                </p>
                <button 
                  onClick={() => window.open("mailto:admin@bps-bekasi.go.id")}
                  className="w-full py-2 bg-white/10 hover:bg-white/20 border border-white/30 rounded-lg text-sm transition-colors"
                >
                  Hubungi Admin
                </button>
              </div>
            </div>

            {/* MIDDLE/RIGHT COLUMN: Upload & Files */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* UPLOAD CARD */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-blue-50 rounded-lg text-[#1C4E80]">
                    <Icons.Upload />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Unggah Dokumen</h3>
                    <p className="text-xs text-slate-500">Laporan Akhir, Logbook, atau Sertifikat.</p>
                  </div>
                </div>



                <form onSubmit={handleUpload} className="space-y-4">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Judul Dokumen</label>
                        <input 
                          type="text" 
                          value={title} 
                          onChange={(e)=>setTitle(e.target.value)} 
                          placeholder="Contoh: Laporan Akhir Bab 1" 
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#1C4E80] focus:ring-1 focus:ring-[#1C4E80]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Kategori File</label>
                        <select 
                          value={category} 
                          onChange={(e)=>setCategory(e.target.value)} 
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#1C4E80] focus:ring-1 focus:ring-[#1C4E80] bg-white"
                        >
                          <option value="laporan">📄 Laporan Magang</option>
                          <option value="sertifikat">🏆 Sertifikat</option>
                          <option value="hasil">📦 Hasil Karya / Project</option>
                          <option value="surat">✉️ Surat Menyurat</option>
                        </select>
                      </div>
                   </div>

                   {/* Drag & Drop Lookalike Area */}
                   <div 
                     onClick={() => { fileInputRef.current?.click(); }}
                     className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors
                       ${selectedFiles.length > 0 ? 'border-[#1C4E80] bg-blue-50/30' : 'border-slate-300 hover:border-[#1C4E80] hover:bg-slate-50'}
                     `}
                   >
                     <input 
                        type="file" 
                        multiple 
                        ref={fileInputRef}
                        onChange={onFileChange} 
                        className="hidden" 
                     />
                     
                     {selectedFiles.length > 0 ? (
                       <div className="text-center">
                         <div className="w-12 h-12 bg-[#1C4E80] text-white rounded-full flex items-center justify-center mx-auto mb-2">
                           <span className="text-xl font-bold">{selectedFiles.length}</span>
                         </div>
                         <p className="text-sm font-medium text-[#1C4E80]">File terpilih</p>
                         <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto truncate">
                           {selectedFiles[0].name} {selectedFiles.length > 1 && `+ ${selectedFiles.length - 1} lainnya`}
                         </p>
                       </div>
                     ) : (
                       <div className="text-center">
                          <div className="text-slate-300 mb-2">
                            <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                          </div>
                          <p className="text-sm font-medium text-slate-600">Klik untuk pilih file</p>
                          <p className="text-xs text-slate-400 mt-1">PDF, DOCX, JPG (Max 5MB)</p>
                       </div>
                     )}
                   </div>

                   <div className="flex justify-end gap-3 pt-2">
                      {selectedFiles.length > 0 && (
                        <button 
                          type="button" 
                          onClick={() => { setSelectedFiles([]); setTitle(""); }} 
                          className="px-4 py-2 rounded-lg text-slate-500 text-sm hover:bg-slate-100"
                        >
                          Batal
                        </button>
                      )}
                      <button 
                        type="submit" 
                        disabled={uploading || selectedFiles.length === 0}
                        className={`px-6 py-2 rounded-lg text-black text-sm font-medium shadow-lg shadow-blue-900/10 flex items-center gap-2 transition-all
                          ${uploading || selectedFiles.length === 0 ? 'bg-slate-300 cursor-not-allowed' : 'bg-[#1C4E80] hover:bg-[#153e6a] hover:shadow-blue-900/20 active:scale-95'}
                        `}
                      >
                        {uploading ? (
                          <>
                            <svg className="animate-spin h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <span>Mengunggah...</span>
                          </>
                        ) : (
                          <>
                            <Icons.Upload />
                            <span>Unggah File</span>
                          </>
                        )}
                      </button>
                   </div>
                </form>
              </div>

              {/* FILE LIST */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col min-h-[300px]">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                   <h3 className="font-bold text-slate-800">Riwayat File</h3>
                   <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">{files.length} File</span>
                </div>
                
                <div className="flex-1 overflow-y-auto max-h-[400px]">
                  {files.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center p-8 text-slate-400">
                      <Icons.File />
                      <p className="text-sm mt-2">Belum ada file yang diunggah</p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-50">
                      {files.map((f) => (
                        <li key={f.id} className="px-6 py-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                          <div className="flex items-center gap-4">
                            <div className={`p-2.5 rounded-lg ${f.type === 'laporan' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                              <Icons.File />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-700">{f.name}</p>
                              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                                <span className="capitalize bg-slate-100 px-1.5 rounded">{f.type}</span>
                                <span>•</span>
                                <span>{new Date(f.uploaded_at).toLocaleDateString()}</span>
                                {f.simulated && <span className="ml-2 text-amber-700 bg-amber-50 px-1 rounded text-[11px]">Belum tersimpan</span>}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                               onClick={() => f.simulated ? alert('File belum tersimpan ke server') : handleDownload(f)}
                               className="p-2 text-slate-400 hover:text-[#1C4E80] hover:bg-blue-50 rounded-lg transition-colors"
                               title="Download"
                             >
                               <Icons.Download />
                             </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

            </div>
          </div>
          
          <div className="mt-8 text-center text-xs text-slate-400">
            &copy; 2025 SIMPONI Student Portal. All rights reserved.
          </div>
        </div>
      </main>
    </div>
  );
}