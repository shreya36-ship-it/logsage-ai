import { useState } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

export default function Settings() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(false);

  return (
    <PageContainer>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50">Settings</h1>
        <p className="text-sm text-slate-400">Configure how LogSage AI behaves</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dashboard</CardTitle>
          </CardHeader>
          <ToggleRow
            label="Auto-refresh dashboard"
            description="Refresh metrics and charts every 30 seconds"
            checked={autoRefresh}
            onChange={setAutoRefresh}
          />
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <ToggleRow
            label="Email alerts"
            description="Send an email when a critical incident is detected"
            checked={emailAlerts}
            onChange={setEmailAlerts}
          />
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Provider</CardTitle>
          </CardHeader>
          <p className="text-sm text-slate-400">
            Configured via the backend <code className="rounded bg-white/10 px-1.5 py-0.5">.env</code> file
            (<code className="rounded bg-white/10 px-1.5 py-0.5">AI_PROVIDER</code>,{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5">GOOGLE_API_KEY</code>). See{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5">backend/.env.example</code>.
          </p>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data Retention</CardTitle>
          </CardHeader>
          <p className="text-sm text-slate-400">
            Uploaded files are stored under <code className="rounded bg-white/10 px-1.5 py-0.5">backend/uploads</code>.
            Delete logs individually from the Log Explorer, or clear the database file for a full reset.
          </p>
        </Card>
      </div>
    </PageContainer>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-200">{label}</p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-primary" : "bg-white/10"}`}
        aria-pressed={checked}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
