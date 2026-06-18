"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

export function UploadClient() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    setStatus("Uploading and indexing...");
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await response.json();
    if (response.ok) {
      setStatus(`Indexed ${data.filename} into ${data.chunkCount} chunks.`);
      setFile(null);
      event.currentTarget.reset();
    } else {
      setStatus(data.error ?? "Upload failed.");
    }
  }

  return (
    <form onSubmit={submit} className="rounded border border-slate-200 bg-white p-5 shadow-panel">
      <h2 className="text-xl font-bold text-ink">Upload product documents</h2>
      <p className="mt-1 text-sm text-steel">Supported demo formats: PDF, DOCX, TXT and MD.</p>
      <label className="mt-5 block rounded border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <input
          type="file"
          accept=".pdf,.docx,.txt,.md"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="sr-only"
        />
        <span className="mx-auto grid h-10 w-10 place-items-center rounded bg-ink text-white">
          <Upload size={18} aria-hidden />
        </span>
        <span className="mt-3 block font-semibold text-ink">{file ? file.name : "Choose a document"}</span>
        <span className="mt-1 block text-sm text-steel">The text will be chunked, embedded and stored locally.</span>
      </label>
      <div className="mt-4 flex items-center gap-3">
        <button disabled={!file} className="focus-ring rounded bg-mint px-4 py-2 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300">
          Upload and index
        </button>
        <span className="text-sm text-steel">{status}</span>
      </div>
    </form>
  );
}
