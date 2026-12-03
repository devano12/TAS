const express = require("express");
const Dosen = require("../models/Dosen");
const Prodi = require("../models/Prodi");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const data = await Dosen.find().populate("prodi_id", "kode nama").sort({ nama: 1 });
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { nidn, nama, email, prodi_id } = req.body;
    if (!nidn || !nama || !email || !prodi_id) {
      return res.status(400).json({ message: "NIDN, nama, email, dan prodi wajib diisi" });
    }
    const prodi = await Prodi.findById(prodi_id);
    if (!prodi) return res.status(404).json({ message: "Program studi tidak ditemukan" });

    const created = await Dosen.create({
      nidn: nidn.trim(),
      nama: nama.trim(),
      email: email.toLowerCase().trim(),
      prodi_id,
    });
    await created.populate("prodi_id", "kode nama");
    return res.status(201).json({ message: "Dosen berhasil ditambahkan", data: created });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "NIDN atau email dosen sudah terdaftar" });
    }
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.put("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { nidn, nama, email, prodi_id } = req.body;
    const updated = await Dosen.findByIdAndUpdate(
      req.params.id,
      {
        ...(nidn && { nidn: nidn.trim() }),
        ...(nama && { nama: nama.trim() }),
        ...(email && { email: email.toLowerCase().trim() }),
        ...(prodi_id && { prodi_id }),
      },
      { new: true }
    ).populate("prodi_id", "kode nama");
    if (!updated) return res.status(404).json({ message: "Dosen tidak ditemukan" });
    return res.json({ message: "Dosen berhasil diperbarui", data: updated });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.delete("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const deleted = await Dosen.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Dosen tidak ditemukan" });
    return res.json({ message: "Dosen berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
