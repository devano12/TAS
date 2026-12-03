const mongoose = require("mongoose");

const prodiSchema = new mongoose.Schema(
  {
    kode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    nama: { type: String, required: true, trim: true },
    fakultas_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Fakultas",
      required: true,
    },
  },
  { timestamps: true, collection: "prodi" }
);

module.exports = mongoose.model("Prodi", prodiSchema);
