import { chunkText, type TextChunk } from "@/lib/chunk";
import { createEmbedding } from "@/lib/embeddings";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/admin";

export type DocumentMetadataInput = {
  fileName: string;
  fileType: string;
  fileUrl?: string;
  status?: string;
};

export type RelevantChunk = {
  id: string;
  document_id: string;
  content: string;
  source_name: string;
  similarity: number;
};

export function chunkDocumentText(text: string, source = "uploaded-document") {
  return chunkText(text, source);
}

export async function saveDocumentMetadata(file: DocumentMetadataInput) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documents")
    .insert({
      file_name: file.fileName,
      file_type: file.fileType,
      file_url: file.fileUrl ?? "",
      status: file.status ?? "uploaded"
    })
    .select("id, file_name, file_type, file_url, uploaded_at, status")
    .single();

  if (error) throw new Error(`Could not save document metadata: ${error.message}`);
  return data;
}

export async function saveDocumentChunks(documentId: string, chunks: TextChunk[]) {
  const supabase = getSupabaseAdmin();
  const rows = [];

  for (let index = 0; index < chunks.length; index += 1) {
    const chunk = chunks[index];
    rows.push({
      document_id: documentId,
      chunk_index: index,
      content: chunk.text,
      embedding: await createEmbedding(chunk.text),
      source_name: chunk.source
    });
  }

  if (!rows.length) return 0;

  const { error } = await supabase.from("document_chunks").insert(rows);
  if (error) throw new Error(`Could not save document chunks: ${error.message}`);
  return rows.length;
}

export async function searchRelevantChunks(query: string, limit = 5) {
  if (!isSupabaseConfigured()) return [];

  const supabase = getSupabaseAdmin();
  try {
    const embedding = await createEmbedding(query);
    const { data, error } = await supabase.rpc("match_document_chunks", {
      query_embedding: embedding,
      match_count: limit
    });

    if (error) throw new Error(`Vector search failed: ${error.message}`);

    const matches = (data ?? []) as RelevantChunk[];
    if (matches.length) return matches;
  } catch (error) {
    console.warn("Vector embedding search unavailable; falling back to latest document chunks.", error);
  }

  const fallback = await supabase
    .from("document_chunks")
    .select("id, document_id, content, source_name")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (fallback.error) throw new Error(`Fallback chunk search failed: ${fallback.error.message}`);

  return (fallback.data ?? []).map((chunk) => ({
    ...chunk,
    similarity: 0
  })) as RelevantChunk[];
}

export function buildRagContext(chunks: RelevantChunk[]) {
  return chunks
    .map((chunk, index) => `Source ${index + 1}: ${chunk.source_name}\n${chunk.content}`)
    .join("\n\n");
}
