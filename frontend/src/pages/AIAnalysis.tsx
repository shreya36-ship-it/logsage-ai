import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Search, ShieldAlert, ListChecks, Loader2 } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import * as aiService from "@/services/aiService";
import type { SummarizeResponse, RootCauseResponse, RecommendationResponse } from "@/types";

type LoadingKey = "summary" | "root_cause" | "recommendations" | null;

export default function AIAnalysis() {
  const [fileId, setFileId] = useState("");
  const [loading, setLoading] = useState<LoadingKey>(null);
  const [error, setError] = useState<string | null>(null);

  const [summary, setSummary] = useState<SummarizeResponse | null>(null);
  const [rootCause, setRootCause] = useState<RootCauseResponse | null>(null);
  const [recs, setRecs] = useState<RecommendationResponse | null>(null);

  async function run(kind: LoadingKey) {
    if (!fileId.trim()) {
      setError("Enter an uploaded file ID first (shown after uploading a log file).");
      return;
    }
    setError(null);
    setLoading(kind);
    try {
      if (kind === "summary") setSummary(await aiService.summarize(fileId));
      if (kind === "root_cause") setRootCause(await aiService.rootCause(fileId));
      if (kind === "recommendations") setRecs(await aiService.recommendations(fileId));
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Analysis failed.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <PageContainer>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50">AI Analysis</h1>
        <p className="text-sm text-slate-400">Summaries, root cause detection, and fix recommendations</p>
      </div>

      <Card className="mb-6">
        <label className="mb-1 block text-xs font-medium text-slate-400">Uploaded File ID</label>
        <div className="flex gap-2">
          <Input
            placeholder="e.g. 3f9c1a2e-8b7d-4e21-9c4a-5f1d0a2b3c4d"
            value={fileId}
            onChange={(e) => setFileId(e.target.value)}
          />
        </div>
        {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>
              <span className="flex items-center gap-2">
                <Sparkles size={16} className="text-primary" />
                AI Summary
              </span>
            </CardTitle>
            <Button size="sm" onClick={() => run("summary")} disabled={loading === "summary"}>
              {loading === "summary" ? <Loader2 size={14} className="animate-spin" /> : "Run"}
            </Button>
          </CardHeader>
          {summary ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 text-sm">
              <p className="text-slate-300">{summary.summary_text}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs text-slate-400">
                <p>Total: {summary.total_logs}</p>
                <p>Errors: {summary.errors}</p>
                <p>Warnings: {summary.warnings}</p>
                <p>Critical: {summary.critical}</p>
              </div>
            </motion.div>
          ) : (
            <p className="text-sm text-slate-500">Run the summary to see a plain-English incident overview.</p>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <span className="flex items-center gap-2">
                <ShieldAlert size={16} className="text-danger" />
                Root Cause
              </span>
            </CardTitle>
            <Button size="sm" onClick={() => run("root_cause")} disabled={loading === "root_cause"}>
              {loading === "root_cause" ? <Loader2 size={14} className="animate-spin" /> : "Run"}
            </Button>
          </CardHeader>
          {rootCause ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 text-sm">
              <p className="font-semibold text-slate-100">{rootCause.category}</p>
              <p className="text-xs uppercase tracking-wide text-danger">{rootCause.severity}</p>
              <p className="whitespace-pre-line text-slate-300">{rootCause.explanation}</p>
            </motion.div>
          ) : (
            <p className="text-sm text-slate-500">Classify likely root cause from error/critical logs.</p>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <span className="flex items-center gap-2">
                <ListChecks size={16} className="text-success" />
                Recommendations
              </span>
            </CardTitle>
            <Button size="sm" onClick={() => run("recommendations")} disabled={loading === "recommendations"}>
              {loading === "recommendations" ? <Loader2 size={14} className="animate-spin" /> : "Run"}
            </Button>
          </CardHeader>
          {recs ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 text-sm">
              <p className="text-xs text-slate-400">{recs.detected_issue}</p>
              <ul className="space-y-1.5">
                {recs.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-300">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                    {r}
                  </li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <p className="text-sm text-slate-500">Get actionable next steps for the detected issue.</p>
          )}
        </Card>
      </div>
    </PageContainer>
  );
}
