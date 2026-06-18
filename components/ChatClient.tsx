"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, CheckCircle2, Database, Loader2, Send, Sparkles, UserRound } from "lucide-react";
import type { Lead } from "@/lib/types";
import type { LlmProvider } from "@/lib/llm/types";

type Message = {
  role: "user" | "assistant";
  content: string;
  provider?: LlmProvider;
};

type Source = {
  source: string;
  score: number;
  text: string;
};

const suggestedQuestions = [
  "Which crusher is suitable for plastic waste recycling?",
  "What is the difference between a crusher and a mixer?",
  "Can you recommend equipment for a small plastic factory?",
  "How should I choose a cooling tower?",
  "Can you help me prepare a quotation request?"
];

export function ChatClient() {
  const [sessionId] = useState(() => crypto.randomUUID());
  const [provider, setProvider] = useState<LlmProvider>("openai");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "你好，我是塑料辅机 AI 销售工程师。告诉我材料、产能、设备用途和预算，我会帮你做初步选型并整理报价所需信息。"
    }
  ]);
  const [input, setInput] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<LlmProvider | "unknown">("unknown");
  const scrollRef = useRef<HTMLDivElement>(null);

  const chatMessages = useMemo(() => messages.filter((message) => message.role !== "assistant" || message.content), [messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text = input) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          provider,
          messages: nextMessages.filter((message) => message.role !== "assistant" || !message.content.startsWith("你好"))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Chat failed");
      const responseProvider = data.provider ?? data.mode ?? provider;
      setMessages([...nextMessages, { role: "assistant", content: data.answer, provider: responseProvider }]);
      setSources(data.sources ?? []);
      if (data.lead) setLead(data.lead);
      if (data.mode) setMode(data.mode);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      setError(message);
      setMessages([...nextMessages, { role: "assistant", content: `抱歉，暂时无法回答：${message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-116px)] gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className="flex min-h-[680px] flex-col overflow-hidden rounded-[28px] border border-white/70 bg-white/75 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-slate-200/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-white shadow-lg shadow-slate-300">
              <Bot size={22} aria-hidden />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Plastic Machinery Sales Agent</h2>
              <p className="text-sm text-slate-500">RAG product advisor · lead capture · quotation prep</p>
            </div>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <label className="sr-only" htmlFor="provider-select">LLM provider</label>
            <select
              id="provider-select"
              value={provider}
              onChange={(event) => setProvider(event.target.value as LlmProvider)}
              className="focus-ring rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm"
            >
              <option value="openai">ChatGPT / OpenAI</option>
              <option value="deepseek">DeepSeek</option>
            </select>
            <div className={`items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold md:flex ${mode === "unknown" ? "bg-slate-100 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}>
              <span className={`h-2 w-2 rounded-full ${mode === "unknown" ? "bg-slate-400" : "bg-emerald-500"}`} />
              {mode === "deepseek" ? "DeepSeek selected" : mode === "openai" ? "OpenAI selected" : "Provider ready"}
            </div>
          </div>
        </div>
        <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-4 py-6 md:px-8">
          {chatMessages.map((message, index) => (
            <div key={`${message.role}-${index}`} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              {message.role === "assistant" && (
                <div className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-slate-900 text-white">
                  <Bot size={18} aria-hidden />
                </div>
              )}
              <div className={`max-w-[min(760px,82%)] ${message.role === "user" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                <div
                  className={`whitespace-pre-wrap rounded-[22px] px-4 py-3 text-[15px] leading-7 shadow-sm ${
                    message.role === "user" ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {message.content}
                </div>
                {message.role === "assistant" && message.provider && (
                  <span className="px-2 text-xs font-medium text-slate-400">
                    Generated by {message.provider === "deepseek" ? "DeepSeek" : "OpenAI"}
                  </span>
                )}
              </div>
              {message.role === "user" && (
                <div className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-slate-200 text-slate-700">
                  <UserRound size={18} aria-hidden />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-2xl bg-slate-900 text-white">
                <Bot size={18} aria-hidden />
              </div>
              <div className="inline-flex items-center gap-2 rounded-[22px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                <Loader2 size={16} className="animate-spin text-mint" aria-hidden />
                Agent 正在分析产品资料...
              </div>
            </div>
          )}
        </div>
        <div className="border-t border-slate-200/70 bg-white/80 p-4 backdrop-blur">
          {error && (
            <div className="mb-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              请求失败：{error}
            </div>
          )}
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            <select
              value={provider}
              onChange={(event) => setProvider(event.target.value as LlmProvider)}
              className="focus-ring shrink-0 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm md:hidden"
              aria-label="LLM provider"
            >
              <option value="openai">ChatGPT / OpenAI</option>
              <option value="deepseek">DeepSeek</option>
            </select>
            {suggestedQuestions.map((question) => (
              <button
                type="button"
                key={question}
                onClick={() => sendMessage(question)}
                className="focus-ring shrink-0 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm hover:bg-slate-50"
              >
                {question}
              </button>
            ))}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
            className="flex items-end gap-2 rounded-[24px] border border-slate-200 bg-slate-50 p-2 shadow-inner"
          >
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              rows={1}
              placeholder="输入客户问题，例如：PP水口料每小时300kg，需要什么破碎机？"
              className="focus-ring max-h-32 min-h-12 min-w-0 flex-1 resize-none border-0 bg-transparent px-3 py-3 text-[15px] text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="focus-ring grid h-12 w-12 shrink-0 place-items-center rounded-full bg-slate-900 text-white shadow-lg shadow-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              aria-label="Send message"
            >
              <Send size={16} aria-hidden />
            </button>
          </form>
          <p className="mt-2 px-2 text-xs text-slate-400">Enter 发送，Shift + Enter 换行。ChatGPT 使用 OpenAI key，DeepSeek 使用 DeepSeek key；embedding 暂时继续使用 OpenAI。</p>
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-[24px] border border-white/70 bg-white/75 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <Database size={18} className="text-mint" aria-hidden />
            <h3 className="font-semibold text-ink">Sources</h3>
          </div>
          <div className="mt-3 space-y-3">
            {sources.length ? (
              sources.map((source) => (
                <div key={`${source.source}-${source.score}`} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                  <p className="text-sm font-semibold text-ink">{source.source}</p>
                  <p className="text-xs text-mint">score {source.score}</p>
                  <p className="mt-2 text-xs leading-5 text-steel">{source.text}</p>
                </div>
              ))
            ) : (
              <p className="text-sm leading-6 text-steel">回答引用的上传文档片段会显示在这里。</p>
            )}
          </div>
        </div>

        <div className="rounded-[24px] border border-white/70 bg-white/75 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-mint" aria-hidden />
            <h3 className="font-semibold text-ink">Lead summary</h3>
          </div>
          {lead ? (
            <dl className="mt-3 space-y-2 text-sm">
              {Object.entries(lead)
                .filter(([key]) => !["id", "createdAt"].includes(key))
                .map(([key, value]) => (
                  <div key={key} className="rounded-2xl bg-white p-3">
                    <dt className="text-xs font-semibold uppercase text-slate-400">{key}</dt>
                    <dd className="mt-1 text-slate-800">{String(value || "-")}</dd>
                  </div>
                ))}
            </dl>
          ) : (
            <p className="mt-2 text-sm leading-6 text-steel">客户提供联系方式、材料、产能和意向产品后，这里会自动整理销售线索。</p>
          )}
        </div>
      </aside>
    </div>
  );
}
