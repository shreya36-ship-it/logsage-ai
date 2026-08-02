import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, FileCheck2, FileX2, Loader2 } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { uploadLogFile } from "@/services/logService";
import type { UploadResponse } from "@/types";

export default function UploadLogs() {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<UploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setIsUploading(true);
    setError(null);
    setResult(null);
    try {
      const response = await uploadLogFile(file);
      setResult(response);
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Upload failed. Check the file type and try again.");
    } finally {
      setIsUploading(false);
    }
  }, []);

  return (
    <PageContainer>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50">Upload Logs</h1>
        <p className="text-sm text-slate-400">Supports .txt, .log, and .csv files</p>
      </div>

      <Card>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
            isDragging ? "border-primary bg-primary/5" : "border-white/10"
          }`}
        >
          {isUploading ? (
            <Loader2 className="mb-3 animate-spin text-primary" size={32} />
          ) : (
            <UploadCloud className="mb-3 text-slate-500" size={32} />
          )}
          <p className="mb-1 text-sm font-medium text-slate-200">
            {isUploading ? "Parsing and ingesting your file…" : "Drag & drop a log file here"}
          </p>
          <p className="mb-4 text-xs text-slate-500">or click below to browse</p>
          <label
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-glow transition-colors hover:bg-blue-500 ${
              isUploading ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <input
              type="file"
              accept=".txt,.log,.csv"
              className="hidden"
              disabled={isUploading}
              onChange={(e) => handleFiles(e.target.files)}
            />
            Choose file
          </label>
        </div>
      </Card>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-red-300"
        >
          <FileX2 size={16} />
          {error}
        </motion.div>
      )}

      {result && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>
                <span className="flex items-center gap-2">
                  <FileCheck2 size={16} className="text-success" />
                  {result.original_filename}
                </span>
              </CardTitle>
            </CardHeader>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xl font-bold text-slate-50">{result.total_lines}</p>
                <p className="text-xs text-slate-500">Total Lines</p>
              </div>
              <div>
                <p className="text-xl font-bold text-success">{result.parsed_lines}</p>
                <p className="text-xs text-slate-500">Parsed</p>
              </div>
              <div>
                <p className="text-xl font-bold text-danger">{result.failed_lines}</p>
                <p className="text-xs text-slate-500">Failed</p>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-slate-500">
              File ID: <span className="font-mono">{result.uploaded_file_id}</span> — use this in AI Analysis
            </p>
          </Card>
        </motion.div>
      )}
    </PageContainer>
  );
}
