const dns = require("dns");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dns.setServers(["1.1.1.1", "8.8.8.8"]);
dotenv.config();

const User = require("./models/User");
const Fakultas = require("./models/Fakultas");
const Prodi = require("./models/Prodi");
const Mahasiswa = require("./models/Mahasiswa");
const Dosen = require("./models/Dosen");
const MataKuliah = require("./models/MataKuliah");
const Periode = require("./models/Periode");
const Jadwal = require("./models/Jadwal");
const Kst = require("./models/Kst");
const Tugas = require("./models/Tugas");
const Nilai = require("./models/Nilai");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB:", mongoose.connection.name);

    // Bersihkan data lama agar seed idempoten
    await Promise.all([
      User.deleteMany({}),
      Fakultas.deleteMany({}),
      Prodi.deleteMany({}),
      Mahasiswa.deleteMany({}),
      Dosen.deleteMany({}),
      MataKuliah.deleteMany({}),
      Periode.deleteMany({}),
      Jadwal.deleteMany({}),
      Kst.deleteMany({}),
      Tugas.deleteMany({}),
      Nilai.deleteMany({}),
    ]);

    const hash = await bcrypt.hash("password123", 10);

    // 1. Users (Admin, Dosen, Mahasiswa)
    const [adminUser, dosenUser, mhsUser1, mhsUser2] = await User.create([
      { name: "Admin SIAKAD", email: "admin@siakad.test", password: hash, role: "admin" },
      { name: "Angling Kusumandhita", email: "dosen@siakad.test", password: hash, role: "dosen" },
      { name: "Devano Saputra", email: "672023039@student.uksw.edu", password: hash, role: "mahasiswa" },
      { name: "Joan Hammed. S", email: "672023211@student.uksw.edu", password: hash, role: "mahasiswa" },
    ]);

    // 2. Fakultas
    const [fti, feb] = await Fakultas.create([
      { kode: "FTI", nama: "Fakultas Teknologi Informasi" },
      { kode: "FEB", nama: "Fakultas Ekonomika dan Bisnis" },
    ]);

    // 3. Prodi
    const [ti, si, mn] = await Prodi.create([
      { kode: "TI", nama: "S1 Teknik Informatika", fakultas_id: fti._id },
      { kode: "SI", nama: "S1 Sistem Informasi", fakultas_id: fti._id },
      { kode: "MN", nama: "S1 Manajemen", fakultas_id: feb._id },
    ]);

    // 4. Mahasiswa
    const [devano, joan] = await Mahasiswa.create([
      {
        nim: "672023039",
        nama: "Devano Saputra",
        email: "672023039@student.uksw.edu",
        angkatan: 2023,
        prodi_id: ti._id,
        user_id: mhsUser1._id,
      },
      {
        nim: "672023211",
        nama: "Joan Hammed. S",
        email: "672023211@student.uksw.edu",
        angkatan: 2023,
        prodi_id: ti._id,
        user_id: mhsUser2._id,
      },
    ]);

    // 5. Dosen
    const [pakAngling, buRina] = await Dosen.create([
      {
        nidn: "0615088501",
        nama: "Angling Kusumandhita, S.T., M.M.",
        email: "dosen@siakad.test",
        prodi_id: ti._id,
        user_id: dosenUser._id,
      },
      {
        nidn: "0620049002",
        nama: "Rina Wijaya, M.Kom.",
        email: "rina@siakad.test",
        prodi_id: si._id,
      },
    ]);

    // 6. Mata Kuliah
    const [mkPbp, mkDb, mkWeb] = await MataKuliah.create([
      { kode: "TC719", nama: "Pemrograman Berorientasi Platform", sks: 3, prodi_id: ti._id },
      { kode: "TC401", nama: "Basis Data Lanjut", sks: 3, prodi_id: ti._id },
      { kode: "SI305", nama: "Analisis & Perancangan Sistem", sks: 3, prodi_id: si._id },
    ]);

    // 7. Periode Kuliah
    const [periodeAktif] = await Periode.create([
      {
        kode: "20261",
        nama: "Semester Ganjil 2026/2027",
        tahun_akademik: "2026/2027",
        semester: "Ganjil",
        is_active: true,
      },
      {
        kode: "20252",
        nama: "Semester Genap 2025/2026",
        tahun_akademik: "2025/2026",
        semester: "Genap",
        is_active: false,
      },
    ]);

    // 8. Jadwal Kuliah
    const [jadwalPbp, jadwalDb] = await Jadwal.create([
      {
        mata_kuliah_id: mkPbp._id,
        dosen_id: pakAngling._id,
        periode_id: periodeAktif._id,
        kelas: "B",
        hari: "Selasa",
        jam_mulai: "13:00",
        jam_selesai: "15:30",
        ruang: "FTI-462",
        kuota: 40,
      },
      {
        mata_kuliah_id: mkDb._id,
        dosen_id: buRina._id,
        periode_id: periodeAktif._id,
        kelas: "A",
        hari: "Kamis",
        jam_mulai: "09:00",
        jam_selesai: "11:30",
        ruang: "FTI-305",
        kuota: 35,
      },
    ]);

    // 9. KST (Kartu Studi Tetap)
    const [kst1, kst2, kst3] = await Kst.create([
      { mahasiswa_id: devano._id, jadwal_id: jadwalPbp._id, periode_id: periodeAktif._id, status: "Terdaftar" },
      { mahasiswa_id: joan._id, jadwal_id: jadwalPbp._id, periode_id: periodeAktif._id, status: "Terdaftar" },
      { mahasiswa_id: devano._id, jadwal_id: jadwalDb._id, periode_id: periodeAktif._id, status: "Terdaftar" },
    ]);

    // 10. Tugas + Pengumpulan Peserta KST
    await Tugas.create([
      {
        jadwal_id: jadwalPbp._id,
        judul: "Tugas Rancang SIAKAD Web",
        deskripsi: "Bangun aplikasi SIAKAD berbasis React + Express + MongoDB beserta dokumen SRS.",
        deadline: new Date("2026-12-08T23:59:00Z"),
        submissions: [
          {
            mahasiswa_id: devano._id,
            status: "Dinilai",
            link_jawaban: "https://github.com/devano12/TAS",
            catatan: "Backend & Frontend SIAKAD selesai",
            skor: 92,
          },
          {
            mahasiswa_id: joan._id,
            status: "Dikumpulkan",
            link_jawaban: "https://github.com/devano12/TAS",
            catatan: "SRS & Pengujian API selesai",
            skor: null,
          },
        ],
      },
    ]);

    // 11. Penilaian
    await Nilai.create([
      {
        kst_id: kst1._id,
        mahasiswa_id: devano._id,
        jadwal_id: jadwalPbp._id,
        periode_id: periodeAktif._id,
        nilai_tugas: 92,
        nilai_uts: 88,
        nilai_uas: 90,
        nilai_akhir: 90,
        grade: "A",
      },
      {
        kst_id: kst2._id,
        mahasiswa_id: joan._id,
        jadwal_id: jadwalPbp._id,
        periode_id: periodeAktif._id,
        nilai_tugas: 86,
        nilai_uts: 82,
        nilai_uas: 85,
        nilai_akhir: 84.4,
        grade: "AB",
      },
    ]);

    console.log("SEED SIAKAD BERHASIL!");
    console.log("Admin    : admin@siakad.test / password123");
    console.log("Dosen    : dosen@siakad.test / password123");
    console.log("Mahasiswa: 672023039@student.uksw.edu / password123");
    process.exit(0);
  } catch (error) {
    console.error("SEED GAGAL:", error.message);
    process.exit(1);
  }
}

seed();
