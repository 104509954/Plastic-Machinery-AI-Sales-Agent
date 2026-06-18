import Link from "next/link";
import { ArrowRight, Bot, FileText, Factory, ShieldCheck } from "lucide-react";
import { StatCard } from "@/components/StatCard";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-6 rounded border border-slate-200 bg-white p-6 shadow-panel lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-mint">Demo for plastic auxiliary equipment sales</p>
          <h2 className="mt-3 text-4xl font-bold leading-tight text-ink">Plastic Machinery AI Sales Agent</h2>
          <p className="mt-4 max-w-2xl text-lg text-steel">
            A practical AI assistant that reads product documents, answers customer questions, recommends suitable machines,
            and turns conversations into structured sales leads.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/chat" className="focus-ring inline-flex items-center gap-2 rounded bg-ink px-4 py-2 font-semibold text-white hover:bg-slate-800">
              Start chat
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link href="/upload" className="focus-ring inline-flex items-center gap-2 rounded bg-slate-100 px-4 py-2 font-semibold text-ink hover:bg-slate-200">
              Upload documents
              <FileText size={16} aria-hidden />
            </Link>
          </div>
        </div>
        <div className="grid content-start gap-3">
          {[
            ["Sales engineer behavior", "Asks for material, capacity, factory situation and budget before recommending."],
            ["RAG knowledge base", "Uses uploaded PDF, DOCX and TXT product documents with source references."],
            ["Lead capture", "Extracts buyer information and saves it to Supabase PostgreSQL."]
          ].map(([title, body]) => (
            <div key={title} className="rounded border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-sm text-steel">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Product categories" value="5" note="Crusher, mixer, cooling tower, loader, production line." />
        <StatCard label="Document formats" value="PDF / DOCX / TXT" note="Parsed, chunked, embedded and retrieved with Supabase pgvector." />
        <StatCard label="Default language" value="中文" note="English is supported when customers ask in English." />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { icon: Factory, title: "Factory needs", text: "Collects material, production volume, target machine and site information." },
          { icon: Bot, title: "AI recommendation", text: "Matches needs to product categories and explains the reasoning in simple business language." },
          { icon: ShieldCheck, title: "Quotation discipline", text: "Avoids fake exact prices unless uploaded price documents provide them." }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded border border-slate-200 bg-white p-4 shadow-panel">
              <Icon className="text-mint" size={22} aria-hidden />
              <h3 className="mt-3 font-bold text-ink">{item.title}</h3>
              <p className="mt-1 text-sm text-steel">{item.text}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
