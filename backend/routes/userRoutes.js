const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/users (Admin)
router.get("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return res.json({ data: users });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST /api/users (Admin)
router.post("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Nama, email, dan password wajib diisi" });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(400).json({ message: "Email sudah terdaftar" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: ["admin", "dosen", "mahasiswa"].includes(role) ? role : "mahasiswa",
    });

    return res.status(201).json({
      message: "User berhasil ditambahkan",
      data: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// PUT /api/users/:id (Admin)
router.put("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

    const { name, email, password, role } = req.body;
    if (name) user.name = name.trim();
    if (email) user.email = email.toLowerCase().trim();
    if (["admin", "dosen", "mahasiswa"].includes(role)) user.role = role;
    if (password && password.trim()) {
      user.password = await bcrypt.hash(password.trim(), 10);
    }

    await user.save();
    return res.json({
      message: "User berhasil diperbarui",
      data: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/users/:id (Admin)
router.delete("/:id", authMiddleware, authorizeRoles("admin"), async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: "Tidak dapat menghapus akun sendiri" });
    }
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "User tidak ditemukan" });
    return res.json({ message: "User berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
