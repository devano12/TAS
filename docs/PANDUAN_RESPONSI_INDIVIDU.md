# Panduan Pemahaman Kode & Responsi Individu (Bagian 10 — Integritas Akademik)

Dokumen ini khusus untuk pegangan **Devano Saputra (672023039)** dan **Joan Hammed. S (672023211)** agar mampu menjelaskan alur program, struktur kode, dan keputusan rancangan saat demonstrasi & responsi individu.

---

## 1. Alur Besar Sistem (End-to-End)
1. **React (`frontend`)** tidak pernah mengakses MongoDB secara langsung.
2. Semua interaksi (login, CRUD master, isi KST, tugas, nilai) dikirim melalui **Axios (`src/services/api.jsx`)** ke **Express REST API (`backend/server.js`)**.
3. **Request Interceptor** di `api.jsx` otomatis menempelkan header `Authorization: Bearer <token>` dari `localStorage`.
4. Di backend, **`middleware/authMiddleware.js`** memverifikasi JWT (`jwt.verify`) dan **`authorizeRoles(...)`** mengecek hak akses (`admin` / `dosen` / `mahasiswa`).
5. Route memvalidasi aturan bisnis akademik lalu membaca/menulis ke **MongoDB Atlas (`TR_SIAKAD`)** melalui **Mongoose Models**, lalu mengembalikan JSON.

---

## 2. Keputusan Rancangan Database (Sering Ditanya Dosen!)
- **Kenapa pakai Reference (`ObjectId`) antar 11 collection?**
  Karena data akademik saling terkait (Fakultas → Prodi → Mahasiswa/Dosen/MK → Jadwal → KST → Nilai). Jika nama Fakultas atau Mata Kuliah diubah, semua relasi otomatis ikut berubah saat `populate()`, tanpa duplikasi data.
- **Kenapa `Tugas.submissions` pakai Embedded Array?**
  Karena pengumpulan tugas selalu dibuka bersamaan dengan detail tugasnya. Menyimpan array `submissions` di dalam dokumen `Tugas` membuat query lebih cepat dan sederhana, sambil tetap menyimpan `mahasiswa_id` (reference ke `Mahasiswa`).
- **Bagaimana menjaga konsistensi data?**
  1. `Fakultas` tidak boleh dihapus jika masih punya `Prodi` (`fakultasRoutes.js`).
  2. `Jadwal` dicek agar tidak bentrok ruang + hari + jam di periode yang sama (`jadwalRoutes.js`).
  3. `Kst` punya `unique index` pada `{ mahasiswa_id: 1, jadwal_id: 1 }` agar mahasiswa tidak bisa ambil kelas yang sama 2 kali, plus pengecekan `kuota` (`kstRoutes.js`).
  4. `Tugas` (`POST /:id/submit`) mengecek `Kst.exists({ mahasiswa_id, jadwal_id })` agar hanya peserta kelas yang boleh mengumpulkan tugas.
  5. `Nilai` memakai `kst_id` (`unique: true`) sehingga 1 peserta KST punya tepat 1 nilai per jadwal & periode, dengan perhitungan otomatis di backend (`0.3*tugas + 0.3*uts + 0.4*uas`).

---

## 3. Pembagian Fokus Responsi (Devano & Joan)
- **Devano (672023039):**
  - `backend/server.js`, `middleware/authMiddleware.js`, `models/*`, `seed.js`
  - `routes/authRoutes.js`, `routes/fakultasRoutes.js`, `routes/prodiRoutes.js`, `routes/jadwalRoutes.js`, `routes/kstRoutes.js`
  - `frontend/src/services/api.jsx`, `ProtectedRoute.jsx`, `AppLayout.jsx`, `MasterDataPage.jsx`, `KstPage.jsx`
  - Deployment: MongoDB Atlas + PM2 + Cloudflare Tunnel / Cloudflare Pages
- **Joan (672023211):**
  - Dokumen SRS (`SRS_SIAKAD_PBP_2026.docx`), Use Case, ERD, Test Case (`TC-01` s/d `TC-12`), Postman Collection
  - `routes/tugasRoutes.js`, `routes/nilaiRoutes.js`
  - `frontend/src/pages/DashboardPage.jsx`, `TugasPage.jsx`, `NilaiPage.jsx`

---

## 4. Contoh Pertanyaan Dosen & Jawaban Singkat
1. **"Kenapa `MasterDataPage.jsx` cuma 1 file untuk 8 data master?"**
   Agar tidak ada duplikasi kode form & tabel CRUD. Perbedaan kolom, endpoint API, dan dropdown relasi diatur lewat objek `CONFIGS` berdasarkan parameter URL `/master/:resource`.
2. **"Apa bedanya `authMiddleware` dan `authorizeRoles`?"**
   `authMiddleware` mengecek **autentikasi** (apakah token JWT valid → `401` jika tidak), sedangkan `authorizeRoles("admin")` mengecek **otorisasi** (apakah role user diizinkan → `403` jika bukan admin).
3. **"Di mana rumus perhitungan nilai akhir & grade dilakukan?"**
   Di backend (`routes/nilaiRoutes.js`), bukan di frontend, supaya tidak bisa dimanipulasi dari browser dan konsisten meskipun diakses lewat Postman.
4. **"Bagaimana kalau aplikasi dijalankan ulang, apakah data hilang?"**
   Tidak, karena semua data tersimpan persisten di **MongoDB Atlas (`TR_SIAKAD`)** dan dapat diinisialisasi ulang kapan saja dengan `npm run seed`.
