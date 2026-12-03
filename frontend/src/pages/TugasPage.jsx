import { useEffect, useState } from "react";
import api, { getStoredUser } from "../services/api";

const TugasPage = () => {
  const user = getStoredUser();
  const [tugasList, setTugasList] = useState([]);
  const [jadwalList, setJadwalList] = useState([]);
  const [kstList, setKstList] = useState([]);
  const [form, setForm] = useState({ jadwal_id: "", judul: "", deskripsi: "", deadline: "" });
  const [activeTugas, setActiveTugas] = useState(null);
  const [subForm, setSubForm] = useState({ mahasiswa_id: "", link_jawaban: "", catatan: "", skor: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      const [tRes, jRes, kRes] = await Promise.all([
        api.get("/tugas"),
        api.get("/jadwal"),
        api.get("/kst"),
      ]);
      setTugasList(tRes.data.data || []);
      setJadwalList(jRes.data.data || []);
      setKstList(kRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat data tugas.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTugas = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/tugas", form);
      setSuccess("Tugas berhasil dibuat.");
      setForm({ jadwal_id: "", judul: "", deskripsi: "", deadline: "" });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal membuat tugas.");
    }
  };

  const handleSubmitJawaban = async (e) => {
    e.preventDefault();
    if (!activeTugas) return;
    setError("");
    setSuccess("");
    try {
      await api.post(`/tugas/${activeTugas._id}/submit`, subForm);
      setSuccess("Pengumpulan tugas peserta KST berhasil dicatat.");
      setActiveTugas(null);
      setSubForm({ mahasiswa_id: "", link_jawaban: "", catatan: "", skor: "" });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mencatat pengumpulan tugas.");
    }
  };

  const handleDeleteTugas = async (id) => {
    if (!window.confirm("Hapus tugas ini?")) return;
    try {
      await api.delete(`/tugas/${id}`);
      setSuccess("Tugas berhasil dihapus.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus tugas.");
    }
  };

  const pesertaKelas = activeTugas
    ? kstList.filter((k) => k.jadwal_id?._id === activeTugas.jadwal_id?._id)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tugas Perkuliahan</h1>
        <p className="mt-1 text-sm text-slate-500">
          Pengelolaan penugasan per kelas/jadwal dan pencatatan pengumpulan peserta KST.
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
            <h2 className="text-sm font-semibold text-white">Buat Tugas Baru</h2>
          </div>
          <form onSubmit={handleCreateTugas} className="grid gap-4 p-6 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Jadwal Mata Kuliah
              </label>
              <select
                value={form.jadwal_id}
                onChange={(e) => setForm((f) => ({ ...f, jadwal_id: e.target.value }))}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Pilih Kelas --</option>
                {jadwalList.map((j) => (
                  <option key={j._id} value={j._id}>
                    {j.mata_kuliah_id?.kode} {j.mata_kuliah_id?.nama} ({j.kelas})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Deadline
              </label>
              <input
                type="datetime-local"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Judul Tugas
              </label>
              <input
                type="text"
                value={form.judul}
                onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                placeholder="Contoh: Tugas 1 - Normalisasi Database"
                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Deskripsi
              </label>
              <input
                type="text"
                value={form.deskripsi}
                onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
                placeholder="Instruksi singkat tugas"
                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                + Simpan Tugas
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Daftar Tugas */}
      <div className="space-y-4">
        {tugasList.map((t) => (
          <div key={t._id} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  {t.jadwal_id?.mata_kuliah_id?.kode} {t.jadwal_id?.mata_kuliah_id?.nama} (
                  {t.jadwal_id?.kelas})
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">{t.judul}</h3>
                <p className="mt-1 text-sm text-slate-600">{t.deskripsi || "-"}</p>
                <p className="mt-2 text-xs font-semibold text-red-600">
                  Deadline: {new Date(t.deadline).toLocaleString("id-ID")}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTugas(t)}
                  className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  {user.role === "mahasiswa" ? "Kumpulkan Tugas" : "+ Catat Pengumpulan"}
                </button>
                {(user.role === "admin" || user.role === "dosen") && (
                  <button
                    type="button"
                    onClick={() => handleDeleteTugas(t._id)}
                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-bold uppercase text-slate-500">
                Pengumpulan Peserta KST ({t.submissions?.length || 0})
              </p>
              {!t.submissions || t.submissions.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada pengumpulan.</p>
              ) : (
                <div className="space-y-2">
                  {t.submissions.map((s) => (
                    <div
                      key={s._id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3.5 py-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900">
                          {s.mahasiswa_id?.nim} — {s.mahasiswa_id?.nama}
                        </span>
                        {s.link_jawaban && (
                          <span className="ml-2 text-blue-600">({s.link_jawaban})</span>
                        )}
                        {s.catatan && <p className="text-slate-500">{s.catatan}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-700">
                          {s.status}
                        </span>
                        {s.skor !== null && s.skor !== undefined && (
                          <span className="font-bold text-slate-900">Skor: {s.skor}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal Pengumpulan Tugas */}
      {activeTugas && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">
              Pengumpulan: {activeTugas.judul}
            </h3>
            <form onSubmit={handleSubmitJawaban} className="mt-4 space-y-3">
              {user.role !== "mahasiswa" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Peserta KST Kelas Ini
                  </label>
                  <select
                    value={subForm.mahasiswa_id}
                    onChange={(e) => setSubForm((f) => ({ ...f, mahasiswa_id: e.target.value }))}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">-- Pilih Mahasiswa Peserta --</option>
                    {pesertaKelas.map((k) => (
                      <option key={k._id} value={k.mahasiswa_id?._id}>
                        {k.mahasiswa_id?.nim} - {k.mahasiswa_id?.nama}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Link Jawaban / Repo
                </label>
                <input
                  type="text"
                  value={subForm.link_jawaban}
                  onChange={(e) => setSubForm((f) => ({ ...f, link_jawaban: e.target.value }))}
                  placeholder="https://github.com/..."
                  className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Catatan
                </label>
                <input
                  type="text"
                  value={subForm.catatan}
                  onChange={(e) => setSubForm((f) => ({ ...f, catatan: e.target.value }))}
                  placeholder="Catatan pengumpulan"
                  className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {user.role !== "mahasiswa" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Skor Tugas (0-100, opsional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={subForm.skor}
                    onChange={(e) => setSubForm((f) => ({ ...f, skor: e.target.value }))}
                    className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTugas(null)}
                  className="flex-1 rounded-lg bg-slate-200 py-2 text-sm font-semibold text-slate-700"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TugasPage;
