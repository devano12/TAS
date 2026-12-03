const mongoose = require("mongoose");

const jadwalSchema = new mongoose.Schema(
  {
    mata_kuliah_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MataKuliah",
      required: true,
    },
    dosen_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dosen",
      required: true,
    },
    periode_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Periode",
      required: true,
    },
    kelas: { type: String, required: true, trim: true, uppercase: true },
    hari: {
      type: String,
      enum: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
      required: true,
    },
    jam_mulai: { type: String, required: true, trim: true },
    jam_selesai: { type: String, required: true, trim: true },
    ruang: { type: String, required: true, trim: true },
    kuota: { type: Number, default: 40, min: 1 },
  },
  { timestamps: true, collection: "jadwal" }
);

module.exports = mongoose.model("Jadwal", jadwalSchema);
