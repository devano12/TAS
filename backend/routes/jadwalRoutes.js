const express = require("express");
const Jadwal = require("../models/Jadwal");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.query.periode_id) filter.periode_id = req.query.periode_id;
    if (req.query.dosen_id) filter.dosen_id = req.query.dosen_id;

    const data = await Jadwal.find(filter)
      .populate("mata_kuliah_id", "kode nama sks")
      .populate("dosen_id", "nidn nama")
      .populate("periode_id", "kode nama is_active")
      .sort({ hari: 1, jam_mulai: 1 });
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const {
      mata_kuliah_id,
      dosen_id,
      periode_id,
      kelas,
      hari,
      jam_mulai,
      jam_selesai,
      ruang,
      kuota,
    } = req.body;

    if (!mata_kuliah_id || !dosen_id || !periode_id || !kelas || !hari || !jam_mulai || !jam_selesai || !ruang) {
      return res.status(400).json({ message: "Semua data jadwal kuliah wajib diisi" });
    }

    // Validasi bentrok ruang & waktu pada periode yang sama
    const bentrok = await Jadwal.findOne({
      periode_id,
      hari,
      ruang: ruang.trim(),
      jam_mulai: jam_mulai.trim(),
    });
    if (bentrok) {
      return res.status(400).json({
        message: `Jadwal bentrok di ruang ${ruang} pada hari ${hari} jam ${jam_mulai}`,
      });
    }

    const created = await Jadwal.create({
      mata_kuliah_id,
      dosen_id,
      periode_id,
      kelas: kelas.trim().toUpperCase(),
      hari,
      jam_mulai: jam_mulai.trim(),
      jam_selesai: jam_selesai.trim(),
      ruang: ruang.trim(),
      kuota: Number(kuota || 40),
    });

    await created.populate([
      { path: "mata_kuliah_id", select: "kode nama sks" },
      { path: "dosen_id", select: "nidn nama" },
      { path: "periode_id", select: "kode nama" },
    ]);

    return res.status(201).json({ message: "Jadwal kuliah berhasil ditambahkan", data: created });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.put("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const updated = await Jadwal.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate("mata_kuliah_id", "kode nama sks")
      .populate("dosen_id", "nidn nama")
      .populate("periode_id", "kode nama");
    if (!updated) return res.status(404).json({ message: "Jadwal tidak ditemukan" });
    return res.json({ message: "Jadwal kuliah berhasil diperbarui", data: updated });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.delete("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const deleted = await Jadwal.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Jadwal tidak ditemukan" });
    return res.json({ message: "Jadwal kuliah berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
