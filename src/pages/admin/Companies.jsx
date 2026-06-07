import { useState } from "react";
import { useStore } from "../../data/store";
import Modal from "../../components/Modal";
import EmptyState from "../../components/EmptyState";
import { formatDate } from "../../utils/format";

export default function Companies() {
  const { companies, accounts, addCompany, removeCompany } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");

  function save() {
    if (!name.trim()) return;
    addCompany(name.trim(), industry.trim() || "—");
    setName("");
    setIndustry("");
    setOpen(false);
  }

  return (
    <div className="fade-up">
      <div className="row between page-head">
        <div>
          <h1>Companies</h1>
          <p>Manage the companies handled on the platform.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>+ Add company</button>
      </div>

      <div className="card">
        {companies.length === 0 ? (
          <EmptyState title="No companies yet" subtitle="Add your first company to get started." />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Industry</th>
                <th>Accounts</th>
                <th>Added</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 500 }}>{c.name}</td>
                  <td className="muted">{c.industry}</td>
                  <td>{accounts.filter((a) => a.companyId === c.id).length}</td>
                  <td className="muted">{formatDate(c.createdAt)}</td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        if (confirm(`Remove ${c.name}? This also removes its connected accounts.`))
                          removeCompany(c.id);
                      }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add company"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={!name.trim()}>Add</button>
          </>
        }
      >
        <div className="field">
          <label>Company name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Acme Inc." />
        </div>
        <div className="field">
          <label>Industry</label>
          <input className="input" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Technology" />
        </div>
      </Modal>
    </div>
  );
}
