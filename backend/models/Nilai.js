const mongoose = require("mongoose");

const nilaiSchema = new mongoose.Schema(
  {
    kst_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Kst",
      required: true,
      unique: true,
    },
    mahasiswa_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mahasiswa",
      required: true,
    },
    jadwal_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Jadwal",
      required: true,
    },
    periode_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Periode",
      required: true,
    },
    nilai_tugas: { type: Number, required: true, min: 0, max: 100, default: 0 },
    nilai_uts: { type: Number, required: true, min: 0, max: 100, default: 0 },
    nilai_uas: { type: Number, required: true, min: 0, max: 100, default: 0 },
    nilai_akhir: { type: Number, required: true, min: 0, max: 100, default: 0 },
    grade: {
      type: String,
      enum: ["A", "AB", "B", "BC", "C", "D", "E"],
      required: true,
    },
  },
  { timestamps: true, collection: "nilai" }
);

module.exports = mongoose.model("Nilai", nilaiSchema);
