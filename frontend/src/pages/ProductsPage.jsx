import { useEffect, useRef, useState } from "react";
import api, { formatRupiah, getImageUrl } from "../services/api";

const initialForm = {
  category_id: "",
  name: "",
  price: "",
  stock: "",
  image: null,
};

const ProductsPage = () => {
  const fileInputRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
      ]);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat data produk.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditing(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleEdit = (prod) => {
    setEditing(prod);
    setForm({
      category_id: prod.category_id?._id || prod.category_id || "",
      name: prod.name,
      price: String(prod.price),
      stock: String(prod.stock),
      image: null,
    });
    setError("");
    setSuccess("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.category_id || !form.name.trim() || form.price === "") {
      setError("Kategori, nama produk, dan harga wajib diisi.");
      return;
    }

    const formData = new FormData();
    formData.append("category_id", form.category_id);
    formData.append("name", form.name.trim());
    formData.append("price", form.price);
    formData.append("stock", form.stock || "0");
    if (form.image) formData.append("image", form.image);

    setIsSaving(true);
    try {
      if (editing) {
        await api.put(`/products/${editing._id}`, formData);
        setSuccess("Produk berhasil diperbarui.");
      } else {
        await api.post("/products", formData);
        setSuccess("Produk berhasil ditambahkan.");
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan produk.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (prod) => {
    if (!window.confirm(`Hapus produk "${prod.name}"?`)) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/products/${prod._id}`);
      if (editing?._id === prod._id) resetForm();
      setSuccess("Produk berhasil dihapus.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus produk.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Master Produk</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola daftar menu/barang, harga, stok, dan foto produk.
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
            {editing ? "Edit Produk" : "Tambah Produk"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Kategori
              </label>
              <select
                value={form.category_id}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category_id: e.target.value }))
                }
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-blue-500"
              >
                <option value="">-- Pilih Kategori --</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Nama Produk
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Contoh: Kopi Susu"
                className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Harga (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: e.target.value }))
                }
                placeholder="18000"
                className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Stok
              </label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stock: e.target.value }))
                }
                placeholder="20"
                className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Gambar
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                ref={fileInputRef}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    image: e.target.files?.[0] || null,
                  }))
                }
                className="block w-full cursor-pointer rounded-lg border border-slate-300 bg-white text-sm text-slate-600 file:mr-3 file:border-0 file:bg-slate-100 file:px-3 file:py-2.5 file:font-semibold"
              />
            </div>
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:bg-blue-300"
            >
              {isSaving
                ? "Menyimpan..."
                : editing
                ? "Update Produk"
                : "Simpan Produk"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg bg-slate-200 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-300"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="bg-slate-900 px-6 py-4">
          <h2 className="text-base font-semibold text-white">Daftar Produk</h2>
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-slate-500">Memuat produk...</div>
        ) : products.length === 0 ? (
          <div className="p-6 text-center text-slate-500">
            Belum ada produk.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                    Gambar
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                    Produk
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                    Kategori
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                    Harga
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                    Stok
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold uppercase text-slate-500">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50">
                    <td className="px-6 py-3">
                      {prod.image ? (
                        <img
                          src={getImageUrl(prod.image)}
                          alt={prod.name}
                          className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-slate-200 text-xs text-slate-500">
                          No Img
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-3 font-semibold text-slate-900">
                      {prod.name}
                    </td>
                    <td className="px-6 py-3 text-slate-600">
                      {prod.category_id?.name || "-"}
                    </td>
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {formatRupiah(prod.price)}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          prod.stock > 5
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {prod.stock}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleEdit(prod)}
                        className="mr-2 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-amber-600"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(prod)}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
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

export default ProductsPage;
