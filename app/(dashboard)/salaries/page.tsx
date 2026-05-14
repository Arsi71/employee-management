"use client";
import { useEffect, useState } from "react";

interface Employee { _id: string; name: string; position: string; }
interface Salary { _id: string; employee: Employee; amount: number; month: number; year: number; status: string; }

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const EMPTY = { employee: "", amount: "", month: String(new Date().getMonth() + 1), year: String(new Date().getFullYear()), status: "pending" };

export default function SalariesPage() {
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Salary | null>(null);
  const [form, setForm] = useState(EMPTY);

  async function fetchSalaries() { setSalaries(await fetch("/api/salaries").then((r) => r.json())); }

  useEffect(() => {
    fetchSalaries();
    fetch("/api/employees?limit=100").then((r) => r.json()).then((d) => setEmployees(d.employees));
  }, []);

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true); }
  function openEdit(s: Salary) {
    setEditing(s);
    setForm({ employee: s.employee._id, amount: String(s.amount), month: String(s.month), year: String(s.year), status: s.status });
    setModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...form, amount: Number(form.amount), month: Number(form.month), year: Number(form.year) };
    if (editing) await fetch(`/api/salaries/${editing._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    else await fetch("/api/salaries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setModal(false); fetchSalaries();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this salary record?")) return;
    await fetch(`/api/salaries/${id}`, { method: "DELETE" }); fetchSalaries();
  }

  const lbl = "block text-xs font-semibold uppercase tracking-wider mb-1.5";

  return (
    <div>
      <div className="flex items-center justify-between mb-7">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Salary Records</h2>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-secondary)" }}>Track and manage payroll</p>
        </div>
        <button onClick={openAdd}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-sm transition-all duration-200"
          style={{ background: "var(--btn-emerald)" }}
          onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(26,122,74,0.4)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; e.currentTarget.style.boxShadow = "none"; }}>
          + Add Record
        </button>
      </div>

      <div className="rounded-2xl overflow-hidden shadow-sm" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <table className="w-full text-sm">
          <thead style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border)" }}>
            <tr>
              {["Employee", "Position", "Amount", "Month", "Year", "Status", "Actions"].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {salaries.map((s, i) => (
              <tr key={s._id} className="transition-all duration-150"
                style={{ borderTop: i > 0 ? "1px solid var(--border-soft)" : "none" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              >
                <td className="px-5 py-3.5 font-semibold" style={{ color: "var(--text-primary)" }}>{s.employee?.name}</td>
                <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>{s.employee?.position}</td>
                <td className="px-5 py-3.5 font-bold" style={{ color: "var(--btn-emerald)" }}>${s.amount.toLocaleString()}</td>
                <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>{MONTHS[s.month - 1]}</td>
                <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>{s.year}</td>
                <td className="px-5 py-3.5">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                    style={s.status === "paid"
                      ? { background: "var(--success-bg)", color: "var(--success-text)" }
                      : { background: "rgba(184,106,16,0.12)", color: "var(--btn-amber)" }}>
                    {s.status}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(s)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold text-white transition-all duration-150"
                      style={{ background: "var(--btn-blue)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; }}>Edit</button>
                    <button onClick={() => handleDelete(s._id)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold text-white transition-all duration-150"
                      style={{ background: "var(--btn-rose)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {salaries.length === 0 && (
              <tr><td colSpan={7} className="text-center py-16 text-sm" style={{ color: "var(--text-muted)" }}>No salary records found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(13,33,55,0.4)", backdropFilter: "blur(4px)" }}>
          <div className="rounded-2xl p-7 w-full max-w-sm shadow-xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <h3 className="text-lg font-bold mb-5" style={{ color: "var(--text-primary)" }}>
              {editing ? "Edit Salary" : "Add Salary Record"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className={lbl} style={{ color: "var(--text-secondary)" }}>Employee</label>
                <select required value={form.employee} onChange={(e) => setForm({ ...form, employee: e.target.value })}
                  className="classic-select w-full rounded-xl px-4 py-2.5 text-sm">
                  <option value="">Select employee</option>
                  {employees.map((e) => <option key={e._id} value={e._id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className={lbl} style={{ color: "var(--text-secondary)" }}>Amount ($)</label>
                <input type="number" required min={0} value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="classic-input w-full rounded-xl px-4 py-2.5 text-sm" />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className={lbl} style={{ color: "var(--text-secondary)" }}>Month</label>
                  <select value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })}
                    className="classic-select w-full rounded-xl px-4 py-2.5 text-sm">
                    {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                  </select>
                </div>
                <div className="flex-1">
                  <label className={lbl} style={{ color: "var(--text-secondary)" }}>Year</label>
                  <input type="number" required value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="classic-input w-full rounded-xl px-4 py-2.5 text-sm" />
                </div>
              </div>
              <div>
                <label className={lbl} style={{ color: "var(--text-secondary)" }}>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="classic-select w-full rounded-xl px-4 py-2.5 text-sm">
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit"
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
                  style={{ background: "var(--btn-emerald)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; }}>
                  {editing ? "Update" : "Add"}
                </button>
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                  style={{ background: "var(--bg-surface)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-hover)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
