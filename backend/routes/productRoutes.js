const express = require("express");
const fs = require("fs");
const path = require("path");

const Product = require("../models/Product");
const { authMiddleware, adminOnly } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// GET /api/products (support filter ?category_id=&search=)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.query.category_id) {
      filter.category_id = req.query.category_id;
    }
    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: "i" };
    }

    const products = await Product.find(filter)
      .populate("category_id", "name")
      .sort({ createdAt: -1 });

    return res.json({ data: products });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET /api/products/:id
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category_id", "name");
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    return res.json({ data: product });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST /api/products (Admin + Multer upload)
router.post("/", authMiddleware, adminOnly, upload.single("image"), async (req, res) => {
  try {
    const { category_id, name, price, stock } = req.body;

    if (!category_id || !name || price === undefined) {
      return res.status(400).json({
        message: "category_id, name, and price are required",
      });
    }

    const product = await Product.create({
      category_id,
      name: name.trim(),
      price: Number(price),
      stock: Number(stock || 0),
      image: req.file ? req.file.path.replace(/\\/g, "/") : null,
    });

    await product.populate("category_id", "name");

    return res.status(201).json({
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// PUT /api/products/:id (Admin + optional new image)
router.put("/:id", authMiddleware, adminOnly, upload.single("image"), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const { category_id, name, price, stock } = req.body;

    if (category_id) product.category_id = category_id;
    if (name) product.name = name.trim();
    if (price !== undefined) product.price = Number(price);
    if (stock !== undefined) product.stock = Number(stock);

    if (req.file) {
      if (product.image) {
        const oldPath = path.join(__dirname, "..", product.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      product.image = req.file.path.replace(/\\/g, "/");
    }

    await product.save();
    await product.populate("category_id", "name");

    return res.json({
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/products/:id (Admin)
router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.image) {
      const oldPath = path.join(__dirname, "..", product.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    await product.deleteOne();
    return res.json({ message: "Product deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
