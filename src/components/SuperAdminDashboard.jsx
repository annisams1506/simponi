import React, { useMemo, useState, useEffect } from "react";
import AdminInputModal from "./AdminInputModal";
import AdminArchive from "./AdminArchive";
import { getToken, getUser, isSuperAdmin } from "../utils/auth";

/* ---------- Icons (Inline SVG for Modern Look) ---------- */
const Icons = {
  Home: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
  ),
  Archive: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
  ),
  Plus: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
  ),
  Search: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
  ),
  Users: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
  ),
  CheckCircle: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
  ),
  XCircle: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
  )
};

/* ---------- Components ---------- */
function Badge({ status }) {
  const classMap = {
    accepted: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    completed: "bg-blue-50 text-blue-700 border border-blue-200"
  };
  const labels = {
    accepted: "Sedang Magang",
    completed: "Selesai"
  };
  return (
    <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${classMap[status] || "bg-gray-100 text-gray-600"}`}>
      {labels[status] || status}
    </span>
  );
}

function StatCard({ label, value, colorClass, icon: Icon }) {
  return (
    <div className="bg-[#071229] p-5 rounded-2xl border border-slate-700 shadow-sm hover:shadow-md transition-shadow duration-300 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-400 mb-1">{label}</p>
        <h3 className={`text-3xl font-bold ${colorClass}`}>{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${colorClass.replace('text-', 'bg-').replace('700', '50').replace('600', '50')} opacity-80`}>
        <Icon />
      </div>
    </div>
  );
}

export default function SuperAdminDashboard() {
  /* ================= STATE ================= */
  const [view, setView] = useState("dashboard");
  const [magangs, setMagangs] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortDesc, setSortDesc] = useState(true);
  const [page, setPage] = useState(1);
  const perPage = 6; // Sedikit dinaikkan agar pas di layar
  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

  const currentUser = getUser();
  const readOnly = isSuperAdmin() || (currentUser && String(currentUser.role).toLowerCase() === 'superadmin');

  const [openInputModal, setOpenInputModal] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [lastCreatedAccount, setLastCreatedAccount] = useState(null);

  // UI state for create operation
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState(null);

  // Toast state
  const [toast, setToast] = useState(null);

  // Show toast when createError changes
  useEffect(() => {
    if (createError) {
      setToast({ type: 'error', message: createError });
      const id = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(id);
    }
  }, [createError]);

  // Track magang ids currently being updated so we can disable buttons
  const [updatingIds, setUpdatingIds] = useState([]);

  /* ================= FETCH DATA ================= */
  useEffect(() => {
    fetch(`${API_BASE}/api/magang`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
      .then(res => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then(data => {
        const normalized = (data || []).map(d => ({ ...d, status: d.status === 'pending' ? 'accepted' : d.status }));
        setMagangs(normalized);
      })
      .catch(err => {
        console.error(err);
        // alert("Gagal mengambil data (Mode Offline/Demo?)"); 
      });
  }, []);

  /* ================= LOGIC ================= */
  const filtered = useMemo(() => {
    let list = magangs.filter(m => {
      const q = query.toLowerCase();
      return (
        m.nama.toLowerCase().includes(q) ||
        (m.universitas || "").toLowerCase().includes(q) ||
        (m.nim || "").toLowerCase().includes(q)
      );
    });

    if (statusFilter !== "all") {
      list = list.filter(m => m.status === statusFilter);
    }

    list.sort((a, b) =>
      sortDesc
        ? new Date(b.tanggal_terima) - new Date(a.tanggal_terima)
        : new Date(a.tanggal_terima) - new Date(b.tanggal_terima)
    );

    return list;
  }, [magangs, query, statusFilter, sortDesc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageData = filtered.slice((page - 1) * perPage, page * perPage);

  /* ================= HANDLERS ================= */
  async function handleCreateMagang(data) {
    console.log('[ADMIN] handleCreateMagang payload', data);
    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch(`${API_BASE}/api/magang`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(data)
      });

      console.log('[ADMIN] POST /magang response:', res.status);

      if (!res.ok) {
        const text = await res.text().catch(() => null);
        console.error('[ADMIN] Create failed response body:', text);
        throw new Error(text || res.statusText || `Status ${res.status}`);
      }

      const created = await res.json();
      console.log('[ADMIN] Created magang:', created);

      // Jika backend membuat akun mahasiswa, simpan info untuk ditampilkan
      if (created && created.userCreated) {
        setLastCreatedAccount({ username: created.username, password: created.password || created.username });
      }

      // Refetch list
      const listRes = await fetch(`${API_BASE}/api/magang`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const listData = await listRes.json();
      setMagangs(listData);
      setCreating(false);

      return created; // resolve so modal can close
    } catch (err) {
      console.error('[ADMIN] handleCreateMagang error:', err);
      setCreateError(err.message || "Gagal menambahkan data");
      setCreating(false);
      throw err; // rethrow so caller can react
    }
  }

  function updateStatus(id, status) {
    // mark as updating
    setUpdatingIds(prev => [...prev, id]);

    fetch(`${API_BASE}/api/magang/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ status })
    })
      .then(res => {
        if (!res.ok) throw new Error("Gagal update status");
        return res.json();
      })
      .then(() => {
        setMagangs(prev => prev.map(m => m.id === id ? { ...m, status } : m));
        setToast({ type: 'success', message: `Status diubah menjadi ${status}` });
        setTimeout(() => setToast(null), 3000);
      })
      .catch(err => {
        console.error('[ADMIN] updateStatus error:', err);
        setToast({ type: 'error', message: 'Gagal mengubah status' });
        setTimeout(() => setToast(null), 3500);
      })
      .finally(() => {
        setUpdatingIds(prev => prev.filter(x => x !== id));
      });
  }

  /* ================= RENDER ARSIP ================= */
  if (view === "archive") {
    return (
      <div className="h-screen flex flex-col bg-[#0b1220] overflow-hidden">
        <header className="bg-[#071229] border-b border-slate-700 px-8 py-4 flex items-center justify-between shadow-sm">
           <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <span className="text-gray-400 cursor-pointer hover:text-[#064e3b]" onClick={()=>setView("dashboard")}>Dashboard</span>
            <span className="text-gray-600">/</span>
            <span>Arsip Magang</span>
           </h1>
           <button onClick={() => setView("dashboard")} className="text-sm text-[#064e3b] font-medium hover:underline">
             Kembali ke Dashboard
           </button>
        </header>
        <div className="flex-1 overflow-y-auto p-8">
          <AdminArchive />
        </div>
      </div>
    );
  }

  /* ================= RENDER DASHBOARD ================= */
  return (
    <div className="flex h-screen bg-[#0b1220] text-slate-100 font-sans overflow-hidden">
      
      {/* NOTIFICATIONS */}
      {toast && (
        <div className={`fixed top-6 right-6 px-4 py-2 rounded shadow-lg z-50 ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
          {toast.message}
        </div>
      )}

      {/* SIDEBAR FIXED */}
      <aside className="w-72 mt-8 bg-[#0f1724] border-r border-slate-700 flex flex-col z-10 shadow-sm">
        <div className="px-8 py-6 border-b border-slate-700 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#064e3b] rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
            S
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight text-[#64d9cb]">SIMPONI</div>
            <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Admin Panel</div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <button
            onClick={() => setView("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
              ${view === "dashboard"
                ? "bg-[#064e3b] text-black shadow-md"
                : "text-slate-300 hover:bg-[#081226] hover:text-[#064e3b]"}`}
          >
            <Icons.Home />
            <span className="font-medium text-sm">Dashboard Utama</span>
          </button>

          <button
            onClick={() => setView("archive")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
              ${view === "archive"
                ? "bg-[#064e3b] text-black"
                : "text-black hover:bg-[#081226] hover:text-black"}`}
          >
            <Icons.Archive />
            <span className="font-medium text-sm">Arsip Data</span>
          </button>
        </nav>

        <div className="p-6 border-t border-slate-700">
          <div className="bg-[#081226] p-4 rounded-xl border border-slate-700">
            <p className="text-xs text-slate-400 mb-1">Login sebagai</p>
            <p className="text-sm font-bold text-slate-100">{currentUser?.role || 'Administrator'}</p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT (SCROLLABLE) */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        
        {/* TOP HEADER */}
        <header className="bg-[#071229]/80 backdrop-blur-md border-b border-slate-700 px-8 py-8 flex justify-between items-center sticky top-0 z-20">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Selamat Datang</h1>
            <p className="text-sm text-slate-400 mt-0.5">Pantau aktivitas magang terbaru hari ini.</p>
          </div>
          {!readOnly && (
            <button
              onClick={() => setOpenInputModal(true)}
              className="bg-[#064e3b] hover:bg-[#046b5a] text-white px-5 py-2.5 rounded-xl shadow-lg 
                         flex items-center gap-2 transition-transform active:scale-95 text-sm font-medium"
            >
              <Icons.Plus />
              Tambah Peserta
            </button>
          )}
        </header>

        {/* CREATED ACCOUNT TOAST */}
        {lastCreatedAccount && (
          <div className="fixed top-24 right-6 z-50">
            <div className="bg-[#071229] border border-slate-700 p-4 rounded-lg shadow-md w-80">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm font-semibold text-slate-100">Akun mahasiswa dibuat</div>
                  <div className="mt-2 text-xs text-slate-300"><strong>Username:</strong> {lastCreatedAccount.username}</div>
                  <div className="text-xs text-slate-300"><strong>Password:</strong> {lastCreatedAccount.password}</div>
                </div>
                <div className="flex flex-col items-end ml-3">
                  <button onClick={() => { navigator.clipboard?.writeText(lastCreatedAccount.username); }} className="text-sm text-slate-300 hover:text-slate-100 mb-2">Salin username</button>
                  <button onClick={() => setLastCreatedAccount(null)} className="text-sm text-slate-300">Tutup</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCROLLABLE AREA */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          
          {/* STATS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard label="Total " value={magangs.length} colorClass="text-slate-700" icon={Icons.Users} />
            <StatCard label="Anak Magang Berjalan" value={magangs.filter(m => m.status === "accepted").length} colorClass="text-emerald-600" icon={Icons.CheckCircle} />
            <StatCard label="Selesai" value={magangs.filter(m => m.status === "completed").length} colorClass="text-blue-600" icon={Icons.CheckCircle} />
          </div>

          {/* CONTENT CARD */}
          <div className="bg-[#071229] rounded-2xl shadow-sm border border-slate-700 overflow-hidden flex flex-col h-auto min-h-[500px]">
            
            {/* TOOLBAR */}
            <div className="p-5 border-b border-slate-700 flex flex-wrap gap-4 items-center justify-between bg-[#071229]">
              <div className="relative group w-72">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#064e3b]">
                  <Icons.Search />
                </div>
                <input
                  type="text"
                  placeholder="Cari nama, NIM, atau kampus..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  className="pl-10 pr-4 py-2.5 w-full border border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#064e3b]/20 focus:border-[#064e3b] transition-all bg-[#081226] text-slate-200"
                />
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:border-[#064e3b] bg-[#081226] hover:bg-[#0b1220] transition-colors cursor-pointer"
                >
                  <option value="all">Semua Status</option>
                  <option value="accepted">Sedang Magang</option>
                  <option value="completed">Selesai</option>
                </select>
              </div>
            </div>

            {/* TABLE WRAPPER */}
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#081226]/50 border-b border-slate-700 text-xs uppercase tracking-wider text-slate-300 font-semibold">
                    <th className="px-6 py-4">Nama Peserta</th>
                    <th className="px-6 py-4">Asal Universitas</th>
                    <th className="px-6 py-4">Tanggal Masuk</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {pageData.length === 0 ? (
                      <tr>
                      <td colSpan="5" className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center justify-center text-slate-400">
                          <Icons.Search />
                          <p className="mt-2 text-sm font-medium">Data tidak ditemukan</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    pageData.map(m => (
                      <tr key={m.id} className="hover:bg-[#081226]/80 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-100">{m.nama}</div>
                          <div className="text-xs text-slate-400">{m.nim || "NIM Tidak ada"}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-300">
                          {m.universitas}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-400 font-mono">
                          {new Date(m.tanggal_terima).toLocaleDateString('id-ID')}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge status={m.status} />
                        </td>
                        <td className="px-6 py-4 text-right space-x-3">
                           <button
                              onClick={() => { setDetailItem(m); setOpenDetail(true); }}
                              className="text-black hover:text-[#064e3b] text-sm font-medium transition-colors"
                            >
                              Detail
                            </button>
                            {!readOnly && m.status !== "completed" && (
                              <button
                                onClick={() => updateStatus(m.id, "completed")}
                                disabled={updatingIds.includes(m.id)}
                                className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                Selesai
                              </button>
                            )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION FOOTER */}
            <div className="px-6 py-4 border-t border-slate-700 flex items-center justify-between bg-[#081226]/30">
              <span className="text-sm text-slate-300">
                Menampilkan <b>{pageData.length}</b> dari <b>{filtered.length}</b> data
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 text-sm border border-slate-700 rounded-lg hover:bg-[#081226] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 text-sm bg-[#081226] border border-slate-700 rounded-lg hover:bg-[#0b1220] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm text-slate-200"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-slate-400">
            &copy; 2025 SIMPONI - Sistem Monitoring Magang. All rights reserved.
          </div>
        </div>
      </main>

      {/* MODAL INPUT */}
      <AdminInputModal
        open={openInputModal}
        onClose={() => setOpenInputModal(false)}
        onSubmit={handleCreateMagang}
        creating={creating}
        error={createError}
      />

      {/* MODAL DETAIL (CUSTOM STYLE) */}
      {openDetail && detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[#071229] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform scale-100 transition-all border border-slate-700">
            <div className="bg-[#064e3b] px-6 py-4 flex justify-between items-center">
              <h2 className="font-bold text-white text-lg">Detail Peserta</h2>
              <button onClick={() => setOpenDetail(false)} className="text-white/70 hover:text-white">✕</button>
            </div>
            <div className="p-8 space-y-4 text-slate-200">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-[#081226] rounded-full mx-auto flex items-center justify-center text-3xl mb-3">🎓</div>
                <h3 className="text-2xl font-bold text-slate-100">{detailItem.nama}</h3>
                <p className="text-slate-400">{detailItem.universitas}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-3 bg-[#081226] rounded-lg border border-slate-700">
                  <span className="block text-xs text-slate-400 mb-1">Status</span>
                  <Badge status={detailItem.status} />
                </div>
                <div className="p-3 bg-[#081226] rounded-lg border border-slate-700">
                  <span className="block text-xs text-slate-400 mb-1">Tanggal Terima</span>
                  <span className="font-medium text-slate-200">{detailItem.tanggal_terima}</span>
                </div>
                <div className="p-3 bg-[#081226] rounded-lg border border-slate-700 col-span-2">
                   <span className="block text-xs text-slate-400 mb-1">NIM / ID</span>
                   <span className="font-mono text-slate-200">{detailItem.nim || "-"}</span>
                </div>
              </div>
            </div>
            <div className="bg-[#081226] px-6 py-4 flex justify-end border-t border-slate-700">
              <button onClick={() => setOpenDetail(false)} className="px-4 py-2 bg-[#064e3b] border border-[#064e3b] rounded-lg text-white hover:opacity-90 font-medium text-sm">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}