"use client";
import { useEffect, useState } from "react";

interface Department { _id: string; name: string; }
interface Employee { _id: string; name: string; email: string; phone: string; position: string; department: Department; status: string; joinDate: string; }

const EMPTY = { name: "", email: "", phone: "", position: "", department: "", status: "active", joinDate: "" };

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState(EMPTY);

  async function fetchEmployees(p = page) {
    const params = new URLSearchParams({ page: String(p), limit: "8" });
    if (search) params.set("search", search);
    if (filterDept) params.set("department", filterDept);
    if (filterStatus) params.set("status", filterStatus);
    const res = await fetch(`/api/employees?${params}`);
    const data = await res.json();
    setEmployees(data.employees); setTotal(data.total); setTotalPages(data.totalPages);
  }

  useEffect(() => { fetch("/api/departments").then((r) => r.json()).then(setDepartments); }, []);
  useEffect(() => { fetchEmployees(page); }, [page, search, filterDept, filterStatus]);

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true); }
  function openEdit(emp: Employee) {
    setEditing(emp);
    setForm({ name: emp.name, email: emp.email, phone: emp.phone, position: emp.position, department: emp.department._id, status: emp.status, joinDate: emp.joinDate.slice(0, 10) });
    setModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) await fetch(`/api/employees/${editing._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    else await fetch("/api/employees", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setModal(false); fetchEmployees(1); setPage(1);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this employee?")) return;
    await fetch(`/api/employees/${id}`, { method: "DELETE" });
    fetchEmployees(page);
  }

  const lbl = "block text-xs font-semibold uppercase tracking-wider mb-1.5";

  return (
    <div>
      <div className="flex items-center justify-between mb-7">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Employees <span className="text-lg font-normal" style={{ color: "var(--text-muted)" }}>({total})</span>
          </h2>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-secondary)" }}>Manage your workforce</p>
        </div>
        <button onClick={openAdd}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-sm transition-all duration-200"
          style={{ background: "var(--btn-teal)" }}
          onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(14,138,122,0.4)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; e.currentTarget.style.boxShadow = "none"; }}>
          + Add Employee
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input type="text" placeholder="Search by name..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="classic-input rounded-xl px-4 py-2 text-sm w-52 shadow-sm" />
        <select value={filterDept} onChange={(e) => { setFilterDept(e.target.value); setPage(1); }}
          className="classic-select rounded-xl px-4 py-2 text-sm shadow-sm">
          <option value="">All Departments</option>
          {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
          className="classic-select rounded-xl px-4 py-2 text-sm shadow-sm">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden shadow-sm" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <table className="w-full text-sm">
          <thead style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border)" }}>
            <tr>
              {["Name", "Email", "Position", "Department", "Status", "Join Date", "Actions"].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map((emp, i) => (
              <tr key={emp._id} className="transition-all duration-150"
                style={{ borderTop: i > 0 ? "1px solid var(--border-soft)" : "none" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              >
                <td className="px-5 py-3.5 font-semibold" style={{ color: "var(--text-primary)" }}>{emp.name}</td>
                <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>{emp.email}</td>
                <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>{emp.position}</td>
                <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>{emp.department?.name}</td>
                <td className="px-5 py-3.5">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                    style={emp.status === "active"
                      ? { background: "var(--success-bg)", color: "var(--success-text)" }
                      : { background: "var(--error-bg)", color: "var(--error-text)" }}>
                    {emp.status}
                  </span>
                </td>
                <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>{new Date(emp.joinDate).toLocaleDateString()}</td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(emp)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold text-white transition-all duration-150"
                      style={{ background: "var(--btn-blue)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; }}>Edit</button>
                    <button onClick={() => handleDelete(emp._id)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold text-white transition-all duration-150"
                      style={{ background: "var(--btn-rose)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.1)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr><td colSpan={7} className="text-center py-16 text-sm" style={{ color: "var(--text-muted)" }}>No employees found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-5">
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>Page {page} of {totalPages}</p>
        <div className="flex gap-2">
          {[{ label: "← Prev", disabled: page === 1, action: () => setPage(page - 1) },
            { label: "Next →", disabled: page === totalPages, action: () => setPage(page + 1) }].map(({ label, disabled, action }) => (
            <button key={label} disabled={disabled} onClick={action}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 disabled:opacity-40 text-white"
              style={{ background: "var(--btn-blue)" }}
              onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.filter = "brightness(1.1)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; }}
            >{label}</button>
          ))}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(13,33,55,0.4)", backdropFilter: "blur(4px)" }}>
          <div className="rounded-2xl p-7 w-full max-w-md shadow-xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <h3 className="text-lg font-bold mb-5" style={{ color: "var(--text-primary)" }}>
              {editing ? "Edit Employee" : "Add Employee"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { label: "Full Name", key: "name", type: "text" },
                { label: "Email", key: "email", type: "email" },
                { label: "Phone", key: "phone", type: "text" },
                { label: "Position", key: "position", type: "text" },
                { label: "Join Date", key: "joinDate", type: "date" },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className={lbl} style={{ color: "var(--text-secondary)" }}>{label}</label>
                  <input type={type} required={key !== "phone"} value={(form as any)[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="classic-input w-full rounded-xl px-4 py-2.5 text-sm" />
                </div>
              ))}
              <div>
                <label className={lbl} style={{ color: "var(--text-secondary)" }}>Department</label>
                <select required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="classic-select w-full rounded-xl px-4 py-2.5 text-sm">
                  <option value="">Select department</option>
                  {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className={lbl} style={{ color: "var(--text-secondary)" }}>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="classic-select w-full rounded-xl px-4 py-2.5 text-sm">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit"
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
                  style={{ background: "var(--btn-teal)" }}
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
