const dns = require("dns");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

// Pastikan DNS SRV MongoDB Atlas tidak terblokir DNS ISP (lokal)
if (!process.env.VERCEL) {
  try {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
  } catch {
    // Abaikan jika environment tidak mengizinkan override DNS
  }
}

dotenv.config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const fakultasRoutes = require("./routes/fakultasRoutes");
const prodiRoutes = require("./routes/prodiRoutes");
const mahasiswaRoutes = require("./routes/mahasiswaRoutes");
const dosenRoutes = require("./routes/dosenRoutes");
const mataKuliahRoutes = require("./routes/mataKuliahRoutes");
const periodeRoutes = require("./routes/periodeRoutes");
const jadwalRoutes = require("./routes/jadwalRoutes");
const kstRoutes = require("./routes/kstRoutes");
const tugasRoutes = require("./routes/tugasRoutes");
const nilaiRoutes = require("./routes/nilaiRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Koneksi MongoDB (aman untuk serverless Vercel maupun server lokal/PM2)
let cachedPromise = null;
async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!cachedPromise) {
    cachedPromise = mongoose.connect(process.env.MONGO_URI);
  }
  await cachedPromise;
  return mongoose.connection;
}

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    return res.status(500).json({
      message: "Database connection error",
      error: error.message,
    });
  }
});

app.get("/", (req, res) => {
  res.json({
    message: "SIAKAD FTI UKSW RESTful API is running",
    version: "1.0.0",
  });
});

// Auth & Data Master (8 modul)
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/fakultas", fakultasRoutes);
app.use("/api/prodi", prodiRoutes);
app.use("/api/mahasiswa", mahasiswaRoutes);
app.use("/api/dosen", dosenRoutes);
app.use("/api/mata-kuliah", mataKuliahRoutes);
app.use("/api/periode", periodeRoutes);
app.use("/api/jadwal", jadwalRoutes);

// Proses Akademik (3 modul)
app.use("/api/kst", kstRoutes);
app.use("/api/tugas", tugasRoutes);
app.use("/api/nilai", nilaiRoutes);

if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      console.log("MongoDB connected:", mongoose.connection.name);
      const port = process.env.PORT || 5000;
      app.listen(port, () => {
        console.log(`SIAKAD API running on http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.error("MongoDB connection error:", error.message);
    });
}

module.exports = app;
