import { useEffect, useState } from "react";
import { Link } from "react-router";
import api, { formatRupiah } from "../services/api";

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalTransactions: 0,
    totalRevenue: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      try {
        const [prodRes, catRes, trxRes] = await Promise.all([
          api.get("/products"),
          api.get("/categories"),
          api.get("/transactions"),
        ]);

        if (!ignore) {
          setStats({
            totalProducts: prodRes.data.data?.length || 0,
            totalCategories: catRes.data.data?.length || 0,
            totalTransactions: trxRes.data.summary?.total_transactions || 0,
            totalRevenue: trxRes.data.summary?.total_revenue || 0,
          });
          setRecentTransactions((trxRes.data.data || []).slice(0, 5));
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadDashboard();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Selamat Datang, {user.name || "Pengguna"}!
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ringkasan operasional S1TI POS Web ({user.role || "kasir"}).
          </p>
        </div>

        <Link
          to="/pos"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          + Buka Kasir (POS)
        </Link>
      </div>

      {isLoading ? (
        <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm ring-1 ring-slate-200">
          Memuat ringkasan...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm font-medium text-slate-500">
                Total Pendapatan
              </p>
              <p className="mt-2 text-2xl font-bold text-emerald-600">
                {formatRupiah(stats.totalRevenue)}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm font-medium text-slate-500">
                Total Transaksi
              </p>
              <p className="mt-2 text-2xl font-bold text-blue-600">
                {stats.totalTransactions}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm font-medium text-slate-500">Total Produk</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {stats.totalProducts}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm font-medium text-slate-500">
                Total Kategori
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {stats.totalCategories}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center justify-between bg-slate-900 px-6 py-4">
              <h2 className="text-base font-semibold text-white">
                Transaksi Terbaru
              </h2>
              <Link
                to="/transactions"
                className="text-xs font-medium text-blue-300 hover:underline"
              >
                Lihat Semua →
              </Link>
            </div>

            {recentTransactions.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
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
                        Kasir
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase text-slate-500">
                        Metode
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-bold uppercase text-slate-500">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {recentTransactions.map((trx) => (
                      <tr key={trx._id}>
                        <td className="px-6 py-3 font-mono font-semibold text-slate-900">
                          {trx.invoice_number}
                        </td>
                        <td className="px-6 py-3 text-slate-600">
                          {trx.user_id?.name || "-"}
                        </td>
                        <td className="px-6 py-3 uppercase text-slate-600">
                          {trx.payment_method}
                        </td>
                        <td className="px-6 py-3 text-right font-semibold text-emerald-600">
                          {formatRupiah(trx.total_amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
