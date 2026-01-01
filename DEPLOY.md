# Deployment Guide — SIMPONI

Panduan singkat untuk deploy Frontend (Vite) ke **Vercel** dan Backend (Express + SQLite) ke **Render**.

---

## Ringkasan ✅
- Frontend: build `npm run build` → hasil di folder `dist` → deploy ke Vercel
- Backend: start `npm start` (di folder `server/`) → deploy ke Render; jalankan `npm run init-db` sekali di instance untuk inisialisasi DB
- Environment variables penting:
  - Backend (Render): `JWT_SECRET` (wajib), `PORT` (opsional)
  - Frontend (Vercel): `VITE_API_BASE` (mis. `https://<your-backend-url>`)

## Repository 🔗
- Repo: https://github.com/annisams1506/simponi

Jika repo belum menerima push dari lokal Anda, jalankan di komputer Anda:

```bash
git remote add origin https://github.com/annisams1506/simponi.git
git branch -M main
git push -u origin main
```

Jika push gagal karena otentikasi, gunakan salah satu opsi berikut:
- Gunakan Personal Access Token (PAT) dengan scope `repo` untuk HTTPS push, atau
- Konfigurasi SSH key dan pakai URL SSH: `git@github.com:annisams1506/simponi.git`.


---

## Prasyarat
- Kode sudah di-push ke GitHub
- Pastikan `server/package.json` punya `init-db` (sudah ada)
- Jangan commit secrets (.env)

---

## Deploy Backend ke Render (langkah)
1. Login ke Render → New → Web Service → Connect GitHub repo.
2. **Set Root Directory**: `server`
3. Build: biarkan default (`npm install`); Start Command: `npm start`
4. Tambahkan Environment Variables (Settings → Environment):
   - `JWT_SECRET` = `<rahasia-anda>`
   - (opsional) `PORT` = `4000`
5. **Persistent Disk**: tambahkan Persistent Disk agar `server/db.sqlite` dan `server/uploads/` tersimpan saat redeploy.
6. Deploy, lalu buka Console (Shell) di instance Render:
   - cd server
   - npm run init-db
7. Verifikasi: buka `https://<your-backend-url>/api/magang` → harus merespon (tanpa token biasanya 401).

> Catatan: Jika provider Anda tidak menyediakan persistent disk, pertimbangkan migrasi ke Postgres dan simpan file ke S3 / Spaces.

---

## Deploy Frontend ke Vercel (langkah)
1. Login ke Vercel → New Project → Connect GitHub repo.
2. Root Directory: (project root)
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Environment Variables (Project Settings → Environment):
   - `VITE_API_BASE` = `https://<your-backend-url>`
6. Deploy dan buka URL Vercel untuk tes.

---

## Tes & Verifikasi (contoh curl)
- Login (ambil token):
  ```bash
  curl -X POST https://api.example.com/api/login \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"admin123"}'
  ```

- Tambah magang:
  ```bash
  curl -X POST https://api.example.com/api/magang \
    -H "Authorization: Bearer <TOKEN>" \
    -H "Content-Type: application/json" \
    -d '{"nama":"Test","nim":"12345","universitas":"Univ","tanggal_terima":"2026-01-02"}'
  ```

- Upload file:
  ```bash
  curl -X POST https://api.example.com/api/magangs/1/files \
    -H "Authorization: Bearer <TOKEN>" \
    -F "file=@/path/to/file.pdf" \
    -F "title=Dokumen"
  ```

- Download zip (buka di browser atau curl dengan header Authorization):
  `https://api.example.com/api/magangs/1/files/zip`

---

## Checklist untuk produksi ✅
- [ ] Backend di-deploy pada Render
- [ ] Persistent disk terpasang untuk `db.sqlite` dan `uploads/`
- [ ] Jalankan `npm run init-db` di instance Render
- [ ] `JWT_SECRET` di-set di Render
- [ ] Frontend di-deploy di Vercel
- [ ] `VITE_API_BASE` di-set di Vercel ke URL backend
- [ ] Tes: login, tambah magang, upload file, download zip — semua berjalan

---

## Rekomendasi (opsional)
- Untuk skala: migrasi dari SQLite → Postgres
- Simpan file upload di object storage seperti S3 / DigitalOcean Spaces
- Batasi CORS pada backend ke origin frontend production
- Simpan secrets di secret manager (Render/Vercel)

---

## Opsional: Saya dapat menambahkan
- `render.yaml` (Render infra as code)
- `Procfile` / `Dockerfile` + `docker-compose.yml` (jika ingin deploy di VPS)

Jika Anda mau, saya buatkan `render.yaml` / `Dockerfile` juga.

---

File dibuat oleh GitHub Copilot — beri tahu jika mau saya tambahkan `render.yaml` atau contoh `Dockerfile`.