import { NavLink } from "react-router-dom";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const menus = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "🏠", permission: "dashboard.page" },
  { to: "/admin/mahasiswa", label: "Mahasiswa", icon: "🎓", permission: "mahasiswa.page" },
  { to: "/admin/dosen", label: "Dosen", icon: "🧑‍🏫", permission: "dosen.page" },
  { to: "/admin/matakuliah", label: "Matakuliah", icon: "📚", permission: "matakuliah.page" },
  { to: "/admin/users", label: "Users", icon: "👥", permission: "users.page" },
  { to: "/admin/kelas", label: "Kelas", icon: "🏫", permission: "kelas.page" },
  { to: "/admin/krs", label: "KRS", icon: "📝", permission: "krs.page" },
];

const Sidebar = () => {
  const { user } = useAuthStateContext();

  return (
    <aside className="bg-blue-800 text-white min-h-screen transition-all duration-300 w-20 lg:w-64">
      <div className="p-4 border-b border-blue-700">
        <span className="text-2xl font-bold hidden lg:block">Admin</span>
      </div>
      <nav className="p-4 space-y-2">
        {menus
          .filter((menu) => user.permission.includes(menu.permission))
          .map((menu) => (
            <NavLink
              key={menu.to}
              to={menu.to}
              className={({ isActive }) =>
                `flex items-center space-x-2 px-4 py-2 rounded ${
                  isActive ? "bg-blue-700" : "hover:bg-blue-700"
                }`
              }
            >
              <span>{menu.icon}</span>
              <span className="menu-text hidden lg:inline">{menu.label}</span>
            </NavLink>
          ))}
      </nav>
    </aside>
  );
};

export default Sidebar;