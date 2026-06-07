import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useStore } from "../data/store";
import { initials } from "../utils/format";

const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: "◰", end: true },
  { to: "/admin/accounts", label: "Accounts", icon: "🔗" },
  { to: "/admin/companies", label: "Companies", icon: "🏢" },
  { to: "/admin/users", label: "Managers", icon: "👤" },
  { to: "/admin/approvals", label: "Approvals", icon: "✓" },
  { to: "/admin/messages", label: "Inbox", icon: "✉" },
];

const MANAGER_NAV = [
  { to: "/manager", label: "Overview", icon: "◰", end: true },
  { to: "/manager/create", label: "Create post", icon: "✎" },
  { to: "/manager/submissions", label: "My submissions", icon: "🗂" },
];

export default function Layout() {
  const { currentUser, logout, messages, posts } = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const nav = currentUser.role === "admin" ? ADMIN_NAV : MANAGER_NAV;

  const pendingCount = posts.filter((p) => p.status === "pending").length;
  const unreadCount = messages.filter((m) => !m.read).length;

  const badgeFor = (to) => {
    if (to === "/admin/approvals" && pendingCount) return pendingCount;
    if (to === "/admin/messages" && unreadCount) return unreadCount;
    return null;
  };

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">A</span>
          <div>
            <div className="brand-name">Arunijone</div>
            <div className="brand-sub">SMA Platform</div>
          </div>
        </div>

        <nav className="nav">
          {nav.map((item) => {
            const count = badgeFor(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                onClick={() => setOpen(false)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {count ? <span className="nav-count">{count}</span> : null}
              </NavLink>
            );
          })}
        </nav>

        <div className="role-tag">{currentUser.role === "admin" ? "Administrator" : "Manager"}</div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="hamburger" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            ☰
          </button>
          <div className="topbar-spacer" />
          <div className="user-chip">
            <div className="avatar">{initials(currentUser.name)}</div>
            <div className="user-meta">
              <div className="user-name">{currentUser.name}</div>
              <div className="user-email muted">{currentUser.email}</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>

      {open && <div className="scrim" onClick={() => setOpen(false)} />}
    </div>
  );
}
