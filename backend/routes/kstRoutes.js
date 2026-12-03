const express = require("express");
const Kst = require("../models/Kst");
const Jadwal = require("../models/Jadwal");
const Mahasiswa = require("../models/Mahasiswa");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/kst (filter by ?mahasiswa_id=&periode_id=&jadwal_id=)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.query.mahasiswa_id) filter.mahasiswa_id = req.query.mahasiswa_id;
    if (req.query.periode_id) filter.periode_id = req.query.periode_id;
    if (req.query.jadwal_id) filter.jadwal_id = req.query.jadwal_id;

    // Jika role mahasiswa, hanya lihat KST miliknya
    if (req.user.role === "mahasiswa") {
      const mhs = await Mahasiswa.findOne({
        $or: [{ user_id: req.user._id }, { email: req.user.email }],
      });
      if (mhs) filter.mahasiswa_id = mhs._id;
    }

    const data = await Kst.find(filter)
      .populate("mahasiswa_id", "nim nama")
      .populate("periode_id", "kode nama")
      .populate({
        path: "jadwal_id",
        populate: [
          { path: "mata_kuliah_id", select: "kode nama sks" },
          { path: "dosen_id", select: "nidn nama" },
        ],
      })
      .sort({ createdAt: -1 });

    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST /api/kst (Admin atau Mahasiswa mengisi KST)
router.post("/", authMiddleware, authorizeRoles("admin", "mahasiswa"), async (req, res) => {
  try {
    let { mahasiswa_id, jadwal_id } = req.body;

    if (req.user.role === "mahasiswa") {
      const mhs = await Mahasiswa.findOne({
        $or: [{ user_id: req.user._id }, { email: req.user.email }],
      });
      if (!mhs) return res.status(404).json({ message: "Profil mahasiswa tidak ditemukan" });
      mahasiswa_id = mhs._id;
    }

    if (!mahasiswa_id || !jadwal_id) {
      return res.status(400).json({ message: "Mahasiswa dan jadwal kuliah wajib dipilih" });
    }

    const jadwal = await Jadwal.findById(jadwal_id);
    if (!jadwal) return res.status(404).json({ message: "Jadwal kuliah tidak ditemukan" });

    // Cek kapasitas kuota kelas
    const pesertaCount = await Kst.countDocuments({ jadwal_id, status: "Terdaftar" });
    if (pesertaCount >= jadwal.kuota) {
      return res.status(400).json({ message: "Kuota kelas sudah penuh" });
    }

    const created = await Kst.create({
      mahasiswa_id,
      jadwal_id,
      periode_id: jadwal.periode_id,
      status: "Terdaftar",
    });

    await created.populate([
      { path: "mahasiswa_id", select: "nim nama" },
      { path: "periode_id", select: "kode nama" },
      {
        path: "jadwal_id",
        populate: [
          { path: "mata_kuliah_id", select: "kode nama sks" },
          { path: "dosen_id", select: "nidn nama" },
        ],
      },
    ]);

    return res.status(201).json({ message: "KST berhasil ditambahkan", data: created });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Mahasiswa sudah mengambil jadwal kelas ini" });
    }
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/kst/:id (Hapus / batalkan pengambilan KST)
router.delete("/:id", authMiddleware, authorizeRoles("admin", "mahasiswa"), async (req, res) => {
  try {
    const deleted = await Kst.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Data KST tidak ditemukan" });
    return res.json({ message: "Data KST berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
