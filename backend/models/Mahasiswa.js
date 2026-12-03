const mongoose = require("mongoose");

const mahasiswaSchema = new mongoose.Schema(
  {
    nim: { type: String, required: true, unique: true, trim: true },
    nama: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    angkatan: { type: Number, required: true },
    prodi_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prodi",
      required: true,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true, collection: "mahasiswa" }
);

module.exports = mongoose.model("Mahasiswa", mahasiswaSchema);
