import type { Lead } from "@/lib/types";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/admin";

type LeadRow = {
  id: string;
  customer_name: string;
  company_name: string;
  contact_method: string;
  product_interest: string;
  material_type: string;
  required_capacity: string;
  budget_range: string;
  urgency: string;
  notes: string;
  conversation_summary: string;
  lead_score: number;
  status: string;
  created_at: string;
  updated_at: string;
};

export function toLead(row: LeadRow): Lead {
  return {
    id: row.id,
    customerName: row.customer_name,
    companyName: row.company_name,
    contactMethod: row.contact_method,
    productInterest: row.product_interest,
    materialType: row.material_type,
    requiredCapacity: row.required_capacity,
    budgetRange: row.budget_range,
    urgency: row.urgency,
    notes: row.notes,
    conversationSummary: row.conversation_summary,
    leadScore: row.lead_score,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function scoreLead(lead: Partial<Lead>) {
  const fields = [
    lead.customerName,
    lead.companyName,
    lead.contactMethod,
    lead.productInterest,
    lead.materialType,
    lead.requiredCapacity,
    lead.budgetRange,
    lead.urgency
  ];
  return Math.min(100, fields.filter(Boolean).length * 12 + (lead.contactMethod ? 16 : 0));
}

export async function saveOrUpdateLead(lead: Partial<Lead>) {
  if (!isSupabaseConfigured()) return "supabase-not-configured";

  const supabase = getSupabaseAdmin();
  const leadScore = scoreLead(lead);
  const status = lead.status ?? (leadScore >= 70 ? "hot" : "new");
  const payload = {
    customer_name: lead.customerName ?? "",
    company_name: lead.companyName ?? "",
    contact_method: lead.contactMethod ?? "",
    product_interest: lead.productInterest ?? "",
    material_type: lead.materialType ?? "",
    required_capacity: lead.requiredCapacity ?? "",
    budget_range: lead.budgetRange ?? "",
    urgency: lead.urgency ?? "",
    notes: lead.notes ?? "",
    conversation_summary: lead.conversationSummary ?? "",
    lead_score: leadScore,
    status
  };

  if (lead.contactMethod) {
    const { data: existing } = await supabase
      .from("leads")
      .select("id")
      .eq("contact_method", lead.contactMethod)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing?.id) {
      const { error } = await supabase.from("leads").update(payload).eq("id", existing.id);
      if (error) throw new Error(`Could not update lead: ${error.message}`);
      return existing.id as string;
    }
  }

  const { data, error } = await supabase.from("leads").insert(payload).select("id").single();
  if (error) throw new Error(`Could not save lead: ${error.message}`);
  return data.id as string;
}

export async function listLeadsFromSupabase(filters?: { status?: string; product?: string }) {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  if (filters?.status && filters.status !== "all") query = query.eq("status", filters.status);
  if (filters?.product && filters.product !== "all") query = query.ilike("product_interest", `%${filters.product}%`);

  const { data, error } = await query;
  if (error) throw new Error(`Could not list leads: ${error.message}`);
  return ((data ?? []) as LeadRow[]).map(toLead);
}

export async function saveConversationMessage(sessionId: string, role: "user" | "assistant", content: string) {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("conversations").insert({
    session_id: sessionId,
    role,
    content
  });
  if (error) throw new Error(`Could not save conversation: ${error.message}`);
}

export async function getAdminStats() {
  if (!isSupabaseConfigured()) {
    return { documents: 0, chunks: 0, leads: 0, recentConversations: [], recentDocuments: [] };
  }

  const supabase = getSupabaseAdmin();
  const [documents, chunks, leads, conversations, recentDocuments] = await Promise.all([
    supabase.from("documents").select("id", { count: "exact", head: true }),
    supabase.from("document_chunks").select("id", { count: "exact", head: true }),
    supabase.from("leads").select("id", { count: "exact", head: true }),
    supabase.from("conversations").select("id, session_id, role, content, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("documents").select("id, file_name, file_type, uploaded_at, status").order("uploaded_at", { ascending: false }).limit(8)
  ]);

  for (const result of [documents, chunks, leads, conversations, recentDocuments]) {
    if (result.error) throw new Error(result.error.message);
  }

  return {
    documents: documents.count ?? 0,
    chunks: chunks.count ?? 0,
    leads: leads.count ?? 0,
    recentConversations: conversations.data ?? [],
    recentDocuments: recentDocuments.data ?? []
  };
}

export async function listDocumentsFromSupabase() {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documents")
    .select("id, file_name, file_type, file_url, uploaded_at, status")
    .order("uploaded_at", { ascending: false });
  if (error) throw new Error(`Could not list documents: ${error.message}`);
  return data ?? [];
}
