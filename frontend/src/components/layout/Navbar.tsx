import { useAuth } from "@/hooks/useAuth";
import { LogOut, Bell } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useNavigate } from "react-router-dom";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="flex items-center justify-between border-b border-white/5 bg-card/30 backdrop-blur-sm px-6 py-3">
      <div>
        <p className="text-sm text-slate-400">
          Welcome back{user ? `, ${user.full_name.split(" ")[0]}` : ""}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative text-slate-400 hover:text-slate-200">
          <Bell size={18} />
        </button>
        <div className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs">
          <span className="h-2 w-2 rounded-full bg-success" />
          <span className="text-slate-300 capitalize">{user?.role.replace("_", " ") ?? "guest"}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut size={15} />
          Log out
        </Button>
      </div>
    </header>
  );
}
