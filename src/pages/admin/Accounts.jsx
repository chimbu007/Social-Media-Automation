import { useState } from "react";
import { useStore } from "../../data/store";
import { PLATFORMS } from "../../utils/platforms";
import PlatformIcon from "../../components/PlatformIcon";
import Modal from "../../components/Modal";
import EmptyState from "../../components/EmptyState";
import { formatDate } from "../../utils/format";

export default function Accounts() {
  const { companies, accounts, connectAccount, disconnectAccount } = useStore();
  const [open, setOpen] = useState(false);
  const [companyId, setCompanyId] = useState(companies[0]?.id || "");
  const [platformId, setPlatformId] = useState("facebook");
  const [handle, setHandle] = useState("");

  function save() {
    if (!companyId || !handle.trim()) return;
    connectAccount(companyId, platformId, handle.trim());
    setHandle("");
    setOpen(false);
  }

  return (
    <div className="fade-up">
      <div className="row between page-head">
        <div>
          <h1>Account connectivity</h1>
          <p>Connect and manage company social accounts.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          + Connect account
        </button>
      </div>

      {companies.length === 0 && (
        <EmptyState title="No companies yet" subtitle="Add a company first to connect accounts." />
      )}

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))" }}>
        {companies.map((c) => {
          const list = accounts.filter((a) => a.companyId === c.id);
          return (
            <div key={c.id} className="card card-pad">
              <div className="row between" style={{ marginBottom: 12 }}>
                <div>
                  <h3>{c.name}</h3>
                  <div className="muted" style={{ fontSize: 13 }}>{c.industry}</div>
                </div>
                <span className="chip">{list.length} connected</span>
              </div>
              {list.length === 0 ? (
                <p className="muted" style={{ fontSize: 13 }}>No accounts connected.</p>
              ) : (
                list.map((a) => (
                  <div key={a.id} className="list-item">
                    <PlatformIcon id={a.platform} size={30} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500 }}>{a.handle}</div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        Connected {formatDate(a.connectedAt)}
                      </div>
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => disconnectAccount(a.id)}>
                      Disconnect
                    </button>
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Connect a social account"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={!handle.trim() || !companyId}>
              Connect
            </button>
          </>
        }
      >
        <div className="field">
          <label>Company</label>
          <select className="select" value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Platform</label>
          <div className="platform-grid">
            {PLATFORMS.map((p) => (
              <div
                key={p.id}
                className={`platform-toggle ${platformId === p.id ? "selected" : ""}`}
                onClick={() => setPlatformId(p.id)}
              >
                <PlatformIcon id={p.id} size={28} />
                {p.name}
              </div>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Account handle / name</label>
          <input
            className="input"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="@yourbrand"
          />
        </div>
        <p className="muted" style={{ fontSize: 12 }}>
          Access credentials are stored securely on the backend (OAuth tokens). This demo records the
          connection only.
        </p>
      </Modal>
    </div>
  );
}
