import Link from "next/link";
import { StatCard } from "@/components/StatCard";
import { getAdminStats } from "@/lib/supabase-data";
import { getDefaultLlmProvider, getProviderStatuses } from "@/lib/llm";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const stats = await getAdminStats();
  const defaultProvider = getDefaultLlmProvider();
  const providerStatuses = getProviderStatuses();

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-mint">Admin dashboard</p>
          <h2 className="text-3xl font-bold text-ink">Documents and leads</h2>
        </div>
        <div className="flex gap-2">
          <Link href="/upload" className="focus-ring rounded bg-slate-100 px-4 py-2 font-semibold text-ink hover:bg-slate-200">Upload docs</Link>
          <Link href="/leads" className="focus-ring rounded bg-ink px-4 py-2 font-semibold text-white hover:bg-slate-800">View leads</Link>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Uploaded documents" value={String(stats.documents)} note="Stored in Supabase documents table." />
        <StatCard label="Vector chunks" value={String(stats.chunks)} note="Stored in Supabase pgvector." />
        <StatCard label="Collected leads" value={String(stats.leads)} note="Saved to Supabase leads table." />
      </section>

      <section className="rounded border border-slate-200 bg-white p-4 shadow-panel">
        <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 className="font-bold text-ink">Model settings</h3>
            <p className="text-sm text-steel">Default provider: <span className="font-semibold text-ink">{defaultProvider === "deepseek" ? "DeepSeek" : "ChatGPT / OpenAI"}</span></p>
          </div>
          <p className="text-xs font-semibold uppercase text-slate-400">Chat provider only · embeddings use OpenAI</p>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {providerStatuses.map((status) => (
            <div key={status.provider} className="rounded border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-ink">{status.label}</p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${status.configured ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                  {status.configured ? "Configured" : "Not configured"}
                </span>
              </div>
              <p className="mt-2 text-sm text-steel">Current provider status: {status.provider === defaultProvider ? "Default" : "Available when selected"}</p>
              <p className="text-sm text-steel">Default model: {status.defaultModel}</p>
              <p className="text-sm text-steel">{status.provider === "deepseek" ? "DEEPSEEK_API_KEY" : "OPENAI_API_KEY"}: {status.configured ? "Configured" : "Not configured"}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded border border-slate-200 bg-white p-4 shadow-panel">
          <h3 className="font-bold text-ink">Uploaded documents</h3>
          <div className="mt-3 space-y-2">
            {stats.recentDocuments.length ? (
              stats.recentDocuments.map((doc) => (
                <div key={doc.id} className="rounded border border-slate-200 bg-slate-50 p-3 text-sm">
                  <p className="font-semibold text-ink">{doc.file_name}</p>
                  <p className="text-steel">{doc.file_type} · {doc.status} · {doc.uploaded_at}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-steel">No documents uploaded yet.</p>
            )}
          </div>
        </div>

        <div className="rounded border border-slate-200 bg-white p-4 shadow-panel">
          <h3 className="font-bold text-ink">Recent conversations</h3>
          <div className="mt-3 space-y-2">
            {stats.recentConversations.map((conversation) => (
              <div key={conversation.id} className="rounded border border-slate-200 bg-slate-50 p-3 text-sm">
                <p className="font-semibold text-ink">{conversation.role} · {conversation.session_id}</p>
                <p className="text-steel">{conversation.content}</p>
              </div>
            ))}
            {!stats.recentConversations.length && <p className="text-sm text-steel">No conversations yet.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
