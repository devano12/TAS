const express = require("express");
const Category = require("../models/Category");
const { authMiddleware, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/categories
router.get("/", authMiddleware, async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.json({ data: categories });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST /api/categories (Admin)
router.post("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Nama kategori wajib diisi" });
    }

    const existing = await Category.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ message: "Kategori sudah ada" });
    }

    const category = await Category.create({ name: name.trim() });
    return res.status(201).json({
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// PUT /api/categories/:id (Admin)
router.put("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Nama kategori wajib diisi" });
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name: name.trim() },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    return res.json({
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/categories/:id (Admin)
router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    return res.json({ message: "Category deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
