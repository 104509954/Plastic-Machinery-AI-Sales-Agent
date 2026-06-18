import { UploadClient } from "@/components/UploadClient";

export default function UploadPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-mint">Document ingestion</p>
        <h2 className="text-3xl font-bold text-ink">Upload knowledge documents</h2>
      </div>
      <UploadClient />
    </div>
  );
}
