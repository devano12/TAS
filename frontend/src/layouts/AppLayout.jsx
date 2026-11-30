import { NavLink, Outlet, useNavigate } from "react-router";

const AppLayout = () => {
  const navigate = useNavigate();

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const getNavLinkClass = ({ isActive }) => {
    const base = "rounded-lg px-3 py-2 text-sm font-medium transition";
    return isActive
      ? `${base} bg-blue-600 text-white`
      : `${base} text-slate-300 hover:bg-slate-800 hover:text-white`;
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900 text-white shadow">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-lg font-bold tracking-wide text-white">
              S1TI POS
            </span>

            <div className="flex flex-wrap items-center gap-1">
              <NavLink to="/dashboard" className={getNavLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/pos" className={getNavLinkClass}>
                Kasir (POS)
              </NavLink>
              {user.role === "admin" && (
                <>
                  <NavLink to="/categories" className={getNavLinkClass}>
                    Kategori
                  </NavLink>
                  <NavLink to="/products" className={getNavLinkClass}>
                    Produk
                  </NavLink>
                </>
              )}
              <NavLink to="/transactions" className={getNavLinkClass}>
                Riwayat
              </NavLink>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight text-white">
                {user.name || "Pengguna"}
              </p>
              <p className="text-xs uppercase tracking-wider text-blue-300">
                {user.role || "kasir"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-red-400 px-3.5 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
