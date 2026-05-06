import { useLocation } from "wouter";

const MENU = [
  { path: "/", icon: "📊", label: "Dashboard" },
  { path: "/sources", icon: "🔧", label: "Player Sources" },
  { path: "/ads", icon: "🎯", label: "Anúncios" },
  { path: "/featured", icon: "🎬", label: "Conteúdo" },
  { path: "/users", icon: "👥", label: "Usuários" },
  { path: "/logs", icon: "⚠️", label: "Logs" },
  { path: "/settings", icon: "⚙️", label: "Configurações" },
];

export default function Sidebar() {
  const [location, navigate] = useLocation();

  const logout = () => {
    localStorage.removeItem("admin_token");
    navigate("/login");
  };

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
      {/* Logo */}
      <div className="p-5 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-sm font-bold">S</div>
          <div>
            <div className="font-bold text-white text-sm">Streamflix</div>
            <div className="text-xs text-gray-400">Admin Panel</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {MENU.map((item) => {
          const active = location === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? "bg-red-600 text-white"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-gray-800">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-7 h-7 bg-red-600 rounded-full flex items-center justify-center text-xs font-bold">A</div>
          <div>
            <div className="text-xs font-medium text-white">Admin</div>
            <div className="text-xs text-gray-500">Superadmin</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full text-left px-3 py-2 text-xs text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-all"
        >
          🚪 Sair
        </button>
      </div>
    </aside>
  );
}
