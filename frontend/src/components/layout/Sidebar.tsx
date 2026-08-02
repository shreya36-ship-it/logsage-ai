import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UploadCloud,
  ListTree,
  Sparkles,
  MessageSquareText,
  Settings as SettingsIcon,
  UserCircle,
  Activity,
} from "lucide-react";
import { clsx } from "clsx";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/upload", label: "Upload Logs", icon: UploadCloud },
  { to: "/explorer", label: "Log Explorer", icon: ListTree },
  { to: "/analysis", label: "AI Analysis", icon: Sparkles },
  { to: "/chat", label: "AI Chat", icon: MessageSquareText },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
  { to: "/profile", label: "Profile", icon: UserCircle },
];

export function Sidebar() {
  return (
    <aside className="hidden md:flex md:w-60 md:flex-col border-r border-white/5 bg-card/40 backdrop-blur-sm">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-primary glow-primary">
          <Activity size={18} />
        </div>
        <span className="text-lg font-bold tracking-tight text-slate-50">LogSage AI</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/15 text-blue-300 border border-primary/30"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              )
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 text-xs text-slate-500 border-t border-white/5">
        LogSage AI &middot; local dev
      </div>
    </aside>
  );
}
