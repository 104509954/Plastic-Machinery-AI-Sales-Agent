import { productCategories } from "@/data/products";

export default function ProductsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-mint">Knowledge base</p>
        <h2 className="text-3xl font-bold text-ink">Product categories</h2>
      </div>
      <div className="grid gap-4">
        {productCategories.map((product) => (
          <article key={product.id} className="rounded border border-slate-200 bg-white p-5 shadow-panel">
            <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
              <div>
                <h3 className="text-xl font-bold text-ink">{product.nameZh}</h3>
                <p className="text-sm font-medium text-mint">{product.nameEn}</p>
              </div>
              <p className="text-sm text-steel">{product.useCase}</p>
            </div>
            <p className="mt-3 text-steel">{product.description}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <InfoList title="Key parameters" items={product.keyParameters} />
              <InfoList title="Selection logic" items={product.selectionLogic} />
              <InfoList title="Maintenance notes" items={product.maintenanceNotes} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function InfoList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="font-semibold text-ink">{title}</h4>
      <ul className="mt-2 space-y-1 text-sm text-steel">
        {items.map((item) => (
          <li key={item}>- {item}</li>
        ))}
      </ul>
    </div>
  );
}
