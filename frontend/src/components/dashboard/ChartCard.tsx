import { ReactNode } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

export function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <div className="h-64">{children}</div>
    </Card>
  );
}
