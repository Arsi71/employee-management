"use client";
import { useEffect, useState } from "react";

interface Department { _id: string; name: string; description: string; }

const accents = [
  { bg: "var(--btn-blue)",    light: "rgba(26,111,181,0.1)",   text: "var(--btn-blue)" },
  { bg: "var(--btn-violet)",  light: "rgba(107,63,160,0.1)",   text: "var(--btn-violet)" },
  { bg: "var(--btn-teal)",    light: "rgba(14,138,122,0.1)",   text: "var(--btn-teal)" },
  { bg: "var(--btn-amber)",   light: "rgba(184,106,16,0.1)",   text: "var(--btn-amber)" },
];

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState({ name: "", description: "" });

  async function fetchDepts() { setDepartments(await fetch("/api/departments").then((r) => r.json())); }
  useEffect(() => { fetchDepts(); }, []);

  function openAdd() { setEditing(null); setForm({ name: "", description: "" }); setModal(true); }
  function openEdit(d: Department) { setEditing(d); setForm({ name: d.name, description: d.description }); setModal(true); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) await fetch(`/api/departments/${editing._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    else await fetch("/api/departments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setModal(false); fetchDepts();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this department?")) return;
    await fetch(`/api/departments/${id}`, { method: "DELETE" }); fetchDepts();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-7">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Departments <span className="text-lg font-normal" style={{ color: "var(--text-muted)" }}>({departments.length})</span>
          </h2>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-secondary)" }}>Organize your teams</p>
        </div>
        <button onClick={openAdd}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-sm transition-all duration-200"
          style={{ background: "var(--btn-violet)" }}
          onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(107,63,160,0.4)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; e.currentTarget.style.boxShadow = "none"; }}>
          + Add Department
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((d, i) => {
          const { bg, light, text } = accents[i % accents.length];
          return (
            <div key={d._id} className="rounded-2xl p-6 shadow-sm transition-all duration-200"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl font-bold text-white shadow-sm"
                  style={{ background: bg }}>
                  {d.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(d)}
                    className="px-3 py-1 rounded-lg text-xs font-semibold text-white transition-all duration-150"
                    style={{ background: "var(--btn-blue)" }}
                    onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; }}>Edit</button>
                  <button onClick={() => handleDelete(d._id)}
                    className="px-3 py-1 rounded-lg text-xs font-semibold text-white transition-all duration-150"
                    style={{ background: "var(--btn-rose)" }}
                    onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; }}>Delete</button>
                </div>
              </div>
              <h3 className="font-bold text-base mb-1" style={{ color: text }}>{d.name}</h3>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{d.description || "No description"}</p>
            </div>
          );
        })}
        {departments.length === 0 && <p className="text-sm col-span-3 py-10 text-center" style={{ color: "var(--text-muted)" }}>No departments yet.</p>}
      </div>

      {modal && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(13,33,55,0.4)", backdropFilter: "blur(4px)" }}>
          <div className="rounded-2xl p-7 w-full max-w-sm shadow-xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <h3 className="text-lg font-bold mb-5" style={{ color: "var(--text-primary)" }}>
              {editing ? "Edit Department" : "Add Department"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="classic-input w-full rounded-xl px-4 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3} className="classic-input w-full rounded-xl px-4 py-2.5 text-sm resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit"
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
                  style={{ background: "var(--btn-violet)" }}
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
