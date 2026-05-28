import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";

export function AuthPage() {
  const { user, login, register, loading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = useMemo(() => {
    const state = location.state as any;
    return (state?.from as string) || "/";
  }, [location.state]);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMsg(null);

    if (mode === "login") {
      await login(email, password);
      navigate(from, { replace: true });
      return;
    }

    await register(name, email, password);
    setSuccessMsg("Account created. Please log in.");
    setMode("login");
  }

  return (
    <div className="container">
      <div className="panel">
        <div className="panel-inner">
          <h1 className="title">{mode === "login" ? "Login" : "Register"}</h1>
          <p className="subtitle">EduEssentials uses JWT authentication.</p>

          <div className="spacer" />

          {loading ? <LoadingSpinner label="Please wait..." /> : null}
          {error ? <ErrorBanner message={error} /> : null}
          {successMsg ? <div className="alert" style={{ borderColor: "rgba(34,197,94,.35)" }}>{successMsg}</div> : null}

          {user && mode === "login" ? (
            <div className="alert">You are already logged in.</div>
          ) : null}

          <form onSubmit={onSubmit} className="grid" style={{ gridTemplateColumns: "1fr", gap: 12, marginTop: 12 }}>
            {mode === "register" ? (
              <div className="field">
                <label htmlFor="name">Name</label>
                <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            ) : null}

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
              />
            </div>

            <div className="row" style={{ justifyContent: "space-between" }}>
              <button className="btn" type="button" onClick={() => setMode(mode === "login" ? "register" : "login")}>
                {mode === "login" ? "Create account" : "Have an account?"}
              </button>
              <button className="btn primary" type="submit" disabled={loading}>
                {mode === "login" ? "Login" : "Register"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

