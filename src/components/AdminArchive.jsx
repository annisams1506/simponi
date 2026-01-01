import React, { useMemo, useState, useEffect } from "react";
import { getToken, isSuperAdmin } from "../utils/auth";

/**
 * AdminArchive.jsx
 *
 * UI Arsip lengkap (Admin)
 * - Sidebar filter (tahun, universitas, jurusan, tipe dokumen, status)
 * - Tabel arsip (search, sort, pagination)
 * - Modal detail (lihat metadata, daftar file, tombol Download (simulated))
 * - Export CSV client-side
 *
 * NOTE:
 * - Saat produksi: ganti SAMPLE dengan fetch ke API (server-side filtering & pagination).
 * - File download dan ZIP adalah simulasi (alert). Ganti dengan real URLs dari storage.
 */

/* ---------- Sample data ---------- */
const SAMPLE = [
  {
    id: 101,
    nama: "Rini Saputri",
    nim: "21012345",
    universitas: "Universitas Padjadjaran",
    jurusan: "Statistika",
    tahun: 2025,
    periode: "2025-11-15 → 2025-12-15",
    status: "completed",
    catatan: "Laporan diterima. Sertifikat sudah terbit.",
    files: [
      { id: "f1", name: "laporan_rini.pdf", type: "laporan", uploaded_at: "2025-12-16T09:00:00Z", url: "#" },
      { id: "f2", name: "sertifikat_rini.pdf", type: "sertifikat", uploaded_at: "2025-12-20T10:00:00Z", url: "#" }
    ]
  },
  {
    id: 102,
    nama: "Budi Astono",
    nim: "21054321",
    universitas: "Universitas Indonesia",
    jurusan: "Geografi",
    tahun: 2025,
    periode: "2025-11-20 → 2025-12-20",
    status: "accepted",
    catatan: "Tidak hadir.",
    files: [{ id: "f3", name: "surat_budi.pdf", type: "surat", uploaded_at: "2025-11-13T11:00:00Z", url: "#" }]
  },
  {
    id: 103,
    nama: "Sari Putri",
    nim: "21067890",
    universitas: "ITB",
    jurusan: "Ilmu Komputer",
    tahun: 2024,
    periode: "2024-05-01 → 2024-06-30",
    status: "completed",
    catatan: "Selesai baik",
    files: [{ id: "f4", name: "laporan_sari.pdf", type: "laporan", uploaded_at: "2024-07-02T08:30:00Z", url: "#" }]
  },
  // add more sample items if you want
];

/* ---------- Small helpers ---------- */
function Badge({ status }) {
  const base = "px-2 py-0.5 text-xs font-medium rounded-full";
  const map = {
    completed: "bg-blue-100 text-blue-800",
    accepted: "bg-green-100 text-green-800"
  };
  const labels = {
    accepted: "Sedang Magang",
    completed: "Selesai"
  };
  return <span className={`${base} ${map[status] || "bg-gray-100 text-gray-700"}`}>{labels[status] || status}</span>;
}

function downloadCSV(rows, filename = "arsip.csv") {
  if (!rows || rows.length === 0) {
    alert("Tidak ada data untuk diexport.");
    return;
  }
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map(r => headers.map(h => {
      const v = r[h] ?? "";
      // escape double quotes
      return `"${String(v).replace(/"/g, '""')}"`;
    }).join(","))
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function downloadPDF(rows, filename = "arsip.pdf") {
  if (!rows || rows.length === 0) {
    alert("Tidak ada data untuk diexport.");
    return;
  }
  const headers = Object.keys(rows[0]);
  // try to use jsPDF + AutoTable if available
  try {
    const { jsPDF } = await import('jspdf');
    await import('jspdf-autotable');
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();

    // title
    doc.setFontSize(14);
    doc.text('Arsip', pageWidth / 2, 30, { align: 'center' });

    // prepare columns and body
    const columns = headers.map(h => ({ header: String(h), dataKey: String(h) }));
    const body = rows.map(r => {
      const obj = {};
      headers.forEach(h => {
        let v = r[h] ?? '';
        v = String(v);
        if (v.length > 500) v = v.slice(0, 497) + '...';
        obj[String(h)] = v;
      });
      return obj;
    });

    doc.autoTable({
      startY: 50,
      columns,
      body,
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [28,78,128], textColor: 255 },
      theme: 'striped',
      margin: { left: 14, right: 14 }
    });

    doc.save(filename);
    return;
  } catch (e) {
    // fallback: open printable HTML and let user save as PDF via browser
    const tableHeader = headers.map(h => `<th style="border:1px solid #ccc;padding:6px;background:#f3f4f6;text-align:left">${h}</th>`).join('');
    const tableRows = rows.map(r => `<tr>${headers.map(h => `<td style="border:1px solid #ccc;padding:6px">${(r[h] ?? '')}</td>`).join('')}</tr>`).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${filename}</title><style>body{font-family:Arial,Helvetica,sans-serif;font-size:12px;padding:20px}table{border-collapse:collapse;width:100%}th,td{padding:6px;border:1px solid #ccc}</style></head><body><h2>Arsip</h2><table><thead><tr>${tableHeader}</tr></thead><tbody>${tableRows}</tbody></table></body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 500);
    return;
  }
}

/* ---------- Main component ---------- */
export default function AdminArchive() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";
  const [updatingIds, setUpdatingIds] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  // filters
  const [q, setQ] = useState("");
  const [year, setYear] = useState("all");
  const [univ, setUniv] = useState("all");
  const [jurusan, setJurusan] = useState("all");
  const [docType, setDocType] = useState("all");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("tahun_desc");

  // pagination
  const [page, setPage] = useState(1);
  const perPage = 8;

  // detail modal
  const [detail, setDetail] = useState(null);
  const [showDetail, setShowDetail] = useState(false);

  // derive filter select lists
  const years = useMemo(() => Array.from(new Set(items.map(i => i.tahun))).sort((a,b)=>b-a), [items]);

  // Fetch magang list from backend
  async function fetchMagangs() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE}/api/magang`, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      if (!res.ok) throw new Error('Gagal mengambil data magang');
      const rows = await res.json();
      // normalize rows for UI
      const data = rows.map(r => ({
        id: r.id,
        nama: r.nama,
        nim: r.nim,
        universitas: r.universitas,
        jurusan: r.jurusan,
        tahun: r.tanggal_terima ? new Date(r.tanggal_terima).getFullYear() : (r.start_date ? new Date(r.start_date).getFullYear() : new Date().getFullYear()),
        periode: (r.start_date || r.tanggal_terima) ? `${r.start_date || r.tanggal_terima} → ${r.end_date || ''}` : '',
        status: r.status === 'pending' ? 'accepted' : r.status,
        catatan: r.catatan,
        files: []
      }));
      setItems(data);
    } catch (e) {
      console.error('Failed fetchMagangs', e);
      setErrorMsg(e.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMagangs();
  }, []);
  const univs = useMemo(() => Array.from(new Set(items.map(i => i.universitas))), [items]);
  const jurusans = useMemo(() => Array.from(new Set(items.map(i => i.jurusan))), [items]);
  const docTypes = useMemo(() => {
    const t = new Set();
    items.forEach(it => (it.files || []).forEach(f => t.add(f.type)));
    return Array.from(t);
  }, [items]);

  // filtered list
  const filtered = useMemo(() => {
    let list = items.filter(it => {
      if (q) {
        const s = `${it.nama} ${it.nim} ${it.universitas} ${it.jurusan} ${it.catatan}`.toLowerCase();
        if (!s.includes(q.toLowerCase())) return false;
      }
      if (year !== "all" && Number(year) !== it.tahun) return false;
      if (univ !== "all" && univ !== it.universitas) return false;
      if (jurusan !== "all" && jurusan !== it.jurusan) return false;
      if (status !== "all" && status !== it.status) return false;
      if (docType !== "all") {
        const has = (it.files || []).some(f => f.type === docType);
        if (!has) return false;
      }
      return true;
    });

    // sort
    if (sortBy === "tahun_desc") list.sort((a,b) => b.tahun - a.tahun);
    if (sortBy === "tahun_asc") list.sort((a,b) => a.tahun - b.tahun);
    if (sortBy === "nama_asc") list.sort((a,b) => a.nama.localeCompare(b.nama));
    if (sortBy === "nama_desc") list.sort((a,b) => b.nama.localeCompare(a.nama));

    return list;
  }, [items, q, year, univ, jurusan, docType, status, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageData = filtered.slice((page - 1) * perPage, page * perPage);

  /* ---------- actions ---------- */
  async function openDetail(it) {
    setDetail({ ...it, files: [] });
    setShowDetail(true);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE}/api/magangs/${it.id}/files`, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      const files = res.ok ? await res.json() : [];
      setDetail(prev => ({ ...prev, files }));
    } catch (e) {
      console.error('Failed fetching files for magang', e);
    }
  }
  function closeDetail() {
    setDetail(null);
    setShowDetail(false);
  }

  async function updateStatus(id, status) {
    if (!confirm(`Ubah status menjadi ${status}?`)) return false;
    setUpdatingIds(prev => [...prev, id]);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE}/api/magang/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Gagal mengubah status');
      setItems(prev => prev.map(it => it.id === id ? { ...it, status } : it));
      if (detail && detail.id === id) setDetail(prev => ({ ...prev, status }));
      setToast({ type: 'success', message: 'Status berhasil diubah' });
      return true;
    } catch (e) {
      console.error('updateStatus error', e);
      setToast({ type: 'error', message: 'Gagal mengubah status' });
      return false;
    } finally {
      setUpdatingIds(prev => prev.filter(x => x !== id));
    }
  }

  async function handleDelete(id) {
    if (!confirm("Hapus arsip ini secara permanen? Tindakan ini tidak dapat dibatalkan.")) return;
    setUpdatingIds(prev => [...prev, id]);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE}/api/magang/${id}`, { method: 'DELETE', headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      if (!res.ok) throw new Error('Gagal menghapus');
      setItems(prev => prev.filter(x => x.id !== id));
      setToast({ type: 'success', message: 'Arsip berhasil dihapus' });
      if (detail && detail.id === id) closeDetail();
    } catch (e) {
      console.error('delete error', e);
      setToast({ type: 'error', message: 'Gagal menghapus arsip' });
    } finally {
      setUpdatingIds(prev => prev.filter(x => x !== id));
    }
  }



  async function handleDownloadFile(file) {
    const magId = file.magang_id || detail?.id;
    if (!magId) return setToast({ type: 'error', message: 'Magang ID tidak ditemukan' });
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE}/api/magangs/${magId}/files/${file.id}`, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      if (!res.ok) return setToast({ type: 'error', message: 'Gagal mengunduh file' });
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = file.name || 'download';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
      setToast({ type: 'success', message: 'File berhasil diunduh' });
    } catch (e) {
      console.error(e);
      setToast({ type: 'error', message: 'Gagal mengunduh file' });
    }
  }

  function handlePreview(file) {
    if (file.simulated) return setToast({ type: 'error', message: 'File belum tersimpan ke server' });
    const url = `${API_BASE}/uploads/${file.path || file.filename}`;
    window.open(url, '_blank');
  }



  function handleExportPDFVisible() {
    // prepare rows for PDF
    const rows = filtered.map(it => ({
      id: it.id,
      nama: it.nama,
      nim: it.nim,
      universitas: it.universitas,
      jurusan: it.jurusan,
      tahun: it.tahun,
      periode: it.periode,
      status: it.status,
      catatan: it.catatan,
      files: (it.files || []).map(f => f.name).join("; ")
    }));
    downloadPDF(rows, `arsip_${new Date().toISOString().slice(0,10)}.pdf`);
  }

  /* ---------- UI ---------- */
  return (
    <div className="min-h-screen bg-[#f6fbff] p-6">
      {toast && (
        <div className={`fixed top-6 right-6 px-4 py-2 rounded shadow-lg z-50 ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
          {toast.message}
        </div>
      )}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-6 gap-6">
        {/* Sidebar filters */}
        <aside className="lg:col-span-1 bg-white border rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-[#0A2A43] mb-3">Filter Arsip</h3>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-600">Tahun</label>
              <select className="w-full mt-1 p-2 border rounded" value={year} onChange={e => { setYear(e.target.value); setPage(1); }}>
                <option value="all">Semua</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-600">Universitas</label>
              <select className="w-full mt-1 p-2 border rounded" value={univ} onChange={e => { setUniv(e.target.value); setPage(1); }}>
                <option value="all">Semua</option>
                {univs.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-600">Jurusan</label>
              <select className="w-full mt-1 p-2 border rounded" value={jurusan} onChange={e => { setJurusan(e.target.value); setPage(1); }}>
                <option value="all">Semua</option>
                {jurusans.map(j => <option key={j} value={j}>{j}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-600">Tipe Dokumen</label>
              <select className="w-full mt-1 p-2 border rounded" value={docType} onChange={e => { setDocType(e.target.value); setPage(1); }}>
                <option value="all">Semua</option>
                {docTypes.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-600">Status Akhir</label>
              <select className="w-full mt-1 p-2 border rounded" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
                <option value="all">Semua</option>
                <option value="completed">Completed</option>
                <option value="accepted">Accepted</option>
              </select>
            </div>

            <div className="pt-2">
              <button onClick={() => { setYear("all"); setUniv("all"); setJurusan("all"); setDocType("all"); setStatus("all"); setQ(""); setPage(1); }} className="w-full py-2 rounded bg-white border">Reset Filter</button>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <section className="lg:col-span-5">
          {/* Top bar */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Cari nama / NIM / universitas" className="px-3 py-2 border rounded w-[420px]" />
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="px-3 py-2 border rounded">
                <option value="tahun_desc">Sort: Tahun (baru → lama)</option>
                <option value="tahun_asc">Sort: Tahun (lama → baru)</option>
                <option value="nama_asc">Sort: Nama A→Z</option>
                <option value="nama_desc">Sort: Nama Z→A</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={handleExportPDFVisible} className="px-3 py-2 rounded bg-[#1C4E80] text-black">Export PDF</button>
              <button onClick={fetchMagangs} className="px-3 py-2 rounded border">Refresh</button>
            </div>

            {/* status update helper */}
            
            
          </div>

          {/* Table */}
          <div className="bg-white border rounded-lg shadow p-3">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600">
                  <th className="py-2">Nama</th>
                  <th className="py-2">Universitas</th>
                  <th className="py-2">Jurusan</th>
                  <th className="py-2">Tahun</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Dokumen</th>
                  <th className="py-2">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pageData.length === 0 && (
                  <tr><td colSpan="7" className="py-6 text-center text-gray-400">Tidak ada arsip sesuai filter.</td></tr>
                )}
                {pageData.map(it => (
                  <tr key={it.id} className="border-t">
                    <td className="py-3">
                      <div className="font-medium">{it.nama}</div>
                      <div className="text-xs text-gray-500">NIM: {it.nim}</div>
                    </td>
                    <td className="py-3">{it.universitas}</td>
                    <td className="py-3">{it.jurusan}</td>
                    <td className="py-3">{it.tahun}</td>
                    <td className="py-3"><Badge status={it.status} /></td>
                    <td className="py-3 text-xs">{(it.files || []).map(f => f.name).join(", ") || "-"}</td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openDetail(it)} className="px-3 py-1 rounded bg-[#4A7EBB] text-black text-xs">Detail</button>
                        {!isSuperAdmin() && (
                          <button onClick={() => handleDelete(it.id)} className="px-3 py-1 rounded bg-red-600 text-black text-xs">Hapus</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="mt-3 flex items-center justify-between text-sm">
              <div className="text-gray-600">Menampilkan {filtered.length === 0 ? 0 : Math.min((page-1)*perPage+1, filtered.length)} - {filtered.length === 0 ? 0 : Math.min(page*perPage, filtered.length)} dari {filtered.length}</div>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p-1))} className="px-3 py-1 rounded border">Prev</button>
                <div className="px-3 py-1 border rounded">{page}</div>
                <button onClick={() => setPage(p => Math.min(totalPages, p+1))} className="px-3 py-1 rounded border">Next</button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Detail Modal */}
      {showDetail && detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={closeDetail} />
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-6 z-10">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-[#0A2A43]">{detail.nama}</h3>
                <div className="text-sm text-gray-500">NIM: {detail.nim}</div>
                <div className="text-xs text-gray-500 mt-1">{detail.universitas} • {detail.jurusan} • {detail.tahun}</div>
              </div>
              <button onClick={closeDetail} className="text-gray-400">✕</button>
            </div>

            <div className="mt-4">
              <div className="text-sm text-gray-600">Periode</div>
              <div className="font-medium">{detail.periode}</div>

              <div className="text-sm text-gray-600 mt-3">Catatan Admin</div>
              <div className="text-sm">{detail.catatan || "-"}</div>

              <div className="text-sm text-gray-600 mt-3">File Terkait</div>
              <div className="mt-2 space-y-2">
                {(detail.files || []).length === 0 ? (
                  <div className="text-xs text-gray-400">Belum ada file</div>
                ) : (
                  (detail.files || []).map(f => (
                    <div key={f.id} className="flex items-center justify-between border p-2 rounded">
                      <div>
                        <div className="font-medium">{f.name}</div>
                        <div className="text-xs text-gray-500">{f.type} • {new Date(f.uploaded_at).toLocaleString()}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleDownloadFile(f)} className="px-2 py-1 rounded border text-xs">Download</button>
                        <button onClick={() => handlePreview(f)} className="px-2 py-1 rounded bg-[#4A7EBB] text-black text-xs">Lihat</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>


          </div>
        </div>
      )}
    </div>
  );
}
