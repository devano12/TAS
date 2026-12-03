import { useEffect, useState } from "react";
import api, { getStoredUser } from "../services/api";

const KstPage = () => {
  const user = getStoredUser();
  const [kstList, setKstList] = useState([]);
  const [mahasiswaList, setMahasiswaList] = useState([]);
  const [jadwalList, setJadwalList] = useState([]);
  const [form, setForm] = useState({ mahasiswa_id: "", jadwal_id: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      const [kstRes, mhsRes, jadRes] = await Promise.all([
        api.get("/kst"),
        api.get("/mahasiswa"),
        api.get("/jadwal"),
      ]);
      setKstList(kstRes.data.data || []);
      setMahasiswaList(mhsRes.data.data || []);
      setJadwalList(jadRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat data KST.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/kst", form);
      setSuccess("Pengambilan mata kuliah (KST) berhasil disimpan.");
      setForm({ mahasiswa_id: "", jadwal_id: "" });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan KST.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Batalkan pengambilan kelas KST ini?")) return;
    try {
      await api.delete(`/kst/${id}`);
      setSuccess("Data KST berhasil dihapus.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus KST.");
    }
  };

  const totalSks = kstList.reduce(
    (sum, item) => sum + Number(item.jadwal_id?.mata_kuliah_id?.sks || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Kartu Studi Tetap (KST)
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pencatatan pengambilan mata kuliah mahasiswa pada jadwal & periode aktif.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {(user.role === "admin" || user.role === "mahasiswa") && (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="bg-blue-600 px-6 py-3.5">
            <h2 className="text-sm font-semibold text-white">
              Ambil Kelas / Tambah KST
            </h2>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-4 p-6 md:grid-cols-3">
            {user.role === "admin" && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mahasiswa
                </label>
                <select
                  value={form.mahasiswa_id}
                  onChange={(e) => setForm((f) => ({ ...f, mahasiswa_id: e.target.value }))}
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">-- Pilih Mahasiswa --</option>
                  {mahasiswaList.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.nim} - {m.nama}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={user.role === "mahasiswa" ? "md:col-span-2" : ""}>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Jadwal Kelas Mata Kuliah
              </label>
              <select
                value={form.jadwal_id}
                onChange={(e) => setForm((f) => ({ ...f, jadwal_id: e.target.value }))}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pilih Jadwal Kuliah --</option>
                {jadwalList.map((j) => (
                  <option key={j._id} value={j._id}>
                    {j.mata_kuliah_id?.kode} {j.mata_kuliah_id?.nama} ({j.kelas}) - {j.hari}{" "}
                    {j.jam_mulai} [{j.periode_id?.kode}]
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                + Simpan KST
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between bg-slate-900 px-6 py-3.5 text-white">
          <h2 className="text-sm font-semibold">Daftar Pengambilan KST ({kstList.length})</h2>
          {user.role === "mahasiswa" && (
            <span className="text-xs font-semibold text-blue-300">
              Total SKS Diambil: {totalSks} SKS
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-sm text-slate-500">Memuat KST...</div>
        ) : kstList.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">Belum ada data KST.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-bold uppercase text-slate-500">Mahasiswa</th>
                  <th className="px-5 py-3 text-left text-xs font-bold uppercase text-slate-500">Mata Kuliah & Kelas</th>
                  <th className="px-5 py-3 text-left text-xs font-bold uppercase text-slate-500">SKS</th>
                  <th className="px-5 py-3 text-left text-xs font-bold uppercase text-slate-500">Jadwal & Dosen</th>
                  <th className="px-5 py-3 text-left text-xs font-bold uppercase text-slate-500">Periode</th>
                  {(user.role === "admin" || user.role === "mahasiswa") && (
                    <th className="px-5 py-3 text-right text-xs font-bold uppercase text-slate-500">Aksi</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {kstList.map((k) => (
                  <tr key={k._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      {k.mahasiswa_id?.nim} — {k.mahasiswa_id?.nama}
                    </td>
                    <td className="px-5 py-3 text-slate-700">
                      {k.jadwal_id?.mata_kuliah_id?.kode} {k.jadwal_id?.mata_kuliah_id?.nama} (
                      {k.jadwal_id?.kelas})
                    </td>
                    <td className="px-5 py-3 text-slate-700">
                      {k.jadwal_id?.mata_kuliah_id?.sks || 0}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {k.jadwal_id?.hari} {k.jadwal_id?.jam_mulai}-{k.jadwal_id?.jam_selesai} (
                      {k.jadwal_id?.dosen_id?.nama})
                    </td>
                    <td className="px-5 py-3 text-slate-600">{k.periode_id?.kode}</td>
                    {(user.role === "admin" || user.role === "mahasiswa") && (
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(k._id)}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Hapus
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default KstPage;
