const mongoose = require("mongoose");

const periodeSchema = new mongoose.Schema(
  {
    kode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    nama: { type: String, required: true, trim: true },
    tahun_akademik: { type: String, required: true, trim: true },
    semester: { type: String, enum: ["Ganjil", "Genap", "Antara"], required: true },
    is_active: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "periode" }
);

module.exports = mongoose.model("Periode", periodeSchema);
