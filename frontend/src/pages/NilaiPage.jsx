import { useEffect, useState } from "react";
import api, { getStoredUser } from "../services/api";

const NilaiPage = () => {
  const user = getStoredUser();
  const [nilaiList, setNilaiList] = useState([]);
  const [kstList, setKstList] = useState([]);
  const [form, setForm] = useState({
    kst_id: "",
    nilai_tugas: "",
    nilai_uts: "",
    nilai_uas: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      const [nRes, kRes] = await Promise.all([api.get("/nilai"), api.get("/kst")]);
      setNilaiList(nRes.data.data || []);
      setKstList(kRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat data nilai.");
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
      await api.post("/nilai", form);
      setSuccess("Nilai mahasiswa berhasil disimpan (nilai akhir & grade dihitung otomatis).");
      setForm({ kst_id: "", nilai_tugas: "", nilai_uts: "", nilai_uas: "" });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan nilai.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus data nilai ini?")) return;
    try {
      await api.delete(`/nilai/${id}`);
      setSuccess("Nilai berhasil dihapus.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus nilai.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Penilaian Mahasiswa</h1>
        <p className="mt-1 text-sm text-slate-500">
          Pemberian nilai berdasarkan peserta KST & periode (Bobot: Tugas 30%, UTS 30%, UAS 40%).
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

      {(user.role === "admin" || user.role === "dosen") && (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="bg-blue-600 px-6 py-3.5">
            <h2 className="text-sm font-semibold text-white">Input / Update Nilai</h2>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 p-6 md:grid-cols-5">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Peserta KST
              </label>
              <select
                value={form.kst_id}
                onChange={(e) => setForm((f) => ({ ...f, kst_id: e.target.value }))}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pilih Peserta KST --</option>
                {kstList.map((k) => (
                  <option key={k._id} value={k._id}>
                    {k.mahasiswa_id?.nim} {k.mahasiswa_id?.nama} — {k.jadwal_id?.mata_kuliah_id?.kode} ({k.periode_id?.kode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tugas (30%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.nilai_tugas}
                onChange={(e) => setForm((f) => ({ ...f, nilai_tugas: e.target.value }))}
                placeholder="0-100"
                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                UTS (30%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.nilai_uts}
                onChange={(e) => setForm((f) => ({ ...f, nilai_uts: e.target.value }))}
                placeholder="0-100"
                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                UAS (40%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.nilai_uas}
                onChange={(e) => setForm((f) => ({ ...f, nilai_uas: e.target.value }))}
                placeholder="0-100"
                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-5">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Simpan Nilai
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="bg-slate-900 px-6 py-3.5 text-white">
          <h2 className="text-sm font-semibold">Rekap Nilai Akademik ({nilaiList.length})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase text-slate-500">Mahasiswa</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase text-slate-500">Mata Kuliah</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase text-slate-500">Periode</th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase text-slate-500">Tugas / UTS / UAS</th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase text-slate-500">Akhir</th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase text-slate-500">Grade</th>
                {(user.role === "admin" || user.role === "dosen") && (
                  <th className="px-5 py-3 text-right text-xs font-bold uppercase text-slate-500">Aksi</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {nilaiList.map((n) => (
                <tr key={n._id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-semibold text-slate-900">
                    {n.mahasiswa_id?.nim} — {n.mahasiswa_id?.nama}
                  </td>
                  <td className="px-5 py-3 text-slate-700">
                    {n.jadwal_id?.mata_kuliah_id?.kode} {n.jadwal_id?.mata_kuliah_id?.nama}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{n.periode_id?.kode}</td>
                  <td className="px-5 py-3 text-center text-slate-600">
                    {n.nilai_tugas} / {n.nilai_uts} / {n.nilai_uas}
                  </td>
                  <td className="px-5 py-3 text-center font-bold text-slate-900">
                    {n.nilai_akhir}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {n.grade}
                    </span>
                  </td>
                  {(user.role === "admin" || user.role === "dosen") && (
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(n._id)}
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
      </div>
    </div>
  );
};

export default NilaiPage;
