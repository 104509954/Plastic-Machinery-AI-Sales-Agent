import { LeadForm } from "@/components/LeadForm";
import { listLeadsFromSupabase } from "@/lib/supabase-data";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function LeadsPage({
  searchParams
}: {
  searchParams?: Promise<{ status?: string; product?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const status = params.status ?? "all";
  const product = params.product ?? "all";
  const leads = await listLeadsFromSupabase({ status, product });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-mint">Sales pipeline</p>
        <h2 className="text-3xl font-bold text-ink">Supabase leads</h2>
      </div>
      <LeadForm />
      <div className="flex flex-wrap gap-2 rounded border border-slate-200 bg-white p-3 shadow-panel">
        <FilterLink href="/leads" active={status === "all" && product === "all"} label="All leads" />
        <FilterLink href="/leads?status=hot" active={status === "hot"} label="Hot leads" />
        <FilterLink href="/leads?status=new" active={status === "new"} label="New leads" />
        {["crusher", "mixer", "cooling", "loader", "production"].map((item) => (
          <FilterLink key={item} href={`/leads?product=${item}`} active={product === item} label={item} />
        ))}
      </div>
      <div className="overflow-hidden rounded border border-slate-200 bg-white shadow-panel">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead className="bg-slate-100 text-ink">
            <tr>
              {["Created", "Name", "Company", "Interest", "Material", "Capacity", "Score", "Status", "Notes"].map((heading) => (
                <th key={heading} className="px-3 py-3 font-semibold">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {leads.length ? (
              leads.map((lead) => (
                <tr key={lead.id} className="border-t border-slate-200">
                  <td className="px-3 py-3 text-slate-500">{lead.createdAt}</td>
                  <td className="px-3 py-3">{lead.customerName}</td>
                  <td className="px-3 py-3">{lead.companyName}</td>
                  <td className="px-3 py-3">{lead.productInterest}</td>
                  <td className="px-3 py-3">{lead.materialType}</td>
                  <td className="px-3 py-3">{lead.requiredCapacity}</td>
                  <td className="px-3 py-3">{lead.leadScore ?? 0}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${lead.status === "hot" ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"}`}>
                      {lead.status ?? "new"}
                    </span>
                  </td>
                  <td className="px-3 py-3">{lead.notes || lead.conversationSummary}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-steel">No leads yet. Try the chat page or add one manually.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FilterLink({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-2 text-sm font-semibold transition ${active ? "bg-ink text-white" : "bg-slate-100 text-steel hover:bg-slate-200"}`}
    >
      {label}
    </Link>
  );
}
