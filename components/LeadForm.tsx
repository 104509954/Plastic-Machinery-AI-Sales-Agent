"use client";

import { useState } from "react";
import { Save } from "lucide-react";

const fields = [
  ["customerName", "Customer name"],
  ["companyName", "Company"],
  ["contactMethod", "Phone / email / WeChat"],
  ["productInterest", "Product interest"],
  ["materialType", "Material type"],
  ["requiredCapacity", "Required capacity"],
  ["budgetRange", "Budget range"],
  ["urgency", "Urgency"]
] as const;

export function LeadForm() {
  const [status, setStatus] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("Saving...");
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    setStatus(response.ok ? "Lead saved." : "Could not save lead.");
    if (response.ok) event.currentTarget.reset();
  }

  return (
    <form onSubmit={submit} className="rounded border border-slate-200 bg-white p-4 shadow-panel">
      <h2 className="text-lg font-bold text-ink">Lead collection</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {fields.map(([name, label]) => (
          <label key={name} className="text-sm font-medium text-steel">
            {label}
            <input name={name} className="focus-ring mt-1 w-full rounded border border-slate-300 px-3 py-2" />
          </label>
        ))}
      </div>
      <label className="mt-3 block text-sm font-medium text-steel">
        Notes
        <textarea name="notes" rows={3} className="focus-ring mt-1 w-full rounded border border-slate-300 px-3 py-2" />
      </label>
      <label className="mt-3 block text-sm font-medium text-steel">
        Conversation summary
        <textarea name="conversationSummary" rows={3} className="focus-ring mt-1 w-full rounded border border-slate-300 px-3 py-2" />
      </label>
      <div className="mt-4 flex items-center gap-3">
        <button className="focus-ring inline-flex items-center gap-2 rounded bg-mint px-4 py-2 font-semibold text-white hover:bg-emerald-700">
          <Save size={16} aria-hidden />
          Save lead
        </button>
        <span className="text-sm text-steel">{status}</span>
      </div>
    </form>
  );
}
