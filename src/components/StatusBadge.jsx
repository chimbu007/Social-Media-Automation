const LABELS = {
  pending: "Pending review",
  approved: "Approved",
  published: "Published",
  rejected: "Rejected",
  draft: "Draft",
  scheduled: "Scheduled",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status}`}>
      <span className="badge-dot" />
      {LABELS[status] || status}
    </span>
  );
}
