import { Link } from "react-router-dom";
import { useStore } from "../../data/store";
import StatusBadge from "../../components/StatusBadge";
import PlatformIcon from "../../components/PlatformIcon";
import { timeAgo, formatDate, DAY_MS } from "../../utils/format";

export default function AdminDashboard() {
  const { posts, companies, accounts, messages, users, lastCleanup } = useStore();

  const pending = posts.filter((p) => p.status === "pending");
  const published = posts.filter((p) => p.status === "approved");
  const managers = users.filter((u) => u.role === "manager");
  const unread = messages.filter((m) => !m.read);
  const nextCleanup = new Date((lastCleanup || 0) + 7 * DAY_MS);

  const companyName = (id) => companies.find((c) => c.id === id)?.name || "—";

  const stats = [
    { label: "Pending approvals", value: pending.length, foot: "Awaiting your review" },
    { label: "Published posts", value: published.length, foot: "Live across channels" },
    { label: "Connected accounts", value: accounts.length, foot: `${companies.length} companies` },
    { label: "Managers", value: managers.length, foot: "Active team members" },
  ];

  return (
    <div className="fade-up">
      <div className="page-head">
        <h1>Overview</h1>
        <p>Everything happening across Arunijone SMA.</p>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className="card stat">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-foot">{s.foot}</div>
          </div>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr" }}>
        <div className="card card-pad">
          <div className="row between" style={{ marginBottom: 6 }}>
            <h3>Pending approvals</h3>
            <Link to="/admin/approvals" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {pending.length === 0 ? (
            <p className="muted" style={{ padding: "18px 0" }}>No posts waiting for review. 🎉</p>
          ) : (
            pending.slice(0, 5).map((p) => (
              <div key={p.id} className="list-item">
                <div className="row gap-8">
                  {p.platforms.map((pl) => (
                    <PlatformIcon key={pl} id={pl} size={24} />
                  ))}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 500 }}>{companyName(p.companyId)}</div>
                  <div className="muted" style={{ fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {p.mode === "customized" ? "Customized post" : p.caption || "Media post"}
                  </div>
                </div>
                <div className="muted" style={{ fontSize: 12 }}>{timeAgo(p.createdAt)}</div>
                <StatusBadge status={p.status} />
              </div>
            ))
          )}
        </div>

        <div className="grid">
          <div className="card card-pad">
            <div className="row between" style={{ marginBottom: 10 }}>
              <h3>Inbox</h3>
              <Link to="/admin/messages" className="btn btn-ghost btn-sm">Open →</Link>
            </div>
            {unread.length === 0 ? (
              <p className="muted">No new messages.</p>
            ) : (
              unread.slice(0, 3).map((m) => (
                <div key={m.id} className="row gap-12" style={{ padding: "8px 0" }}>
                  <PlatformIcon id={m.platform} size={26} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500, fontSize: 13 }}>{m.from}</div>
                    <div className="muted" style={{ fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.text}</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="card card-pad">
            <h3 style={{ marginBottom: 8 }}>Storage cleanup</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              Old scheduled posts are cleared every 7 days automatically.
            </p>
            <div className="stat-foot" style={{ marginTop: 10 }}>
              Last run: {formatDate(lastCleanup)} · Next: {nextCleanup.toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
