const express = require("express");
const MataKuliah = require("../models/MataKuliah");
const Prodi = require("../models/Prodi");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const data = await MataKuliah.find().populate("prodi_id", "kode nama").sort({ kode: 1 });
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kode, nama, sks, prodi_id } = req.body;
    if (!kode || !nama || !sks || !prodi_id) {
      return res.status(400).json({ message: "Kode, nama, SKS, dan prodi wajib diisi" });
    }
    const prodi = await Prodi.findById(prodi_id);
    if (!prodi) return res.status(404).json({ message: "Program studi tidak ditemukan" });

    const created = await MataKuliah.create({
      kode: kode.trim().toUpperCase(),
      nama: nama.trim(),
      sks: Number(sks),
      prodi_id,
    });
    await created.populate("prodi_id", "kode nama");
    return res.status(201).json({ message: "Mata kuliah berhasil ditambahkan", data: created });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Kode mata kuliah sudah digunakan" });
    }
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.put("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kode, nama, sks, prodi_id } = req.body;
    const updated = await MataKuliah.findByIdAndUpdate(
      req.params.id,
      {
        ...(kode && { kode: kode.trim().toUpperCase() }),
        ...(nama && { nama: nama.trim() }),
        ...(sks && { sks: Number(sks) }),
        ...(prodi_id && { prodi_id }),
      },
      { new: true }
    ).populate("prodi_id", "kode nama");
    if (!updated) return res.status(404).json({ message: "Mata kuliah tidak ditemukan" });
    return res.json({ message: "Mata kuliah berhasil diperbarui", data: updated });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.delete("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const deleted = await MataKuliah.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Mata kuliah tidak ditemukan" });
    return res.json({ message: "Mata kuliah berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
