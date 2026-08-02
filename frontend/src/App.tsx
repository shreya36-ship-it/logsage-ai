import { Routes, Route, Navigate } from "react-router-dom";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import UploadLogs from "@/pages/UploadLogs";
import LogExplorer from "@/pages/LogExplorer";
import AIAnalysis from "@/pages/AIAnalysis";
import AIChat from "@/pages/AIChat";
import Settings from "@/pages/Settings";
import Profile from "@/pages/Profile";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload" element={<UploadLogs />} />
        <Route path="/explorer" element={<LogExplorer />} />
        <Route path="/analysis" element={<AIAnalysis />} />
        <Route path="/chat" element={<AIChat />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
