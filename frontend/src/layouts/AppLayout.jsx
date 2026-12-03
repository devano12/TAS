import { NavLink, Outlet, useNavigate } from "react-router";
import { getStoredUser } from "../services/api";

const masterLinks = [
  { to: "/master/users", label: "User" },
  { to: "/master/fakultas", label: "Fakultas" },
  { to: "/master/prodi", label: "Program Studi" },
  { to: "/master/mahasiswa", label: "Mahasiswa" },
  { to: "/master/dosen", label: "Dosen" },
  { to: "/master/mata-kuliah", label: "Mata Kuliah" },
  { to: "/master/periode", label: "Periode Kuliah" },
  { to: "/master/jadwal", label: "Jadwal Kuliah" },
];

const akademikLinks = [
  { to: "/kst", label: "KST (Kartu Studi Tetap)" },
  { to: "/tugas", label: "Tugas Perkuliahan" },
  { to: "/nilai", label: "Penilaian" },
];

const AppLayout = () => {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const navClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 md:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 bg-slate-900 text-white md:w-64">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h1 className="text-lg font-bold tracking-wide">SIAKAD UKSW</h1>
            <p className="text-xs text-slate-400">FTI — PBP 2026</p>
          </div>
          <span className="rounded-full bg-blue-600/20 px-2.5 py-0.5 text-xs font-semibold uppercase text-blue-300">
            {user.role || "user"}
          </span>
        </div>

        <nav className="space-y-5 p-4">
          <div>
            <NavLink to="/dashboard" className={navClass}>
              Dashboard
            </NavLink>
          </div>

          {user.role === "admin" && (
            <div>
              <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Data Master (8)
              </p>
              <div className="space-y-1">
                {masterLinks.map((item) => (
                  <NavLink key={item.to} to={item.to} className={navClass}>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Proses Akademik
            </p>
            <div className="space-y-1">
              {akademikLinks.map((item) => (
                <NavLink key={item.to} to={item.to} className={navClass}>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        </nav>

        <div className="border-t border-slate-800 p-4">
          <p className="truncate text-sm font-semibold text-white">
            {user.name || "Pengguna"}
          </p>
          <p className="truncate text-xs text-slate-400">{user.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full rounded-lg border border-red-400/70 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500 hover:text-white"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-auto p-5 md:p-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
