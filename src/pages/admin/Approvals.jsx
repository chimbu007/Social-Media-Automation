import { useState } from "react";
import { useStore } from "../../data/store";
import StatusBadge from "../../components/StatusBadge";
import PostContent from "../../components/PostContent";
import Modal from "../../components/Modal";
import EmptyState from "../../components/EmptyState";
import { timeAgo } from "../../utils/format";

const TABS = [
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Published" },
  { id: "rejected", label: "Rejected" },
  { id: "all", label: "All" },
];

export default function Approvals() {
  const { posts, companies, currentUser, approvePost, rejectPost } = useStore();
  const [tab, setTab] = useState("pending");
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");

  const companyName = (id) => companies.find((c) => c.id === id)?.name || "—";

  const filtered = posts.filter((p) => (tab === "all" ? true : p.status === tab));

  function confirmReject() {
    rejectPost(rejecting.id, currentUser.name, reason.trim() || "No reason provided");
    setRejecting(null);
    setReason("");
  }

  return (
    <div className="fade-up">
      <div className="page-head">
        <h1>Content approvals</h1>
        <p>Review submissions, then approve to publish automatically.</p>
      </div>

      <div className="tab-row">
        {TABS.map((t) => {
          const count = posts.filter((p) => (t.id === "all" ? true : p.status === t.id)).length;
          return (
            <button key={t.id} className={`tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label} {count ? <span className="muted">({count})</span> : null}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="✓" title="Nothing here" subtitle="No posts in this category." />
      ) : (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))" }}>
          {filtered.map((p) => (
            <div key={p.id} className="card card-pad">
              <div className="row between" style={{ marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{companyName(p.companyId)}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {p.authorName} · {timeAgo(p.createdAt)} · {p.mode}
                  </div>
                </div>
                <StatusBadge status={p.status} />
              </div>

              <PostContent post={p} />

              {p.status === "rejected" && p.rejectReason && (
                <div style={{ marginTop: 12, padding: "10px 12px", background: "var(--red-soft)", borderRadius: 10, color: "var(--red)", fontSize: 13 }}>
                  Rejected: {p.rejectReason}
                </div>
              )}

              {p.status === "pending" && (
                <div className="row gap-8" style={{ marginTop: 16 }}>
                  <button className="btn btn-success" onClick={() => approvePost(p.id, currentUser.name)}>
                    Approve & publish
                  </button>
                  <button className="btn btn-danger" onClick={() => setRejecting(p)}>Reject</button>
                </div>
              )}

              {p.status === "approved" && (
                <div className="stat-foot" style={{ marginTop: 14 }}>
                  ✓ Published to {p.platforms.length} channel{p.platforms.length > 1 ? "s" : ""}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title="Reject submission"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setRejecting(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={confirmReject}>Reject post</button>
          </>
        }
      >
        <div className="field">
          <label>Reason for rejection (sent to manager)</label>
          <textarea
            className="textarea"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Let the manager know what to fix…"
          />
        </div>
      </Modal>
    </div>
  );
}
