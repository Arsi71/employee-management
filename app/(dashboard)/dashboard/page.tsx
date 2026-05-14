"use client";
import { useEffect, useState } from "react";

interface Stats { totalEmployees: number; totalDepartments: number; activeEmployees: number; totalSalaryPaid: number; }

const cards = [
  { key: "totalEmployees",   label: "Total Employees",  icon: "◉", bg: "var(--btn-blue)",    shadow: "rgba(26,111,181,0.25)" },
  { key: "activeEmployees",  label: "Active Employees", icon: "◈", bg: "var(--btn-emerald)", shadow: "rgba(26,122,74,0.25)" },
  { key: "totalDepartments", label: "Departments",      icon: "⬡", bg: "var(--btn-violet)",  shadow: "rgba(107,63,160,0.25)" },
  { key: "totalSalaryPaid",  label: "Total Salary Paid",icon: "◎", bg: "var(--btn-amber)",   shadow: "rgba(184,106,16,0.25)" },
];

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => { fetch("/api/stats").then((r) => r.json()).then(setStats); }, []);

  function fmt(key: string, val: number) {
    return key === "totalSalaryPaid" ? `$${val.toLocaleString()}` : val.toLocaleString();
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Dashboard Overview</h2>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>Welcome back — here's your summary</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map(({ key, label, icon, bg, shadow }) => {
          const val = stats ? (stats as any)[key] : null;
          return (
            <div key={key} className="rounded-2xl p-6 text-white shadow-md transition-all duration-200"
              style={{ background: bg, boxShadow: `0 4px 20px ${shadow}` }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 8px 28px ${shadow}`; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = `0 4px 20px ${shadow}`; }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{ background: "rgba(255,255,255,0.2)" }}>
                  {icon}
                </div>
                <span className="text-xs font-semibold uppercase tracking-widest opacity-70">Live</span>
              </div>
              <p className="text-3xl font-bold mb-1">{val !== null ? fmt(key, val) : "—"}</p>
              <p className="text-xs font-medium opacity-80 uppercase tracking-wider">{label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
