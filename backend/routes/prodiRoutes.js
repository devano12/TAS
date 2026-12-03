const express = require("express");
const Prodi = require("../models/Prodi");
const Fakultas = require("../models/Fakultas");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const filter = req.query.fakultas_id ? { fakultas_id: req.query.fakultas_id } : {};
    const data = await Prodi.find(filter).populate("fakultas_id", "kode nama").sort({ kode: 1 });
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kode, nama, fakultas_id } = req.body;
    if (!kode || !nama || !fakultas_id) {
      return res.status(400).json({ message: "Kode, nama, dan fakultas wajib diisi" });
    }
    const fak = await Fakultas.findById(fakultas_id);
    if (!fak) return res.status(404).json({ message: "Fakultas tidak ditemukan" });

    const created = await Prodi.create({
      kode: kode.trim().toUpperCase(),
      nama: nama.trim(),
      fakultas_id,
    });
    await created.populate("fakultas_id", "kode nama");
    return res.status(201).json({ message: "Prodi berhasil ditambahkan", data: created });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.put("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kode, nama, fakultas_id } = req.body;
    const updated = await Prodi.findByIdAndUpdate(
      req.params.id,
      {
        ...(kode && { kode: kode.trim().toUpperCase() }),
        ...(nama && { nama: nama.trim() }),
        ...(fakultas_id && { fakultas_id }),
      },
      { new: true }
    ).populate("fakultas_id", "kode nama");
    if (!updated) return res.status(404).json({ message: "Prodi tidak ditemukan" });
    return res.json({ message: "Prodi berhasil diperbarui", data: updated });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.delete("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const deleted = await Prodi.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Prodi tidak ditemukan" });
    return res.json({ message: "Prodi berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
