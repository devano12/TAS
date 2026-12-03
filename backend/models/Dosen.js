const mongoose = require("mongoose");

const dosenSchema = new mongoose.Schema(
  {
    nidn: { type: String, required: true, unique: true, trim: true },
    nama: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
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
  { timestamps: true, collection: "dosen" }
);

module.exports = mongoose.model("Dosen", dosenSchema);
