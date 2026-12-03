const mongoose = require("mongoose");

const kstSchema = new mongoose.Schema(
  {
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
    status: {
      type: String,
      enum: ["Terdaftar", "Batal"],
      default: "Terdaftar",
    },
  },
  { timestamps: true, collection: "kst" }
);

// Cegah mahasiswa mengambil jadwal kelas yang sama dua kali
kstSchema.index({ mahasiswa_id: 1, jadwal_id: 1 }, { unique: true });

module.exports = mongoose.model("Kst", kstSchema);
