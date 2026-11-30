import { useEffect, useState } from "react";
import api, { formatRupiah } from "../services/api";

const TransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    total_transactions: 0,
    total_revenue: 0,
  });
  const [selectedTrx, setSelectedTrx] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const res = await api.get("/transactions");
        setTransactions(res.data.data || []);
        setSummary(
          res.data.summary || { total_transactions: 0, total_revenue: 0 }
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Gagal memuat riwayat transaksi."
        );
      } finally {
        setIsLoading(false);
      }
    };
    loadTransactions();
  }, []);

  const openDetail = async (id) => {
    try {
      const res = await api.get(`/transactions/${id}`);
      setSelectedTrx(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat detail struk.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Riwayat Transaksi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Total {summary.total_transactions} transaksi • Pendapatan{" "}
            <span className="font-bold text-emerald-600">
              {formatRupiah(summary.total_revenue)}
            </span>
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="bg-slate-900 px-6 py-4">
          <h2 className="text-base font-semibold text-white">
            Daftar Transaksi
          </h2>
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-slate-500">
            Memuat transaksi...
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-6 text-center text-slate-500">
            Belum ada transaksi.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                    Invoice
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                    Kasir
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                    Metode
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold uppercase text-slate-500">
                    Total
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold uppercase text-slate-500">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {transactions.map((trx) => (
                  <tr key={trx._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono font-semibold text-slate-900">
                      {trx.invoice_number}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {new Date(trx.createdAt).toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {trx.user_id?.name || "-"}
                    </td>
                    <td className="px-6 py-4 uppercase text-slate-600">
                      {trx.payment_method}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-emerald-600">
                      {formatRupiah(trx.total_amount)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(trx._id)}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Lihat Struk
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedTrx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="border-b border-dashed border-slate-300 pb-4 text-center">
              <h3 className="text-lg font-bold text-slate-900">
                DETAIL STRUK
              </h3>
              <p className="font-mono text-xs text-slate-600">
                {selectedTrx.invoice_number}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Kasir: {selectedTrx.user_id?.name || "-"}
              </p>
            </div>

            <div className="my-4 space-y-2 border-b border-dashed border-slate-300 pb-4 text-sm">
              {(selectedTrx.items || []).map((item) => (
                <div key={item._id} className="flex justify-between">
                  <span>
                    {item.product_id?.name || "Produk"} x{item.qty}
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
                <span>{formatRupiah(selectedTrx.total_amount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Metode</span>
                <span className="uppercase">{selectedTrx.payment_method}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Bayar</span>
                <span>{formatRupiah(selectedTrx.paid_amount)}</span>
              </div>
              <div className="flex justify-between font-semibold text-emerald-600">
                <span>Kembali</span>
                <span>{formatRupiah(selectedTrx.change_amount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTrx(null)}
              className="mt-6 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsPage;
