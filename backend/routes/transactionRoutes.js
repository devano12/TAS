const express = require("express");
const Product = require("../models/Product");
const Transaction = require("../models/Transaction");
const TransactionItem = require("../models/TransactionItem");
const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/transactions (Riwayat transaksi + ringkasan)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate("user_id", "name email role")
      .sort({ createdAt: -1 });

    const totalRevenue = transactions.reduce((sum, trx) => sum + trx.total_amount, 0);

    return res.json({
      summary: {
        total_transactions: transactions.length,
        total_revenue: totalRevenue,
      },
      data: transactions,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET /api/transactions/:id (Detail struk + daftar item)
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate(
      "user_id",
      "name email role"
    );

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const items = await TransactionItem.find({ transaction_id: transaction._id }).populate(
      "product_id",
      "name image"
    );

    return res.json({
      data: {
        ...transaction.toObject(),
        items,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST /api/transactions (Checkout kasir POS + otomatis potong stok)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { items, payment_method, paid_amount } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Keranjang belanja tidak boleh kosong" });
    }

    if (!["cash", "qris"].includes(payment_method)) {
      return res.status(400).json({ message: "Metode pembayaran harus cash atau qris" });
    }

    // Validasi produk & hitung total
    let totalAmount = 0;
    const preparedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product_id);
      if (!product) {
        return res.status(404).json({ message: `Produk tidak ditemukan: ${item.product_id}` });
      }

      const qty = Number(item.qty);
      if (!qty || qty < 1) {
        return res.status(400).json({ message: `Qty tidak valid untuk ${product.name}` });
      }

      if (product.stock < qty) {
        return res.status(400).json({
          message: `Stok ${product.name} tidak cukup (tersisa ${product.stock})`,
        });
      }

      const subtotal = product.price * qty;
      totalAmount += subtotal;

      preparedItems.push({
        product,
        qty,
        price: product.price,
        subtotal,
      });
    }

    const paid = payment_method === "qris" ? totalAmount : Number(paid_amount || 0);
    if (paid < totalAmount) {
      return res.status(400).json({
        message: "Uang bayar kurang dari total belanja",
      });
    }

    const changeAmount = paid - totalAmount;
    const invoiceNumber = `INV-${Date.now()}`;

    // Simpan header transaksi
    const transaction = await Transaction.create({
      invoice_number: invoiceNumber,
      user_id: req.user._id,
      total_amount: totalAmount,
      payment_method,
      paid_amount: paid,
      change_amount: changeAmount,
    });

    // Simpan detail item & kurangi stok produk
    const savedItems = [];
    for (const entry of preparedItems) {
      const trxItem = await TransactionItem.create({
        transaction_id: transaction._id,
        product_id: entry.product._id,
        qty: entry.qty,
        price: entry.price,
        subtotal: entry.subtotal,
      });
      savedItems.push(trxItem);

      entry.product.stock -= entry.qty;
      await entry.product.save();
    }

    return res.status(201).json({
      message: "Transaction successful",
      data: {
        ...transaction.toObject(),
        items: savedItems,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
