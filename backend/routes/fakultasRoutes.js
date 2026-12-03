const express = require("express");
const Fakultas = require("../models/Fakultas");
const Prodi = require("../models/Prodi");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const data = await Fakultas.find().sort({ kode: 1 });
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kode, nama } = req.body;
    if (!kode || !nama) {
      return res.status(400).json({ message: "Kode dan nama fakultas wajib diisi" });
    }
    const exists = await Fakultas.findOne({ kode: kode.trim().toUpperCase() });
    if (exists) return res.status(400).json({ message: "Kode fakultas sudah digunakan" });

    const created = await Fakultas.create({
      kode: kode.trim().toUpperCase(),
      nama: nama.trim(),
    });
    return res.status(201).json({ message: "Fakultas berhasil ditambahkan", data: created });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.put("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kode, nama } = req.body;
    const updated = await Fakultas.findByIdAndUpdate(
      req.params.id,
      {
        ...(kode && { kode: kode.trim().toUpperCase() }),
        ...(nama && { nama: nama.trim() }),
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Fakultas tidak ditemukan" });
    return res.json({ message: "Fakultas berhasil diperbarui", data: updated });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.delete("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const hasProdi = await Prodi.exists({ fakultas_id: req.params.id });
    if (hasProdi) {
      return res.status(400).json({ message: "Fakultas masih memiliki Program Studi terkait" });
    }
    const deleted = await Fakultas.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Fakultas tidak ditemukan" });
    return res.json({ message: "Fakultas berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
