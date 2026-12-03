# SIAKAD FTI UKSW — Tugas Rancang PBP 2026

Aplikasi **Sistem Informasi Akademik (SIAKAD)** berbasis web dengan arsitektur terpisah antara **Frontend (React + Vite + Tailwind CSS)** dan **Backend (Express.js + MongoDB Atlas + JWT)**.

## Anggota Kelompok
1. **Devano Saputra** — `672023039`
2. **Joan Hammed. S** — `672023211`

## Fitur Utama
- **Autentikasi JWT & Hak Akses Role:** `admin`, `dosen`, `mahasiswa`
- **8 Data Master (CRUD):** User, Fakultas, Program Studi, Mahasiswa, Dosen, Mata Kuliah, Periode Kuliah, Jadwal Kuliah (dengan validasi bentrok ruang & waktu)
- **3 Proses Akademik:**
  1. **KST (Kartu Studi Tetap)** — validasi kuota kelas & larangan duplikat kelas
  2. **Tugas Perkuliahan** — buat tugas per jadwal & catat pengumpulan/skor peserta KST
  3. **Penilaian** — input Tugas (30%), UTS (30%), UAS (40%) → hitung otomatis Nilai Akhir & Grade (A–E)

## Cara Menjalankan Lokal
### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env
# Isi MONGO_URI & JWT_SECRET di .env
npm install
npm run seed   # Isi data contoh (Admin, Dosen, Mahasiswa, Fakultas, Prodi, MK, Jadwal, KST, Tugas, Nilai)
npm run dev    # Jalan di http://localhost:5000
```

### 2. Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
# Isi VITE_API_URL=http://localhost:5000 (atau URL Cloudflare Tunnel backend)
npm install
npm run dev    # Jalan di http://localhost:5173
```

## Akun Demo (hasil `npm run seed`)
- **Admin:** `admin@siakad.test` / `password123`
- **Dosen:** `dosen@siakad.test` / `password123`
- **Mahasiswa:** `672023039@student.uksw.edu` / `password123`

## Deployment (Cloudflare)
- **Database:** MongoDB Atlas (`TR_SIAKAD`)
- **Backend:** PM2 + Cloudflare Tunnel (`cloudflared tunnel --url http://localhost:5000`)
- **Frontend:** Cloudflare Pages (Root directory: `frontend`, Build command: `npm run build`, Output directory: `dist`, Env: `VITE_API_URL=<URL_TUNNEL_BACKEND>`)

## Berkas Dokumentasi (`docs/`)
- `docs/SRS_SIAKAD_PBP_2026.docx` — Dokumen SRS lengkap (7 bagian + Pembagian Kerja)
- `docs/ERD_SIAKAD.png` — Diagram Collection / ERD 11 entitas
- `docs/UseCase_SIAKAD.png` — Use Case Diagram
- `docs/SIAKAD_Postman_Collection.json` — Koleksi pengujian API Postman
- `docs/PANDUAN_RESPONSI_INDIVIDU.md` — Panduan pemahaman kode & tanya-jawab responsi
