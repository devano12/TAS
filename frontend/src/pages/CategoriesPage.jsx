import { useEffect, useState } from "react";
import api from "../services/api";

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat kategori.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setName("");
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Nama kategori wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing._id}`, { name: name.trim() });
        setSuccess("Kategori berhasil diperbarui.");
      } else {
        await api.post("/categories", { name: name.trim() });
        setSuccess("Kategori berhasil ditambahkan.");
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan kategori.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/categories/${cat._id}`);
      if (editing?._id === cat._id) resetForm();
      setSuccess("Kategori berhasil dihapus.");
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus kategori.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Master Kategori</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola kategori produk untuk pengelompokan menu kasir.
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

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="bg-blue-600 px-6 py-4">
          <h2 className="text-base font-semibold text-white">
            {editing ? "Edit Kategori" : "Tambah Kategori"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 p-6">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Minuman, Makanan, Snack"
            className="min-w-64 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-300"
          >
            {isSaving ? "Menyimpan..." : editing ? "Update" : "Simpan"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg bg-slate-200 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-300"
            >
              Batal
            </button>
          )}
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="bg-slate-900 px-6 py-4">
          <h2 className="text-base font-semibold text-white">
            Daftar Kategori
          </h2>
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-slate-500">Memuat data...</div>
        ) : categories.length === 0 ? (
          <div className="p-6 text-center text-slate-500">
            Belum ada kategori.
          </div>
        ) : (
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                  Nama Kategori
                </th>
                <th className="px-6 py-3 text-right text-xs font-bold uppercase text-slate-500">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {categories.map((cat) => (
                <tr key={cat._id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {cat.name}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(cat);
                        setName(cat.name);
                      }}
                      className="mr-2 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-amber-600"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default CategoriesPage;
