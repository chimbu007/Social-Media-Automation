import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../data/store";
import { PLATFORMS } from "../utils/platforms";
import PlatformIcon from "../components/PlatformIcon";

const DEMO = [
  { label: "Admin", email: "admin@arunijone.com", password: "admin123" },
  { label: "Manager", email: "priya@arunijone.com", password: "manager123" },
];

export default function Login() {
  const { login } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(e) {
    e.preventDefault();
    const res = login(email, password);
    if (res.ok) navigate(`/${res.user.role}`);
    else setError(res.error);
  }

  function quick(acc) {
    setEmail(acc.email);
    setPassword(acc.password);
    setError("");
    const res = login(acc.email, acc.password);
    if (res.ok) navigate(`/${res.user.role}`);
  }

  return (
    <div className="login-wrap">
      <div className="login-aside">
        <div className="brand">
          <span className="brand-mark">A</span>
          <div>
            <div className="brand-name" style={{ color: "#fff" }}>Arunijone</div>
            <div className="brand-sub" style={{ color: "rgba(255,255,255,0.6)" }}>SMA Platform</div>
          </div>
        </div>
        <div className="login-hero">
          <h2>Manage every channel from one place.</h2>
          <p>
            Plan, review and publish content across all your social platforms with a clean
            approval workflow built for teams.
          </p>
          <div className="login-platforms">
            {PLATFORMS.map((p) => (
              <PlatformIcon key={p.id} id={p.id} size={36} />
            ))}
          </div>
        </div>
        <div className="brand-sub" style={{ color: "rgba(255,255,255,0.5)" }}>
          © {new Date().getFullYear()} Arunijone
        </div>
      </div>

      <div className="login-form-side">
        <div className="login-card fade-up">
          <h1>Sign in</h1>
          <p className="sub">Welcome back. Please enter your details.</p>

          <form onSubmit={submit}>
            <div className="field">
              <label>Email</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@arunijone.com"
                autoComplete="username"
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            {error && <div className="error-text">{error}</div>}
            <button className="btn btn-primary btn-block" type="submit">
              Sign in
            </button>
          </form>

          <div className="demo-accounts">
            <div className="section-title">Demo accounts — tap to enter</div>
            {DEMO.map((acc) => (
              <div key={acc.email} className="demo-chip" onClick={() => quick(acc)}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{acc.label}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{acc.email}</div>
                </div>
                <span className="btn btn-ghost btn-sm">Enter →</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
