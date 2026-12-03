const mongoose = require("mongoose");

const fakultasSchema = new mongoose.Schema(
  {
    kode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    nama: { type: String, required: true, trim: true },
  },
  { timestamps: true, collection: "fakultas" }
);

module.exports = mongoose.model("Fakultas", fakultasSchema);
