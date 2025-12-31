import {
  LayoutGrid,
  MessageSquare,
  FileText,
  Map,
  LogOut,
  Briefcase,
  Users
} from "lucide-react";

function Sidebar({ active, user, onNavigate, onLogout }) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
    { id: "chat", label: "Career Q&A Chat", icon: MessageSquare },
    { id: "resume", label: "Resume Analysis", icon: FileText },
    { id: "roadmap", label: "Career Roadmaps", icon: Map },
  ];

  // Add Job Board for everyone (or just students)
  if (!user?.role || user.role === 'student' || user.role === 'admin') {
    navItems.push({ id: "job-board", label: "Job Board", icon: Briefcase });
  }

  // Add Recruiter Panel for recruiters/admins
  if (user?.role === 'recruiter' || user.role === 'admin') {
    navItems.push({ id: "recruiter-dashboard", label: "Recruiter Panel", icon: Users });
  }

  return (
    <aside className="w-72 min-h-screen flex flex-col text-white bg-gradient-to-b from-[#1a0838] via-[#2a0f52] to-[#1a0838] px-6 py-6">

      {/* LOGO */}
      <div className="flex items-center gap-3 mb-10">
        <img
          src="/logo.svg"
          alt="Career Mantra AI"
          className="w-12 h-12 rounded-xl shadow-lg"
        />
        <div>
          <h1 className="font-bold text-lg">Career Mantra AI</h1>
          <p className="text-sm text-purple-300">Powered by AI</p>
        </div>
      </div>

      {/* USER */}
      <div className="mb-10 p-4 rounded-2xl bg-white/10 backdrop-blur border border-white/20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center font-bold text-lg">
            {user?.name?.[0] || "U"}
          </div>
          <div className="min-w-0">
            <p className="font-semibold truncate">{user?.name}</p>
            <p className="text-sm text-white/60 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-2">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`w-full flex items-center gap-4 px-5 py-3 rounded-xl transition-all
              ${active === id
                ? "bg-gradient-to-r from-purple-600 to-indigo-600 shadow-lg"
                : "hover:bg-white/10 text-white/80"
              }`}
          >
            <Icon className="w-5 h-5" />
            <span className="font-medium">{label}</span>
          </button>
        ))}
      </nav>

      {/* LOGOUT */}
      <div className="mt-6 pt-6 border-t border-white/20">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-5 py-3 rounded-xl text-red-300 hover:bg-red-500/20 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
