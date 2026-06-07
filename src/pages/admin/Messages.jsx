import { useState } from "react";
import { useStore } from "../../data/store";
import { PLATFORMS } from "../../utils/platforms";
import PlatformIcon from "../../components/PlatformIcon";
import Modal from "../../components/Modal";
import EmptyState from "../../components/EmptyState";
import { timeAgo } from "../../utils/format";

export default function Messages() {
  const { messages, companies, markMessageRead, simulateIncoming } = useStore();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    companyId: companies[0]?.id || "",
    platform: "instagram",
    from: "",
    text: "",
    type: "message",
  });

  const companyName = (id) => companies.find((c) => c.id === id)?.name || "—";

  const filtered = messages.filter((m) => {
    if (filter === "unread") return !m.read;
    if (filter === "command") return m.type === "command";
    return true;
  });

  function send() {
    if (!form.from.trim() || !form.text.trim()) return;
    simulateIncoming(form.companyId, form.platform, form.from.trim(), form.text.trim(), form.type);
    setForm({ ...form, from: "", text: "" });
    setOpen(false);
  }

  return (
    <div className="fade-up">
      <div className="row between page-head">
        <div>
          <h1>Inbox</h1>
          <p>Messages and commands from your channels, unified in Arunijone SMA.</p>
        </div>
        <button className="btn btn-secondary" onClick={() => setOpen(true)}>Simulate incoming</button>
      </div>

      <div className="seg" style={{ marginBottom: 18 }}>
        {[
          { id: "all", label: "All" },
          { id: "unread", label: "Unread" },
          { id: "command", label: "Commands" },
        ].map((f) => (
          <button key={f.id} className={filter === f.id ? "active" : ""} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <EmptyState icon="✉" title="No messages" subtitle="Incoming messages and commands will appear here." />
        ) : (
          filtered.map((m) => (
            <div
              key={m.id}
              className="list-item"
              style={{ padding: "16px 20px", cursor: m.read ? "default" : "pointer", background: m.read ? "transparent" : "var(--accent-soft)" }}
              onClick={() => !m.read && markMessageRead(m.id)}
            >
              <PlatformIcon id={m.platform} size={34} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row gap-8">
                  <strong style={{ fontSize: 14 }}>{m.from}</strong>
                  {m.type === "command" && <span className="chip" style={{ fontSize: 11 }}>command</span>}
                  <span className="muted" style={{ fontSize: 12 }}>· {companyName(m.companyId)}</span>
                </div>
                <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>{m.text}</div>
              </div>
              <div className="row gap-8">
                <span className="muted" style={{ fontSize: 12 }}>{timeAgo(m.receivedAt)}</span>
                {!m.read && <span className="unread-dot" />}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Simulate incoming message"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={send} disabled={!form.from.trim() || !form.text.trim()}>
              Receive
            </button>
          </>
        }
      >
        <p className="muted" style={{ marginTop: 0, fontSize: 13 }}>
          In production these arrive via platform webhooks. Use this to preview the unified inbox.
        </p>
        <div className="field">
          <label>Company</label>
          <select className="select" value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Platform</label>
          <select className="select" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>From</label>
          <input className="input" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} placeholder="@username or phone" />
        </div>
        <div className="field">
          <label>Message / command</label>
          <textarea className="textarea" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder="Type a message or /command" />
        </div>
        <label className="checkbox-row" style={{ marginBottom: 0 }}>
          <input
            type="checkbox"
            checked={form.type === "command"}
            onChange={(e) => setForm({ ...form, type: e.target.checked ? "command" : "message" })}
          />
          <span>This is a command (e.g. /help)</span>
        </label>
      </Modal>
    </div>
  );
}
