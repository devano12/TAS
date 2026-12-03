const express = require("express");
const Tugas = require("../models/Tugas");
const Kst = require("../models/Kst");
const Mahasiswa = require("../models/Mahasiswa");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/tugas (daftar tugas + submissions)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const filter = req.query.jadwal_id ? { jadwal_id: req.query.jadwal_id } : {};
    const data = await Tugas.find(filter)
      .populate({
        path: "jadwal_id",
        populate: [
          { path: "mata_kuliah_id", select: "kode nama" },
          { path: "dosen_id", select: "nama" },
          { path: "periode_id", select: "kode nama" },
        ],
      })
      .populate("submissions.mahasiswa_id", "nim nama")
      .sort({ deadline: 1 });

    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST /api/tugas (Admin / Dosen membuat tugas untuk jadwal kelas)
router.post("/", authMiddleware, authorizeRoles("admin", "dosen"), async (req, res) => {
  try {
    const { jadwal_id, judul, deskripsi, deadline } = req.body;
    if (!jadwal_id || !judul || !deadline) {
      return res.status(400).json({ message: "Jadwal, judul tugas, dan deadline wajib diisi" });
    }

    const created = await Tugas.create({
      jadwal_id,
      judul: judul.trim(),
      deskripsi: (deskripsi || "").trim(),
      deadline: new Date(deadline),
      submissions: [],
    });

    await created.populate({
      path: "jadwal_id",
      populate: [{ path: "mata_kuliah_id", select: "kode nama" }],
    });

    return res.status(201).json({ message: "Tugas berhasil dibuat", data: created });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// PUT /api/tugas/:id (Admin / Dosen edit tugas)
router.put("/:id", authMiddleware, authorizeRoles("admin", "dosen"), async (req, res) => {
  try {
    const { judul, deskripsi, deadline } = req.body;
    const updated = await Tugas.findByIdAndUpdate(
      req.params.id,
      {
        ...(judul && { judul: judul.trim() }),
        ...(deskripsi !== undefined && { deskripsi: deskripsi.trim() }),
        ...(deadline && { deadline: new Date(deadline) }),
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Tugas tidak ditemukan" });
    return res.json({ message: "Tugas berhasil diperbarui", data: updated });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST /api/tugas/:id/submit (Catat pengumpulan tugas peserta KST — bisa disimulasikan Admin/Dosen/Mahasiswa)
router.post("/:id/submit", authMiddleware, async (req, res) => {
  try {
    const tugas = await Tugas.findById(req.params.id);
    if (!tugas) return res.status(404).json({ message: "Tugas tidak ditemukan" });

    let { mahasiswa_id, link_jawaban, catatan, skor, status } = req.body;

    if (req.user.role === "mahasiswa") {
      const mhs = await Mahasiswa.findOne({
        $or: [{ user_id: req.user._id }, { email: req.user.email }],
      });
      if (!mhs) return res.status(404).json({ message: "Profil mahasiswa tidak ditemukan" });
      mahasiswa_id = mhs._id;
    }

    if (!mahasiswa_id) {
      return res.status(400).json({ message: "Mahasiswa peserta wajib dipilih" });
    }

    // Validasi bahwa mahasiswa terdaftar di KST jadwal ini
    const terdaftar = await Kst.exists({
      mahasiswa_id,
      jadwal_id: tugas.jadwal_id,
      status: "Terdaftar",
    });
    if (!terdaftar) {
      return res.status(400).json({
        message: "Mahasiswa belum terdaftar di KST kelas ini",
      });
    }

    const existingIdx = tugas.submissions.findIndex(
      (s) => s.mahasiswa_id.toString() === mahasiswa_id.toString()
    );

    const payload = {
      mahasiswa_id,
      link_jawaban: (link_jawaban || "").trim(),
      catatan: (catatan || "").trim(),
      skor: skor !== undefined && skor !== "" && skor !== null ? Number(skor) : null,
      status:
        status ||
        (skor !== undefined && skor !== "" && skor !== null ? "Dinilai" : "Dikumpulkan"),
      submitted_at: new Date(),
    };

    if (existingIdx >= 0) {
      tugas.submissions[existingIdx] = { ...tugas.submissions[existingIdx].toObject(), ...payload };
    } else {
      tugas.submissions.push(payload);
    }

    await tugas.save();
    await tugas.populate("submissions.mahasiswa_id", "nim nama");

    return res.json({ message: "Pengumpulan tugas berhasil dicatat", data: tugas });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/tugas/:id
router.delete("/:id", authMiddleware, authorizeRoles("admin", "dosen"), async (req, res) => {
  try {
    const deleted = await Tugas.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Tugas tidak ditemukan" });
    return res.json({ message: "Tugas berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
