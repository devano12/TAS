# Panduan Pemahaman Kode, Alur Keterkaitan & Responsi Individu

Pegangan resmi **Devano Saputra (672023039)** & **Joan Hammed. S (672023211)** untuk demonstrasi dan responsi individu (Bagian 10 — Integritas Akademik).

---

## 1. Pembagian Pekerjaan (Jujur & Jelas)
- **Devano Saputra (`672023039`) — Full-Stack Developer & Deployment:**
  - Implementasi **Backend** (`server.js`, `authMiddleware.js`, 11 model Mongoose, 12 route REST API, `seed.js`).
  - Implementasi **Frontend React** (`api.jsx`, `ProtectedRoute`, `AppLayout`, `Login`, `Dashboard`, `MasterDataPage`, `KstPage`, `TugasPage`, `NilaiPage`).
  - Integrasi **MongoDB Atlas (`TR_SIAKAD`)**, manajemen **Git/GitHub (`devano12/TAS`)**, dan **Deployment** (Vercel & Cloudflare Pages).
- **Joan Hammed. S (`672023211`) — Analyst, SRS & QA Testing:**
  - Memberi ide & merancang alur proses akademik SIAKAD.
  - Menyusun & memverifikasi dokumen **SRS** (`FR-01`–`FR-12`, NFR, Use Case, ERD, aturan bisnis).
  - Melakukan **pengujian fungsional (`TC-01`–`TC-12`)**, uji alur FR di frontend, dan pengujian endpoint di **Postman**.

---

## 2. Peta Alur Keterkaitan Data (Siapa Nyambung ke Siapa)

```
Fakultas ──(1:N)──> Prodi ──(1:N)──> Mahasiswa ──(1:N)──> KST ──(1:1)──> Nilai
                      │                                    ▲
                      ├──(1:N)──> Dosen ─────────┐         │
                      │                          ▼         │
                      └──(1:N)──> MataKuliah ─> Jadwal ────┴──(1:N)──> Tugas (submissions[])
                                                 ▲
Periode ───────────────────────(1:N)─────────────┘

User ──(1:1 via user_id/email)──> Mahasiswa / Dosen (untuk login sesuai role)
```

Penjelasan singkat tiap sambungan:
1. **Fakultas → Prodi:** 1 Fakultas punya banyak Prodi (`Prodi.fakultas_id`). Fakultas **tidak bisa dihapus** jika masih punya Prodi.
2. **Prodi → Mahasiswa, Dosen, MataKuliah:** Semua mengacu ke `prodi_id` agar tahu masuk prodi mana.
3. **MataKuliah + Dosen + Periode → Jadwal:** Jadwal menggabungkan 3 master itu (`mata_kuliah_id`, `dosen_id`, `periode_id`) + hari, jam, ruang, kuota. Backend menolak jika **ruang + hari + jam_mulai + periode** bentrok.
4. **Mahasiswa + Jadwal (+ Periode) → KST:** Pengambilan kelas oleh mahasiswa (`mahasiswa_id`, `jadwal_id`, `periode_id`). Ada `unique index (mahasiswa_id, jadwal_id)` supaya tidak bisa ambil kelas yang sama 2x, plus cek kuota kelas.
5. **Jadwal → Tugas (berisi `submissions[]`):** Tugas menempel ke `jadwal_id`. Saat submit tugas, backend cek `Kst.exists({ mahasiswa_id, jadwal_id })` — hanya peserta KST kelas itu yang boleh mengumpulkan.
6. **KST → Nilai:** Nilai menempel ke `kst_id` (`unique: true`), otomatis membawa `mahasiswa_id`, `jadwal_id`, `periode_id`. Backend menghitung `nilai_akhir = 0.3*tugas + 0.3*uts + 0.4*uas` dan menentukan `grade` (A–E).
7. **User → Login (JWT):** Menyimpan `email`, `password` (hash `bcryptjs`), dan `role` (`admin` / `dosen` / `mahasiswa`).

---

## 3. Peta Alur Request di Kode (Dari Klik Tombol sampai Database)

1. **User klik di Browser (`frontend/src/pages/*`):**
   - Halaman dilindungi oleh **`ProtectedRoute.jsx`** (cek `token` di `localStorage` dan `allowedRoles`).
2. **Kirim Request lewat `frontend/src/services/api.jsx`:**
   - Mengarah ke `VITE_API_URL` (`https://tas-flame.vercel.app/api`).
   - **Axios Request Interceptor** otomatis menyisipkan header `Authorization: Bearer <token>`.
3. **Masuk ke `backend/server.js`:**
   - `cors()` mengizinkan request dari domain frontend (Vercel/Cloudflare).
   - `connectDB()` memastikan koneksi ke **MongoDB Atlas (`TR_SIAKAD`)** aktif.
   - Request diarahkan ke file route terkait (`/api/fakultas`, `/api/kst`, dll.).
4. **Dicegat `backend/middleware/authMiddleware.js`:**
   - **`authMiddleware`** → verifikasi JWT (`jwt.verify`), ambil user dari DB, simpan di `req.user` (jika tidak valid → `401`).
   - **`authorizeRoles("admin")`** → cek `req.user.role` (jika tidak sesuai → `403`).
5. **Diproses di `backend/routes/*.js` → `backend/models/*.js` → MongoDB Atlas:**
   - Validasi input & aturan bisnis → simpan/ambil data di collection MongoDB (`user`, `fakultas`, `prodi`, `mahasiswa`, `dosen`, `mata_kuliah`, `periode`, `jadwal`, `kst`, `tugas`, `nilai`) → kirim respon JSON ke React.

---

## 4. Contoh Pertanyaan Dosen & Jawaban Cepat
- **T: Kenapa pakai Reference (`ObjectId`) di MongoDB tapi `Tugas.submissions` pakai Embedded?**
  **J:** Data master & KST/Nilai saling berelasi banyak arah, jadi pakai Reference agar tidak duplikat. Sedangkan `submissions` selalu tampil bersama tugasnya, jadi Embedded lebih cepat dibaca.
- **T: Di mana cek bentrok jadwal & rumus nilai akhir?**
  **J:** Di backend (`jadwalRoutes.js` & `nilaiRoutes.js`), bukan di frontend, supaya aman tidak bisa diakali dari browser.
- **T: Bagaimana cara kerja role `admin`, `dosen`, `mahasiswa`?**
  **J:** Di frontend `AppLayout` & `ProtectedRoute` menyembunyikan menu yang bukan haknya; di backend `authorizeRoles` tetap mengunci endpoint API agar tidak bisa ditembak lewat Postman.
