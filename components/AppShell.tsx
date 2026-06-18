"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Database, FileUp, Home, LayoutDashboard, PackageSearch, Users } from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/chat", label: "Chat", icon: Bot },
  { href: "/upload", label: "Upload", icon: FileUp },
  { href: "/products", label: "Products", icon: PackageSearch },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/admin", label: "Admin", icon: LayoutDashboard }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded bg-ink text-white">
              <Database size={20} aria-hidden />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-mint">AI Sales Agent</p>
              <h1 className="text-lg font-bold text-ink">Plastic Machinery</h1>
            </div>
          </Link>
          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`focus-ring inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-medium transition ${
                    active ? "bg-ink text-white" : "bg-slate-100 text-steel hover:bg-slate-200"
                  }`}
                >
                  <Icon size={16} aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-6">{children}</main>
    </div>
  );
}
