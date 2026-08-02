import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { clsx } from "clsx";
import { Card } from "@/components/ui/Card";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "primary" | "danger" | "warning" | "success" | "neutral";
  delay?: number;
}

const toneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  primary: "text-primary bg-primary/15",
  danger: "text-red-400 bg-danger/15",
  warning: "text-amber-400 bg-warning/15",
  success: "text-emerald-400 bg-success/15",
  neutral: "text-slate-300 bg-white/10",
};

export function StatCard({ label, value, icon: Icon, tone = "neutral", delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
    >
      <Card className="flex items-center justify-between">
        <div>
          <p className="stat-label">{label}</p>
          <p className="stat-value mt-1">{value}</p>
        </div>
        <div className={clsx("flex h-11 w-11 items-center justify-center rounded-xl", toneClasses[tone])}>
          <Icon size={20} />
        </div>
      </Card>
    </motion.div>
  );
}
