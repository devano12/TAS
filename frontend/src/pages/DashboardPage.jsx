import { useEffect, useState } from "react";
import { Link } from "react-router";
import api, { getStoredUser } from "../services/api";

const DashboardPage = () => {
  const user = getStoredUser();
  const [counts, setCounts] = useState({
    fakultas: 0,
    prodi: 0,
    mahasiswa: 0,
    dosen: 0,
    mataKuliah: 0,
    jadwal: 0,
    kst: 0,
    tugas: 0,
    nilai: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [f, p, m, d, mk, j, k, t, n] = await Promise.all([
          api.get("/fakultas"),
          api.get("/prodi"),
          api.get("/mahasiswa"),
          api.get("/dosen"),
          api.get("/mata-kuliah"),
          api.get("/jadwal"),
          api.get("/kst"),
          api.get("/tugas"),
          api.get("/nilai"),
        ]);
        setCounts({
          fakultas: f.data.data?.length || 0,
          prodi: p.data.data?.length || 0,
          mahasiswa: m.data.data?.length || 0,
          dosen: d.data.data?.length || 0,
          mataKuliah: mk.data.data?.length || 0,
          jadwal: j.data.data?.length || 0,
          kst: k.data.data?.length || 0,
          tugas: t.data.data?.length || 0,
          nilai: n.data.data?.length || 0,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    loadStats();
  }, []);

  const cards = [
    { label: "Fakultas", value: counts.fakultas, color: "text-blue-600", to: "/master/fakultas" },
    { label: "Program Studi", value: counts.prodi, color: "text-indigo-600", to: "/master/prodi" },
    { label: "Mahasiswa", value: counts.mahasiswa, color: "text-emerald-600", to: "/master/mahasiswa" },
    { label: "Dosen", value: counts.dosen, color: "text-cyan-600", to: "/master/dosen" },
    { label: "Mata Kuliah", value: counts.mataKuliah, color: "text-amber-600", to: "/master/mata-kuliah" },
    { label: "Jadwal Kuliah", value: counts.jadwal, color: "text-purple-600", to: "/master/jadwal" },
    { label: "Peserta KST", value: counts.kst, color: "text-blue-700", to: "/kst" },
    { label: "Tugas Kuliah", value: counts.tugas, color: "text-orange-600", to: "/tugas" },
    { label: "Data Penilaian", value: counts.nilai, color: "text-emerald-700", to: "/nilai" },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">
          Selamat Datang, {user.name || "Pengguna"}!
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Sistem Informasi Akademik (SIAKAD) FTI UKSW — Login sebagai{" "}
          <span className="font-semibold uppercase text-blue-600">{user.role}</span>.
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm ring-1 ring-slate-200">
          Memuat ringkasan akademik...
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.label}
              to={user.role === "admin" || !card.to.startsWith("/master") ? card.to : "/dashboard"}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-blue-400"
            >
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <p className={`mt-2 text-3xl font-bold ${card.color}`}>{card.value}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
