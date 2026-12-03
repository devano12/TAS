import { useEffect, useState } from "react";
import { useParams } from "react-router";
import api from "../services/api";

const CONFIGS = {
  users: {
    title: "Data Master: User",
    endpoint: "/users",
    fields: [
      { name: "name", label: "Nama", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "password", label: "Password (kosongkan jika tidak ubah)", type: "password", requiredOnCreate: true },
      { name: "role", label: "Role", type: "select", options: ["admin", "dosen", "mahasiswa"], required: true },
    ],
    columns: [
      { label: "Nama", render: (r) => r.name || "-" },
      { label: "Email", render: (r) => r.email || "-" },
      { label: "Role", render: (r) => (r.role ? r.role.toUpperCase() : "-") },
    ],
  },
  fakultas: {
    title: "Data Master: Fakultas",
    endpoint: "/fakultas",
    fields: [
      { name: "kode", label: "Kode Fakultas", type: "text", placeholder: "FTI", required: true },
      { name: "nama", label: "Nama Fakultas", type: "text", placeholder: "Fakultas Teknologi Informasi", required: true },
    ],
    columns: [
      { label: "Kode", render: (r) => r.kode },
      { label: "Nama Fakultas", render: (r) => r.nama },
    ],
  },
  prodi: {
    title: "Data Master: Program Studi (Prodi)",
    endpoint: "/prodi",
    relations: { fakultas_id: "/fakultas" },
    fields: [
      { name: "kode", label: "Kode Prodi", type: "text", placeholder: "TI", required: true },
      { name: "nama", label: "Nama Prodi", type: "text", placeholder: "S1 Teknik Informatika", required: true },
      { name: "fakultas_id", label: "Fakultas", type: "relation", relKey: "fakultas_id", labelFn: (o) => `${o.kode} - ${o.nama}`, required: true },
    ],
    columns: [
      { label: "Kode", render: (r) => r.kode },
      { label: "Program Studi", render: (r) => r.nama },
      { label: "Fakultas", render: (r) => r.fakultas_id?.nama || "-" },
    ],
  },
  mahasiswa: {
    title: "Data Master: Mahasiswa",
    endpoint: "/mahasiswa",
    relations: { prodi_id: "/prodi" },
    fields: [
      { name: "nim", label: "NIM", type: "text", placeholder: "672023039", required: true },
      { name: "nama", label: "Nama Mahasiswa", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "angkatan", label: "Angkatan", type: "number", placeholder: "2023", required: true },
      { name: "prodi_id", label: "Program Studi", type: "relation", relKey: "prodi_id", labelFn: (o) => `${o.kode} - ${o.nama}`, required: true },
    ],
    columns: [
      { label: "NIM", render: (r) => r.nim },
      { label: "Nama", render: (r) => r.nama },
      { label: "Email", render: (r) => r.email },
      { label: "Angkatan", render: (r) => r.angkatan },
      { label: "Prodi", render: (r) => r.prodi_id?.nama || "-" },
    ],
  },
  dosen: {
    title: "Data Master: Dosen",
    endpoint: "/dosen",
    relations: { prodi_id: "/prodi" },
    fields: [
      { name: "nidn", label: "NIDN", type: "text", placeholder: "0615088501", required: true },
      { name: "nama", label: "Nama Dosen", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "prodi_id", label: "Program Studi", type: "relation", relKey: "prodi_id", labelFn: (o) => `${o.kode} - ${o.nama}`, required: true },
    ],
    columns: [
      { label: "NIDN", render: (r) => r.nidn },
      { label: "Nama Dosen", render: (r) => r.nama },
      { label: "Email", render: (r) => r.email },
      { label: "Prodi", render: (r) => r.prodi_id?.nama || "-" },
    ],
  },
  "mata-kuliah": {
    title: "Data Master: Mata Kuliah",
    endpoint: "/mata-kuliah",
    relations: { prodi_id: "/prodi" },
    fields: [
      { name: "kode", label: "Kode MK", type: "text", placeholder: "TC719", required: true },
      { name: "nama", label: "Nama Mata Kuliah", type: "text", required: true },
      { name: "sks", label: "SKS", type: "number", placeholder: "3", required: true },
      { name: "prodi_id", label: "Program Studi", type: "relation", relKey: "prodi_id", labelFn: (o) => `${o.kode} - ${o.nama}`, required: true },
    ],
    columns: [
      { label: "Kode", render: (r) => r.kode },
      { label: "Mata Kuliah", render: (r) => r.nama },
      { label: "SKS", render: (r) => r.sks },
      { label: "Prodi", render: (r) => r.prodi_id?.nama || "-" },
    ],
  },
  periode: {
    title: "Data Master: Periode Kuliah",
    endpoint: "/periode",
    fields: [
      { name: "kode", label: "Kode Periode", type: "text", placeholder: "20261", required: true },
      { name: "nama", label: "Nama Periode", type: "text", placeholder: "Semester Ganjil 2026/2027", required: true },
      { name: "tahun_akademik", label: "Tahun Akademik", type: "text", placeholder: "2026/2027", required: true },
      { name: "semester", label: "Semester", type: "select", options: ["Ganjil", "Genap", "Antara"], required: true },
      { name: "is_active", label: "Periode Aktif", type: "checkbox" },
    ],
    columns: [
      { label: "Kode", render: (r) => r.kode },
      { label: "Nama Periode", render: (r) => r.nama },
      { label: "Semester", render: (r) => r.semester },
      { label: "Status", render: (r) => (r.is_active ? "AKTIF" : "Non-Aktif") },
    ],
  },
  jadwal: {
    title: "Data Master: Jadwal Kuliah",
    endpoint: "/jadwal",
    relations: {
      mata_kuliah_id: "/mata-kuliah",
      dosen_id: "/dosen",
      periode_id: "/periode",
    },
    fields: [
      { name: "mata_kuliah_id", label: "Mata Kuliah", type: "relation", relKey: "mata_kuliah_id", labelFn: (o) => `${o.kode} - ${o.nama}`, required: true },
      { name: "dosen_id", label: "Dosen Pengampu", type: "relation", relKey: "dosen_id", labelFn: (o) => o.nama, required: true },
      { name: "periode_id", label: "Periode", type: "relation", relKey: "periode_id", labelFn: (o) => `${o.kode} - ${o.nama}`, required: true },
      { name: "kelas", label: "Kelas", type: "text", placeholder: "B", required: true },
      { name: "hari", label: "Hari", type: "select", options: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"], required: true },
      { name: "jam_mulai", label: "Jam Mulai", type: "text", placeholder: "13:00", required: true },
      { name: "jam_selesai", label: "Jam Selesai", type: "text", placeholder: "15:30", required: true },
      { name: "ruang", label: "Ruang", type: "text", placeholder: "FTI-462", required: true },
      { name: "kuota", label: "Kuota", type: "number", placeholder: "40", required: true },
    ],
    columns: [
      { label: "Mata Kuliah", render: (r) => `${r.mata_kuliah_id?.kode || ""} ${r.mata_kuliah_id?.nama || "-"} (${r.kelas})` },
      { label: "Dosen", render: (r) => r.dosen_id?.nama || "-" },
      { label: "Periode", render: (r) => r.periode_id?.kode || "-" },
      { label: "Waktu & Ruang", render: (r) => `${r.hari}, ${r.jam_mulai}-${r.jam_selesai} @ ${r.ruang}` },
      { label: "Kuota", render: (r) => r.kuota },
    ],
  },
};

const MasterDataPage = () => {
  const { resource } = useParams();
  const cfg = CONFIGS[resource];

  const [rows, setRows] = useState([]);
  const [loadedResource, setLoadedResource] = useState("");
  const [relOptions, setRelOptions] = useState({});
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const buildEmptyForm = (config) => {
    const empty = {};
    (config?.fields || []).forEach((f) => {
      empty[f.name] = f.type === "checkbox" ? false : "";
    });
    return empty;
  };

  const loadAll = async () => {
    if (!cfg) return;
    setIsLoading(true);
    setRows([]);
    setError("");
    try {
      const mainRes = await api.get(cfg.endpoint);
      setRows(mainRes.data.data || []);
      setLoadedResource(resource);

      if (cfg.relations) {
        const entries = await Promise.all(
          Object.entries(cfg.relations).map(async ([k, ep]) => {
            const r = await api.get(ep);
            return [k, r.data.data || []];
          })
        );
        setRelOptions(Object.fromEntries(entries));
      } else {
        setRelOptions({});
      }
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat data.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setForm(buildEmptyForm(cfg));
    setEditing(null);
    setError("");
    setSuccess("");
    loadAll();
  }, [resource]);

  if (!cfg) {
    return <div className="rounded-xl bg-white p-6 text-red-600">Modul tidak ditemukan.</div>;
  }

  const handleEdit = (row) => {
    setEditing(row);
    const next = {};
    cfg.fields.forEach((f) => {
      if (f.type === "password") {
        next[f.name] = "";
      } else if (f.type === "relation") {
        next[f.name] = row[f.name]?._id || row[f.name] || "";
      } else if (f.type === "checkbox") {
        next[f.name] = Boolean(row[f.name]);
      } else {
        next[f.name] = row[f.name] ?? "";
      }
    });
    setForm(next);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);
    try {
      if (editing) {
        await api.put(`${cfg.endpoint}/${editing._id}`, form);
        setSuccess("Data berhasil diperbarui.");
      } else {
        await api.post(cfg.endpoint, form);
        setSuccess("Data berhasil ditambahkan.");
      }
      setForm(buildEmptyForm(cfg));
      setEditing(null);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan data.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm("Yakin ingin menghapus data ini?")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`${cfg.endpoint}/${row._id}`);
      if (editing?._id === row._id) {
        setEditing(null);
        setForm(buildEmptyForm(cfg));
      }
      setSuccess("Data berhasil dihapus.");
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus data.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{cfg.title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola CRUD data master yang terintegrasi dengan REST API backend.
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

      {/* Form CRUD */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="bg-blue-600 px-6 py-3.5">
          <h2 className="text-sm font-semibold text-white">
            {editing ? "Edit Data" : "Tambah Data Baru"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cfg.fields.map((f) => (
              <div key={f.name} className={f.type === "checkbox" ? "flex items-center gap-2 pt-6" : ""}>
                {f.type === "checkbox" ? (
                  <>
                    <input
                      id={f.name}
                      type="checkbox"
                      checked={Boolean(form[f.name])}
                      onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.checked }))}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <label htmlFor={f.name} className="text-sm font-semibold text-slate-700">
                      {f.label}
                    </label>
                  </>
                ) : (
                  <>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {f.label}
                    </label>
                    {f.type === "select" ? (
                      <select
                        value={form[f.name] || ""}
                        onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                        className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                      >
                        <option value="">-- Pilih --</option>
                        {f.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : f.type === "relation" ? (
                      <select
                        value={form[f.name] || ""}
                        onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                        className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                      >
                        <option value="">-- Pilih {f.label} --</option>
                        {(relOptions[f.relKey] || []).map((opt) => (
                          <option key={opt._id} value={opt._id}>
                            {f.labelFn(opt)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={f.type}
                        value={form[f.name] ?? ""}
                        placeholder={f.placeholder || ""}
                        onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                        className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                      />
                    )}
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-blue-300"
            >
              {isSaving ? "Menyimpan..." : editing ? "Update" : "Simpan"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(buildEmptyForm(cfg));
                }}
                className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tabel Data */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="bg-slate-900 px-6 py-3.5">
          <h2 className="text-sm font-semibold text-white">
            Daftar Data ({rows.length})
          </h2>
        </div>

        {isLoading || loadedResource !== resource ? (
          <div className="p-6 text-center text-sm text-slate-500">Memuat data...</div>
        ) : rows.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">Belum ada data.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {cfg.columns.map((c) => (
                    <th key={c.label} className="px-5 py-3 text-left text-xs font-bold uppercase text-slate-500">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-5 py-3 text-right text-xs font-bold uppercase text-slate-500">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((row) => (
                  <tr key={row._id} className="hover:bg-slate-50">
                    {cfg.columns.map((c) => (
                      <td key={c.label} className="px-5 py-3 text-slate-700">
                        {c.render(row)}
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleEdit(row)}
                        className="mr-2 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row)}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        Hapus
                      </button>
                    </td>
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

export default MasterDataPage;
