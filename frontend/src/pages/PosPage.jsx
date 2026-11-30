import { useEffect, useState } from "react";
import api, { formatRupiah, getImageUrl } from "../services/api";

const PosPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paidAmount, setPaidAmount] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const loadPosData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
      ]);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat katalog POS.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPosData();
  }, []);

  const filteredProducts = products.filter((prod) => {
    const matchCategory =
      !selectedCategory || prod.category_id?._id === selectedCategory;
    const matchSearch = prod.name.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const addToCart = (prod) => {
    setError("");
    if (prod.stock <= 0) {
      setError(`Stok "${prod.name}" habis.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === prod._id);
      if (existing) {
        if (existing.qty >= prod.stock) {
          setError(`Stok "${prod.name}" hanya tersisa ${prod.stock}.`);
          return prev;
        }
        return prev.map((item) =>
          item.product._id === prod._id
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }
      return [...prev, { product: prod, qty: 1 }];
    });
  };

  const updateQty = (productId, delta) => {
    setError("");
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product._id !== productId) return item;
          const nextQty = item.qty + delta;
          if (nextQty > item.product.stock) {
            setError(
              `Stok "${item.product.name}" hanya tersisa ${item.product.stock}.`
            );
            return item;
          }
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );

  const numericPaid =
    paymentMethod === "qris" ? totalAmount : Number(paidAmount || 0);
  const changeAmount = Math.max(0, numericPaid - totalAmount);

  const handleCheckout = async () => {
    setError("");
    if (cart.length === 0) {
      setError("Keranjang belanja masih kosong.");
      return;
    }

    if (paymentMethod === "cash" && numericPaid < totalAmount) {
      setError("Uang bayar kurang dari total belanja.");
      return;
    }

    setIsProcessing(true);
    try {
      const payload = {
        payment_method: paymentMethod,
        paid_amount: numericPaid,
        items: cart.map((item) => ({
          product_id: item.product._id,
          qty: item.qty,
        })),
      };

      const res = await api.post("/transactions", payload);
      const savedTrx = res.data.data;

      setReceipt({
        ...savedTrx,
        displayItems: cart.map((item) => ({
          name: item.product.name,
          qty: item.qty,
          price: item.product.price,
          subtotal: item.product.price * item.qty,
        })),
      });

      setCart([]);
      setPaidAmount("");
      await loadPosData();
    } catch (err) {
      setError(err.response?.data?.message || "Transaksi gagal diproses.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* KIRI: Katalog Produk */}
      <div className="space-y-4 lg:col-span-8">
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="min-w-48 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  selectedCategory === ""
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Semua
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    selectedCategory === cat._id
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-sm ring-1 ring-slate-200">
            Memuat katalog produk...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-sm ring-1 ring-slate-200">
            Produk tidak ditemukan.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {filteredProducts.map((prod) => (
              <button
                key={prod._id}
                type="button"
                onClick={() => addToCart(prod)}
                disabled={prod.stock <= 0}
                className="flex flex-col overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {prod.image ? (
                  <img
                    src={getImageUrl(prod.image)}
                    alt={prod.name}
                    className="h-32 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-32 w-full items-center justify-center bg-slate-100 text-xs font-medium text-slate-400">
                    No Image
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <span className="text-xs font-medium text-blue-600">
                      {prod.category_id?.name || "Umum"}
                    </span>
                    <h3 className="mt-0.5 font-bold text-slate-900">
                      {prod.name}
                    </h3>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      {formatRupiah(prod.price)}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                      Stok: {prod.stock}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* KANAN: Keranjang & Pembayaran */}
      <div className="lg:col-span-4">
        <div className="sticky top-20 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between bg-slate-900 px-5 py-4 text-white">
            <h2 className="font-semibold">Keranjang Belanja</h2>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs text-red-300 hover:underline"
              >
                Kosongkan
              </button>
            )}
          </div>

          <div className="p-5">
            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            {cart.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">
                Klik produk di sebelah kiri untuk menambahkan ke keranjang.
              </div>
            ) : (
              <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.product._id}
                    className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatRupiah(item.product.price)} x {item.qty}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.product._id, -1)}
                        className="h-7 w-7 rounded-md bg-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-300"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.product._id, 1)}
                        className="h-7 w-7 rounded-md bg-blue-600 text-sm font-bold text-white hover:bg-blue-700"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 space-y-4 border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between text-lg font-bold text-slate-900">
                <span>Total</span>
                <span className="text-blue-600">
                  {formatRupiah(totalAmount)}
                </span>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase text-slate-500">
                  Metode Pembayaran
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    className={`rounded-lg border py-2 text-sm font-semibold transition ${
                      paymentMethod === "cash"
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-slate-300 text-slate-600"
                    }`}
                  >
                    Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("qris")}
                    className={`rounded-lg border py-2 text-sm font-semibold transition ${
                      paymentMethod === "qris"
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-slate-300 text-slate-600"
                    }`}
                  >
                    QRIS
                  </button>
                </div>
              </div>

              {paymentMethod === "cash" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
                    Uang Bayar (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    placeholder="Masukkan nominal bayar"
                    className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-slate-500">Kembalian:</span>
                    <span className="font-bold text-emerald-600">
                      {formatRupiah(changeAmount)}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={isProcessing || cart.length === 0}
                onClick={handleCheckout}
                className="w-full rounded-xl bg-emerald-600 py-3 font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isProcessing ? "Memproses..." : "Bayar & Simpan Transaksi"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL STRUK */}
      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="border-b border-dashed border-slate-300 pb-4 text-center">
              <h3 className="text-xl font-bold text-slate-900">S1TI POS WEB</h3>
              <p className="text-xs text-slate-500">Struk Pembayaran</p>
              <p className="mt-1 font-mono text-xs font-semibold text-slate-700">
                {receipt.invoice_number}
              </p>
            </div>

            <div className="my-4 space-y-2 border-b border-dashed border-slate-300 pb-4 text-sm">
              {receipt.displayItems.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {item.name} x{item.qty}
                  </span>
                  <span className="font-medium">
                    {formatRupiah(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-sm">
              <div className="flex justify-between font-bold text-slate-900">
                <span>Total</span>
                <span>{formatRupiah(receipt.total_amount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Metode</span>
                <span className="uppercase">{receipt.payment_method}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Bayar</span>
                <span>{formatRupiah(receipt.paid_amount)}</span>
              </div>
              <div className="flex justify-between font-semibold text-emerald-600">
                <span>Kembali</span>
                <span>{formatRupiah(receipt.change_amount)}</span>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Cetak Struk
              </button>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PosPage;
