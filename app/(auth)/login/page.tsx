"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Tab = "login" | "signup" | "forgot" | "reset";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", role: "admin", resetToken: "", newPassword: "", confirmNewPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setError(""); setSuccess("");
  }

  function switchTab(t: Tab) { setTab(t); setError(""); setSuccess(""); }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
    if (res?.error) { setError("Invalid email or password"); setLoading(false); }
    else router.push("/dashboard");
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError("Passwords do not match"); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password, role: form.role }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) { setError(data.error || "Signup failed. Please try again."); }
      else {
        setSuccess("Account created! Signing you in...");
        await signIn("credentials", { email: form.email, password: form.password, redirect: false });
        router.push("/dashboard");
      }
    } catch { setLoading(false); setError("Something went wrong. Please try again."); }
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) { setError(data.error || "Something went wrong."); }
      else {
        // In production, token would be emailed. Here we pre-fill it for dev.
        if (data.token) {
          setForm((f) => ({ ...f, resetToken: data.token }));
          setSuccess("Reset token generated. Enter it below with your new password.");
        } else {
          setSuccess(data.message);
        }
        switchTab("reset");
      }
    } catch { setLoading(false); setError("Something went wrong. Please try again."); }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (form.newPassword !== form.confirmNewPassword) { setError("Passwords do not match"); return; }
    if (form.newPassword.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: form.resetToken, password: form.newPassword }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) { setError(data.error || "Reset failed."); }
      else { setSuccess("Password reset! You can now sign in."); switchTab("login"); }
    } catch { setLoading(false); setError("Something went wrong. Please try again."); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative" style={{ background: "linear-gradient(135deg, #c8e8f8 0%, #e8f4fd 50%, #d0eaf8 100%)" }}>
      <div className="absolute top-10 left-10 w-40 h-40 rounded-full pointer-events-none" style={{ background: "rgba(26,111,181,0.08)" }} />
      <div className="absolute bottom-10 right-10 w-56 h-56 rounded-full pointer-events-none" style={{ background: "rgba(14,138,122,0.07)" }} />
      <div className="absolute top-1/2 right-20 w-24 h-24 rounded-full pointer-events-none" style={{ background: "rgba(107,63,160,0.06)" }} />

      <div className="relative w-full max-w-sm mx-4">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-3 shadow-md" style={{ background: "var(--btn-blue)" }}>
            <span className="text-white text-2xl font-bold">E</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Employee Management</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>Admin Portal</p>
        </div>

        <div className="rounded-2xl p-7 shadow-lg" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          {/* Tabs — only show for login/signup */}
          {(tab === "login" || tab === "signup") && (
            <div className="flex rounded-xl p-1 mb-6" style={{ background: "var(--bg-surface)" }}>
              {(["login", "signup"] as const).map((t) => (
                <button key={t} onClick={() => switchTab(t)}
                  className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
                  style={tab === t
                    ? { background: "var(--btn-blue)", color: "#fff", boxShadow: "0 2px 8px rgba(26,111,181,0.3)" }
                    : { color: "var(--text-secondary)" }}>
                  {t === "login" ? "Sign In" : "Sign Up"}
                </button>
              ))}
            </div>
          )}

          {/* Forgot / Reset header */}
          {(tab === "forgot" || tab === "reset") && (
            <div className="mb-5">
              <button onClick={() => switchTab("login")} className="text-xs flex items-center gap-1 mb-3 transition-colors"
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "var(--btn-blue)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-muted)"; }}>
                ← Back to Sign In
              </button>
              <p className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                {tab === "forgot" ? "Reset your password" : "Set new password"}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                {tab === "forgot" ? "Enter your email to receive a reset token." : "Enter the reset token and your new password."}
              </p>
            </div>
          )}

          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid rgba(192,51,74,0.2)" }}>
              ⚠ {error}
            </div>
          )}
          {success && (
            <div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: "var(--success-bg)", color: "var(--success-text)", border: "1px solid rgba(26,122,74,0.2)" }}>
              ✓ {success}
            </div>
          )}

          {tab === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <Field label="Email" type="email" value={form.email} placeholder="admin@company.com" onChange={(v) => update("email", v)} />
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Password</label>
                  <button type="button" onClick={() => switchTab("forgot")}
                    className="text-xs transition-colors" style={{ color: "var(--btn-blue)" }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = "var(--btn-violet)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = "var(--btn-blue)"; }}>
                    Forgot password?
                  </button>
                </div>
                <input type="password" required value={form.password} placeholder="••••••••" onChange={(e) => update("password", e.target.value)}
                  className="classic-input w-full rounded-lg px-4 py-2.5 text-sm" />
              </div>
              <Btn loading={loading} label="Sign In" loadingLabel="Signing in..." color="var(--btn-blue)" />
            </form>
          )}

          {tab === "signup" && (
            <form onSubmit={handleSignup} className="space-y-4">
              <Field label="Full Name" type="text" value={form.name} placeholder="John Smith" onChange={(v) => update("name", v)} />
              <Field label="Email" type="email" value={form.email} placeholder="you@company.com" onChange={(v) => update("email", v)} />
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Role</label>
                <select value={form.role} onChange={(e) => update("role", e.target.value)} className="classic-select w-full rounded-lg px-4 py-2.5 text-sm">
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
              <Field label="Password" type="password" value={form.password} placeholder="Min. 6 characters" onChange={(v) => update("password", v)} />
              <Field label="Confirm Password" type="password" value={form.confirmPassword} placeholder="Repeat password" onChange={(v) => update("confirmPassword", v)} />
              <Btn loading={loading} label="Create Account" loadingLabel="Creating account..." color="var(--btn-teal)" />
            </form>
          )}

          {tab === "forgot" && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <Field label="Email" type="email" value={form.email} placeholder="admin@company.com" onChange={(v) => update("email", v)} />
              <Btn loading={loading} label="Send Reset Token" loadingLabel="Sending..." color="var(--btn-blue)" />
            </form>
          )}

          {tab === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <Field label="Reset Token" type="text" value={form.resetToken} placeholder="Paste your reset token" onChange={(v) => update("resetToken", v)} />
              <Field label="New Password" type="password" value={form.newPassword} placeholder="Min. 6 characters" onChange={(v) => update("newPassword", v)} />
              <Field label="Confirm New Password" type="password" value={form.confirmNewPassword} placeholder="Repeat new password" onChange={(v) => update("confirmNewPassword", v)} />
              <Btn loading={loading} label="Reset Password" loadingLabel="Resetting..." color="var(--btn-blue)" />
            </form>
          )}

          {(tab === "login" || tab === "signup") && (
            <p className="text-center text-xs mt-5" style={{ color: "var(--text-muted)" }}>
              {tab === "login" ? "No account? " : "Have an account? "}
              <button onClick={() => switchTab(tab === "login" ? "signup" : "login")}
                className="font-semibold transition-colors" style={{ color: "var(--btn-blue)" }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "var(--btn-violet)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "var(--btn-blue)"; }}>
                {tab === "login" ? "Sign up" : "Sign in"}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, type, value, placeholder, onChange }: {
  label: string; type: string; value: string; placeholder: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>{label}</label>
      <input type={type} required value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        className="classic-input w-full rounded-lg px-4 py-2.5 text-sm" />
    </div>
  );
}

function Btn({ loading, label, loadingLabel, color }: { loading: boolean; label: string; loadingLabel: string; color: string }) {
  return (
    <button type="submit" disabled={loading}
      className="w-full py-2.5 rounded-lg text-sm font-semibold tracking-wide transition-all duration-200 mt-1 disabled:opacity-50 text-white shadow-sm"
      style={{ background: color }}
      onMouseEnter={(e) => { if (!loading) e.currentTarget.style.filter = "brightness(1.1)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.filter = "brightness(1)"; }}>
      {loading ? loadingLabel : label}
    </button>
  );
}
