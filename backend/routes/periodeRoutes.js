const express = require("express");
const Periode = require("../models/Periode");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const data = await Periode.find().sort({ is_active: -1, kode: -1 });
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kode, nama, tahun_akademik, semester, is_active } = req.body;
    if (!kode || !nama || !tahun_akademik || !semester) {
      return res.status(400).json({ message: "Kode, nama, tahun akademik, dan semester wajib diisi" });
    }

    if (is_active) {
      await Periode.updateMany({}, { is_active: false });
    }

    const created = await Periode.create({
      kode: kode.trim().toUpperCase(),
      nama: nama.trim(),
      tahun_akademik: tahun_akademik.trim(),
      semester,
      is_active: Boolean(is_active),
    });
    return res.status(201).json({ message: "Periode kuliah berhasil ditambahkan", data: created });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Kode periode sudah digunakan" });
    }
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.put("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kode, nama, tahun_akademik, semester, is_active } = req.body;
    if (is_active) {
      await Periode.updateMany({ _id: { $ne: req.params.id } }, { is_active: false });
    }

    const updated = await Periode.findByIdAndUpdate(
      req.params.id,
      {
        ...(kode && { kode: kode.trim().toUpperCase() }),
        ...(nama && { nama: nama.trim() }),
        ...(tahun_akademik && { tahun_akademik: tahun_akademik.trim() }),
        ...(semester && { semester }),
        ...(is_active !== undefined && { is_active: Boolean(is_active) }),
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Periode kuliah tidak ditemukan" });
    return res.json({ message: "Periode kuliah berhasil diperbarui", data: updated });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.delete("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const deleted = await Periode.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Periode kuliah tidak ditemukan" });
    return res.json({ message: "Periode kuliah berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
