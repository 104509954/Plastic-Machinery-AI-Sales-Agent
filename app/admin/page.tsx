import Link from "next/link";
import { StatCard } from "@/components/StatCard";
import { getAdminStats } from "@/lib/supabase-data";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const stats = await getAdminStats();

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
