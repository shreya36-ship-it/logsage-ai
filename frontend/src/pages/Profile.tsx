import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { useAuth } from "@/hooks/useAuth";
import { UserCircle, Mail, ShieldCheck, Calendar } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;

  const rows = [
    { icon: UserCircle, label: "Full name", value: user.full_name },
    { icon: Mail, label: "Email", value: user.email },
    { icon: ShieldCheck, label: "Role", value: user.role.replace("_", " ") },
    { icon: Calendar, label: "Joined", value: new Date(user.created_at).toLocaleDateString() },
  ];

  return (
    <PageContainer>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50">Profile</h1>
        <p className="text-sm text-slate-400">Your account details</p>
      </div>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <div className="space-y-4">
          {rows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-slate-400">
                <Icon size={16} />
              </div>
              <div>
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-sm font-medium capitalize text-slate-200">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </PageContainer>
  );
}
