import React, { useState } from "react";
import { useValkey } from "../context/ValkeyContext";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

function VBadge({ cmd }) {
  return (
    <span style={{ fontSize: 10, fontFamily: "monospace", background: "#e6f9f1", color: "#00a86b", borderRadius: 3, padding: "2px 6px", fontWeight: 700 }}>
      ⚡ {cmd}
    </span>
  );
}

const Account = () => {
  const { login, session, userId, logout } = useValkey();

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regError, setRegError] = useState(null);
  const [regSuccess, setRegSuccess] = useState(null);
  const [regLoading, setRegLoading] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    const result = await login(loginEmail, loginPassword);
    setLoginLoading(false);
    if (!result?.token) {
      setLoginError(result?.message || result?.error || "Invalid email or password");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(null);
    setRegLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, email: regEmail, password: regPassword }),
      });
      const data = await res.json();
      if (data.error || data.message?.toLowerCase().includes("exist")) {
        setRegError(data.message || data.error || "Registration failed");
      } else {
        setRegSuccess("Account created! You can now log in.");
        setRegName(""); setRegEmail(""); setRegPassword("");
      }
    } catch (err) {
      setRegError("Network error. Is the backend running?");
    }
    setRegLoading(false);
  };

  // If already logged in
  if (session?.token) {
    return (
      <section className="account py-80">
        <div className="container container-lg">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="border border-gray-100 rounded-16 px-32 py-48 text-center">
                <div className="mb-24" style={{ width: 80, height: 80, background: "#e6f9f1", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                  <i className="ph-fill ph-user text-4xl text-main-600" />
                </div>
                <h5 className="fw-bold mb-4">Welcome back!</h5>
                <p className="text-gray-600 mb-4">{session.email || session.name || userId}</p>
                <div className="mb-24">
                  <VBadge cmd={`GET session:${session.token?.slice(0, 12)}… EX 86400`} />
                  <p className="text-xs text-gray-500 mt-4">Session stored in Valkey String · 24h TTL · auto-refreshed</p>
                </div>
                <div className="d-flex flex-column gap-8 align-items-center">
                  <p className="text-sm text-gray-600 mb-8">
                    <strong>User ID:</strong> <code style={{ fontSize: 11 }}>{userId}</code>
                  </p>
                  <button onClick={logout} className="btn btn-outline-danger rounded-pill px-32 py-12 d-flex align-items-center gap-8">
                    <i className="ph ph-sign-out" /> Sign Out
                  </button>
                </div>
                <div className="border border-main-100 rounded-12 p-16 mt-24" style={{ background: "#f0fff8" }}>
                  <p className="text-xs fw-bold text-main-600 mb-4">⚡ Session stored in Valkey</p>
                  <p className="text-xs text-gray-600 mb-0">
                    Key: <code>session:{session.token?.slice(0, 16)}…</code><br />
                    Command: <code>SET session:{"{token}"} {"{userId}"} EX 86400</code>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="account py-80">
      <div className="container container-lg">
        <div className="row gy-4">
          {/* ── Login ── */}
          <div className="col-xl-6 pe-xl-5">
            <div className="border border-gray-100 hover-border-main-600 transition-1 rounded-16 px-24 py-40 h-100">
              <div className="d-flex align-items-center justify-content-between mb-32">
                <h6 className="text-xl mb-0">Login</h6>
                <VBadge cmd="SET session EX 86400" />
              </div>

              <form onSubmit={handleLogin}>
                <div className="mb-24">
                  <label className="text-neutral-900 text-lg mb-8 fw-medium">
                    Email Address <span className="text-danger">*</span>
                  </label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="common-input"
                    placeholder="demo@valkey.io"
                    required
                  />
                </div>
                <div className="mb-24">
                  <label className="text-neutral-900 text-lg mb-8 fw-medium">Password</label>
                  <div className="position-relative">
                    <input
                      type={showLoginPw ? "text" : "password"}
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      className="common-input"
                      placeholder="Enter password"
                      required
                    />
                    <span
                      onClick={() => setShowLoginPw(!showLoginPw)}
                      className={`toggle-password position-absolute top-50 inset-inline-end-0 me-16 translate-middle-y cursor-pointer ph ${showLoginPw ? "ph-eye" : "ph-eye-slash"}`}
                      style={{ cursor: "pointer" }}
                    />
                  </div>
                </div>

                {loginError && (
                  <div className="alert alert-danger py-8 px-16 rounded-8 mb-16 text-sm">
                    <i className="ph ph-warning me-8" />{loginError}
                  </div>
                )}

                <button type="submit" disabled={loginLoading} className="btn btn-main rounded-pill py-12 px-32 w-100 fw-semibold d-flex align-items-center justify-content-center gap-8">
                  {loginLoading ? <><span className="spinner-border spinner-border-sm" /> Logging in…</> : <><i className="ph ph-sign-in" /> Log In</>}
                </button>
              </form>

              <div className="mt-24 p-16 rounded-12 border border-dashed border-gray-200" style={{ background: "#f8f9fa" }}>
                <p className="text-xs fw-bold text-gray-600 mb-8">Demo Credentials:</p>
                <div className="d-flex flex-column gap-4">
                  {[
                    { email: "demo@valkey.io", pass: "demo1234", role: "User" },
                    { email: "admin@valkey.io", pass: "admin1234", role: "Admin" },
                    { email: "user1@demo.com", pass: "user1234", role: "Arjun Sharma" },
                  ].map(c => (
                    <button key={c.email} onClick={() => { setLoginEmail(c.email); setLoginPassword(c.pass); }} className="text-start border-0 bg-transparent p-0 text-xs text-main-600 hover-text-main-700" style={{ cursor: "pointer", textDecoration: "underline" }}>
                      {c.role}: {c.email} / {c.pass}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Register ── */}
          <div className="col-xl-6 ps-xl-5">
            <div className="border border-gray-100 hover-border-main-600 transition-1 rounded-16 px-24 py-40 h-100">
              <div className="d-flex align-items-center justify-content-between mb-32">
                <h6 className="text-xl mb-0">Register</h6>
                <VBadge cmd="JSON.SET user:{id}" />
              </div>

              <form onSubmit={handleRegister}>
                <div className="mb-24">
                  <label className="text-neutral-900 text-lg mb-8 fw-medium">
                    Full Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    className="common-input"
                    placeholder="Your full name"
                    required
                  />
                </div>
                <div className="mb-24">
                  <label className="text-neutral-900 text-lg mb-8 fw-medium">
                    Email Address <span className="text-danger">*</span>
                  </label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    className="common-input"
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div className="mb-24">
                  <label className="text-neutral-900 text-lg mb-8 fw-medium">
                    Password <span className="text-danger">*</span>
                  </label>
                  <div className="position-relative">
                    <input
                      type={showRegPw ? "text" : "password"}
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      className="common-input"
                      placeholder="Min 6 characters"
                      minLength={6}
                      required
                    />
                    <span
                      onClick={() => setShowRegPw(!showRegPw)}
                      className={`toggle-password position-absolute top-50 inset-inline-end-0 me-16 translate-middle-y cursor-pointer ph ${showRegPw ? "ph-eye" : "ph-eye-slash"}`}
                      style={{ cursor: "pointer" }}
                    />
                  </div>
                </div>

                {regError && (
                  <div className="alert alert-danger py-8 px-16 rounded-8 mb-16 text-sm">
                    <i className="ph ph-warning me-8" />{regError}
                  </div>
                )}
                {regSuccess && (
                  <div className="alert alert-success py-8 px-16 rounded-8 mb-16 text-sm">
                    <i className="ph-fill ph-check-circle me-8" />{regSuccess}
                  </div>
                )}

                <button type="submit" disabled={regLoading} className="btn btn-main-two rounded-pill py-12 px-32 w-100 fw-semibold d-flex align-items-center justify-content-center gap-8">
                  {regLoading ? <><span className="spinner-border spinner-border-sm" /> Creating account…</> : <><i className="ph ph-user-plus" /> Create Account</>}
                </button>
              </form>

              <div className="border border-main-100 rounded-12 p-16 mt-24" style={{ background: "#f0fff8" }}>
                <p className="text-xs fw-bold text-main-600 mb-4">⚡ Registration stores data in Valkey JSON</p>
                <p className="text-xs text-gray-600 mb-0">
                  <code>JSON.SET user:{"{uuid}"} $ {"{profile}"}</code><br />
                  <code>SET email:{"{email}"} {"{userId}"}</code><br />
                  Password hashed with <code>bcrypt (12 rounds)</code>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Account;
