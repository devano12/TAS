const express = require("express");
const Nilai = require("../models/Nilai");
const Kst = require("../models/Kst");
const Mahasiswa = require("../models/Mahasiswa");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

const hitungGrade = (nilaiAkhir) => {
  if (nilaiAkhir >= 85) return "A";
  if (nilaiAkhir >= 80) return "AB";
  if (nilaiAkhir >= 75) return "B";
  if (nilaiAkhir >= 70) return "BC";
  if (nilaiAkhir >= 60) return "C";
  if (nilaiAkhir >= 50) return "D";
  return "E";
};

// GET /api/nilai
router.get("/", authMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.query.periode_id) filter.periode_id = req.query.periode_id;
    if (req.query.jadwal_id) filter.jadwal_id = req.query.jadwal_id;
    if (req.query.mahasiswa_id) filter.mahasiswa_id = req.query.mahasiswa_id;

    if (req.user.role === "mahasiswa") {
      const mhs = await Mahasiswa.findOne({
        $or: [{ user_id: req.user._id }, { email: req.user.email }],
      });
      if (mhs) filter.mahasiswa_id = mhs._id;
    }

    const data = await Nilai.find(filter)
      .populate("mahasiswa_id", "nim nama")
      .populate("periode_id", "kode nama")
      .populate({
        path: "jadwal_id",
        populate: [
          { path: "mata_kuliah_id", select: "kode nama sks" },
          { path: "dosen_id", select: "nama" },
        ],
      })
      .sort({ updatedAt: -1 });

    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST /api/nilai (Input atau update nilai peserta KST — Admin / Dosen)
router.post("/", authMiddleware, authorizeRoles("admin", "dosen"), async (req, res) => {
  try {
    const { kst_id, nilai_tugas, nilai_uts, nilai_uas } = req.body;
    if (!kst_id) {
      return res.status(400).json({ message: "Peserta KST wajib dipilih" });
    }

    const kst = await Kst.findById(kst_id);
    if (!kst) return res.status(404).json({ message: "Data KST tidak ditemukan" });

    const t = Number(nilai_tugas || 0);
    const uts = Number(nilai_uts || 0);
    const uas = Number(nilai_uas || 0);

    if ([t, uts, uas].some((v) => isNaN(v) || v < 0 || v > 100)) {
      return res.status(400).json({ message: "Rentang nilai harus antara 0 sampai 100" });
    }

    // Bobot: Tugas 30%, UTS 30%, UAS 40%
    const nilaiAkhir = Math.round((t * 0.3 + uts * 0.3 + uas * 0.4) * 100) / 100;
    const grade = hitungGrade(nilaiAkhir);

    const saved = await Nilai.findOneAndUpdate(
      { kst_id: kst._id },
      {
        kst_id: kst._id,
        mahasiswa_id: kst.mahasiswa_id,
        jadwal_id: kst.jadwal_id,
        periode_id: kst.periode_id,
        nilai_tugas: t,
        nilai_uts: uts,
        nilai_uas: uas,
        nilai_akhir: nilaiAkhir,
        grade,
      },
      { upsert: true, new: true }
    )
      .populate("mahasiswa_id", "nim nama")
      .populate("periode_id", "kode nama")
      .populate({
        path: "jadwal_id",
        populate: [{ path: "mata_kuliah_id", select: "kode nama sks" }],
      });

    return res.status(201).json({ message: "Nilai berhasil disimpan", data: saved });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/nilai/:id
router.delete("/:id", authMiddleware, authorizeRoles("admin", "dosen"), async (req, res) => {
  try {
    const deleted = await Nilai.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Data nilai tidak ditemukan" });
    return res.json({ message: "Data nilai berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
