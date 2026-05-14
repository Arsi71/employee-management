"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const links = [
  { href: "/dashboard",   label: "Dashboard",   icon: "▣", color: "var(--btn-blue)" },
  { href: "/employees",   label: "Employees",   icon: "◉", color: "var(--btn-teal)" },
  { href: "/departments", label: "Departments", icon: "⬡", color: "var(--btn-violet)" },
  { href: "/salaries",    label: "Salaries",    icon: "◎", color: "var(--btn-amber)" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="w-60 min-h-screen flex flex-col shadow-md"
      style={{ background: "var(--bg-card)", borderRight: "1px solid var(--border)" }}>

      {/* Brand */}
      <div className="px-6 py-6" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm"
            style={{ background: "var(--btn-blue)" }}>
            <span className="text-white font-bold text-sm">E</span>
          </div>
          <div>
            <p className="font-bold text-sm tracking-wide" style={{ color: "var(--text-primary)" }}>EMS Portal</p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest px-3 mb-3" style={{ color: "var(--text-muted)" }}>Menu</p>
        {links.map((l) => {
          const active = pathname.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
              style={active
                ? { background: l.color, color: "#fff", boxShadow: `0 2px 8px ${l.color}55` }
                : { color: "var(--text-secondary)" }}
              onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = "var(--bg-surface)"; e.currentTarget.style.color = "var(--text-primary)"; } }}
              onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-secondary)"; } }}
            >
              <span className="w-5 text-center">{l.icon}</span>
              {l.label}
            </Link>
          );
        })}
      </nav>

      {/* User + Signout */}
      <div className="px-3 py-4" style={{ borderTop: "1px solid var(--border)" }}>
        {session?.user && (
          <div className="px-3 py-2.5 mb-2 rounded-xl" style={{ background: "var(--bg-surface)" }}>
            <p className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>{session.user.name}</p>
            <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-muted)" }}>{session.user.email}</p>
          </div>
        )}
        <button onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
          style={{ color: "var(--text-secondary)" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "var(--error-bg)"; e.currentTarget.style.color = "var(--btn-rose)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-secondary)"; }}
        >
          <span className="w-5 text-center">⏻</span> Sign Out
        </button>
      </div>
    </aside>
  );
}
