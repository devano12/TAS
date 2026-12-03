const express = require("express");
const Mahasiswa = require("../models/Mahasiswa");
const Prodi = require("../models/Prodi");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const filter = req.query.prodi_id ? { prodi_id: req.query.prodi_id } : {};
    const data = await Mahasiswa.find(filter)
      .populate({ path: "prodi_id", select: "kode nama fakultas_id", populate: { path: "fakultas_id", select: "kode nama" } })
      .sort({ nim: 1 });
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { nim, nama, email, angkatan, prodi_id } = req.body;
    if (!nim || !nama || !email || !angkatan || !prodi_id) {
      return res.status(400).json({ message: "NIM, nama, email, angkatan, dan prodi wajib diisi" });
    }
    const prodi = await Prodi.findById(prodi_id);
    if (!prodi) return res.status(404).json({ message: "Program studi tidak ditemukan" });

    const created = await Mahasiswa.create({
      nim: nim.trim(),
      nama: nama.trim(),
      email: email.toLowerCase().trim(),
      angkatan: Number(angkatan),
      prodi_id,
    });
    await created.populate("prodi_id", "kode nama");
    return res.status(201).json({ message: "Mahasiswa berhasil ditambahkan", data: created });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "NIM atau email mahasiswa sudah terdaftar" });
    }
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.put("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { nim, nama, email, angkatan, prodi_id } = req.body;
    const updated = await Mahasiswa.findByIdAndUpdate(
      req.params.id,
      {
        ...(nim && { nim: nim.trim() }),
        ...(nama && { nama: nama.trim() }),
        ...(email && { email: email.toLowerCase().trim() }),
        ...(angkatan && { angkatan: Number(angkatan) }),
        ...(prodi_id && { prodi_id }),
      },
      { new: true }
    ).populate("prodi_id", "kode nama");
    if (!updated) return res.status(404).json({ message: "Mahasiswa tidak ditemukan" });
    return res.json({ message: "Mahasiswa berhasil diperbarui", data: updated });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.delete("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const deleted = await Mahasiswa.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Mahasiswa tidak ditemukan" });
    return res.json({ message: "Mahasiswa berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
