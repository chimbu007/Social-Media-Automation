import { Link } from "react-router-dom";
import { useStore } from "../../data/store";
import StatusBadge from "../../components/StatusBadge";
import PlatformIcon from "../../components/PlatformIcon";
import { timeAgo } from "../../utils/format";

export default function ManagerDashboard() {
  const { currentUser, posts, companies } = useStore();
  const mine = posts.filter((p) => p.authorId === currentUser.id);
  const assigned = companies.filter((c) => currentUser.companyIds.includes(c.id));

  const stats = [
    { label: "Pending", value: mine.filter((p) => p.status === "pending").length },
    { label: "Approved", value: mine.filter((p) => p.status === "approved").length },
    { label: "Rejected", value: mine.filter((p) => p.status === "rejected").length },
    { label: "Companies", value: assigned.length },
  ];

  const companyName = (id) => companies.find((c) => c.id === id)?.name || "—";

  return (
    <div className="fade-up">
      <div className="row between page-head">
        <div>
          <h1>Hi, {currentUser.name.split(" ")[0]} 👋</h1>
          <p>Create content and track approvals.</p>
        </div>
        <Link to="/manager/create" className="btn btn-primary">+ Create post</Link>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className="card stat">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1.5fr 1fr" }}>
        <div className="card card-pad">
          <div className="row between" style={{ marginBottom: 6 }}>
            <h3>Recent submissions</h3>
            <Link to="/manager/submissions" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {mine.length === 0 ? (
            <p className="muted" style={{ padding: "16px 0" }}>No posts yet. Create your first one.</p>
          ) : (
            mine.slice(0, 5).map((p) => (
              <div key={p.id} className="list-item">
                <div className="row gap-8">
                  {p.platforms.map((pl) => <PlatformIcon key={pl} id={pl} size={22} />)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 500 }}>{companyName(p.companyId)}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{timeAgo(p.createdAt)}</div>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))
          )}
        </div>

        <div className="card card-pad">
          <h3 style={{ marginBottom: 10 }}>Your companies</h3>
          {assigned.length === 0 ? (
            <p className="muted">No companies assigned. Contact your admin.</p>
          ) : (
            assigned.map((c) => (
              <div key={c.id} className="list-item">
                <div className="avatar" style={{ width: 34, height: 34, background: "var(--accent)" }}>
                  {c.name[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 500 }}>{c.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{c.industry}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
