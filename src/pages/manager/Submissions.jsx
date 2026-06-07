import { useState } from "react";
import { useStore } from "../../data/store";
import StatusBadge from "../../components/StatusBadge";
import PostContent from "../../components/PostContent";
import EmptyState from "../../components/EmptyState";
import { timeAgo } from "../../utils/format";

const TABS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

export default function Submissions() {
  const { currentUser, posts, companies, deletePost } = useStore();
  const [tab, setTab] = useState("all");

  const mine = posts.filter((p) => p.authorId === currentUser.id);
  const filtered = mine.filter((p) => (tab === "all" ? true : p.status === tab));
  const companyName = (id) => companies.find((c) => c.id === id)?.name || "—";

  return (
    <div className="fade-up">
      <div className="page-head">
        <h1>My submissions</h1>
        <p>Track the approval status of everything you submit.</p>
      </div>

      <div className="tab-row">
        {TABS.map((t) => {
          const count = mine.filter((p) => (t.id === "all" ? true : p.status === t.id)).length;
          return (
            <button key={t.id} className={`tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label} {count ? <span className="muted">({count})</span> : null}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="🗂" title="No submissions" subtitle="Posts you submit will show up here." />
      ) : (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))" }}>
          {filtered.map((p) => (
            <div key={p.id} className="card card-pad">
              <div className="row between" style={{ marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{companyName(p.companyId)}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{timeAgo(p.createdAt)} · {p.mode}</div>
                </div>
                <StatusBadge status={p.status} />
              </div>

              <PostContent post={p} />

              {p.status === "rejected" && p.rejectReason && (
                <div style={{ marginTop: 12, padding: "10px 12px", background: "var(--red-soft)", borderRadius: 10, color: "var(--red)", fontSize: 13 }}>
                  Admin feedback: {p.rejectReason}
                </div>
              )}
              {p.status === "approved" && (
                <div className="stat-foot" style={{ marginTop: 12 }}>
                  ✓ Published to {p.platforms.length} channel{p.platforms.length > 1 ? "s" : ""}
                </div>
              )}

              {(p.status === "rejected" || p.status === "pending") && (
                <div className="row" style={{ marginTop: 14 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => { if (confirm("Delete this submission?")) deletePost(p.id); }}>
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
