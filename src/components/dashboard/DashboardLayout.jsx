import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const navItems = [
  { to: "/app", label: "Dashboard", icon: "📊", end: true },
  { to: "/app/meals", label: "Meal Tracker", icon: "🥗" },
  { to: "/app/workouts", label: "Workouts", icon: "🏋️" },
  { to: "/app/recommendations", label: "AI Recs", icon: "🤖" },
  { to: "/app/chat", label: "AI Chat", icon: "💬" },
  { to: "/app/profile", label: "Profile", icon: "👤" },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/"); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-[#d4d1ca] dark:border-[#393836]">
        <div className="flex items-center gap-2">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="15" fill="#01696f" opacity="0.15"/><path d="M10 20 Q16 8 22 20" stroke="#01696f" strokeWidth="2.5" strokeLinecap="round" fill="none"/><circle cx="16" cy="14" r="3" fill="#01696f"/></svg>
          <span className="font-bold text-[#28251d] dark:text-[#cdccca]">Nutrivio AI</span>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end}
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive ? "bg-[#cedcd8] dark:bg-[#313b3b] text-[#01696f]" : "text-[#7a7974] dark:text-[#797876] hover:bg-[#f3f0ec] dark:hover:bg-[#22211f] hover:text-[#28251d] dark:hover:text-[#cdccca]"}`}
            onClick={() => setSidebarOpen(false)}>
            <span className="text-base">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-[#d4d1ca] dark:border-[#393836] space-y-2">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-[#cedcd8] text-[#01696f] font-bold text-xs flex items-center justify-center">
            {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.full_name || "User"}</p>
            <p className="text-xs text-[#7a7974] truncate">{user?.email || ""}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={toggle} className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs text-[#7a7974] hover:bg-[#f3f0ec] dark:hover:bg-[#22211f] transition-colors">
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>
          <button onClick={handleLogout} className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs text-[#7a7974] hover:bg-[#f3f0ec] dark:hover:bg-[#22211f] transition-colors">
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#f7f6f2] dark:bg-[#171614] overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-white dark:bg-[#1c1b19] border-r border-[#d4d1ca] dark:border-[#393836] shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.aside initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
              className="fixed left-0 top-0 h-full w-56 bg-white dark:bg-[#1c1b19] z-50 md:hidden shadow-2xl">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-white dark:bg-[#1c1b19] border-b border-[#d4d1ca] dark:border-[#393836] flex items-center justify-between px-4 shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 rounded-lg hover:bg-[#f3f0ec] dark:hover:bg-[#22211f]">☰</button>
          <div className="flex items-center gap-2 ml-auto">
            {user?.streak_days > 0 && (
              <span className="badge bg-[#e7d7c4] text-[#da7101]">🔥 {user.streak_days} day streak</span>
            )}
            {user?.total_points > 0 && (
              <span className="badge bg-[#cedcd8] text-[#01696f]">⭐ {user.total_points} pts</span>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
