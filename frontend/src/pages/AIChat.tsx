import { FormEvent, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User as UserIcon } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { chat } from "@/services/aiService";
import type { ChatMessage } from "@/types";

const SUGGESTIONS = [
  "Why did the server fail?",
  "Which service generated the most errors?",
  "Show all authentication failures.",
  "What happened around 3 PM?",
];

export default function AIChat() {
  const [fileId, setFileId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || isSending) return;
    const userMessage: ChatMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsSending(true);
    try {
      const answer = await chat(text, fileId || undefined, messages);
      setMessages((prev) => [...prev, { role: "assistant", content: answer }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I couldn't reach the AI service. Check the backend logs." },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <PageContainer>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50">AI Chat</h1>
        <p className="text-sm text-slate-400">Ask questions about your ingested logs, in plain English</p>
      </div>

      <Card className="mb-4">
        <label className="mb-1 block text-xs font-medium text-slate-400">
          Scope to a specific uploaded file (optional)
        </label>
        <Input
          placeholder="Uploaded file ID — leave blank to search across all logs"
          value={fileId}
          onChange={(e) => setFileId(e.target.value)}
        />
      </Card>

      <Card className="flex h-[520px] flex-col p-0">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <Bot className="text-slate-600" size={32} />
              <p className="text-sm text-slate-500">Ask anything about your logs</p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "assistant" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                    <Bot size={14} />
                  </div>
                )}
                <div
                  className={`max-w-[75%] whitespace-pre-line rounded-xl px-4 py-2.5 text-sm ${
                    m.role === "user"
                      ? "bg-primary text-white"
                      : "bg-white/5 border border-white/10 text-slate-200"
                  }`}
                >
                  {m.content}
                </div>
                {m.role === "user" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-slate-300">
                    <UserIcon size={14} />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isSending && <p className="text-xs text-slate-500">LogSage AI is thinking…</p>}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 border-t border-white/5 p-4">
          <Input
            placeholder="Ask about your logs..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button type="submit" disabled={isSending || !input.trim()}>
            <Send size={15} />
          </Button>
        </form>
      </Card>
    </PageContainer>
  );
}
