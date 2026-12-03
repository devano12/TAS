const mongoose = require("mongoose");

const mataKuliahSchema = new mongoose.Schema(
  {
    kode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    nama: { type: String, required: true, trim: true },
    sks: { type: Number, required: true, min: 1, max: 6 },
    prodi_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prodi",
      required: true,
    },
  },
  { timestamps: true, collection: "mata_kuliah" }
);

module.exports = mongoose.model("MataKuliah", mataKuliahSchema);
