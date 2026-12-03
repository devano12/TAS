const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
  {
    mahasiswa_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mahasiswa",
      required: true,
    },
    status: {
      type: String,
      enum: ["Belum", "Dikumpulkan", "Dinilai"],
      default: "Dikumpulkan",
    },
    link_jawaban: { type: String, default: "", trim: true },
    catatan: { type: String, default: "", trim: true },
    skor: { type: Number, min: 0, max: 100, default: null },
    submitted_at: { type: Date, default: Date.now },
  },
  { _id: true }
);

const tugasSchema = new mongoose.Schema(
  {
    jadwal_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Jadwal",
      required: true,
    },
    judul: { type: String, required: true, trim: true },
    deskripsi: { type: String, default: "", trim: true },
    deadline: { type: Date, required: true },
    submissions: [submissionSchema],
  },
  { timestamps: true, collection: "tugas" }
);

module.exports = mongoose.model("Tugas", tugasSchema);
