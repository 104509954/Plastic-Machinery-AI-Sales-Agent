import { NextResponse } from "next/server";
import { extractTextFromFile, sanitizeFilename } from "@/lib/documents";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { chunkDocumentText, saveDocumentChunks, saveDocumentMetadata } from "@/lib/vector-search";
import { listDocumentsFromSupabase } from "@/lib/supabase-data";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please upload a file." }, { status: 400 });
    }

    const safeName = `${Date.now()}-${sanitizeFilename(file.name)}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const text = await extractTextFromFile(file);
    const fileType = file.name.split(".").pop()?.toLowerCase() ?? "unknown";
    let fileUrl = "";

    try {
      const supabase = getSupabaseAdmin();
      const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "documents";
      const { error: uploadError } = await supabase.storage.from(bucket).upload(safeName, bytes, {
        contentType: file.type || "application/octet-stream",
        upsert: false
      });
      if (!uploadError) {
        const { data } = supabase.storage.from(bucket).getPublicUrl(safeName);
        fileUrl = data.publicUrl;
      }
    } catch {
      fileUrl = "";
    }

    const document = await saveDocumentMetadata({
      fileName: safeName,
      fileType,
      fileUrl,
      status: "indexed"
    });
    const chunks = chunkDocumentText(text, safeName);
    const chunkCount = await saveDocumentChunks(document.id, chunks);

    return NextResponse.json({ document, filename: safeName, bytes: bytes.length, chunkCount });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown upload error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ documents: await listDocumentsFromSupabase() });
}
