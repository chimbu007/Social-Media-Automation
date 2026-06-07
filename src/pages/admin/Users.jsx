import { useState } from "react";
import { useStore } from "../../data/store";
import Modal from "../../components/Modal";
import EmptyState from "../../components/EmptyState";
import { initials } from "../../utils/format";

const blank = { name: "", email: "", password: "", companyIds: [] };

export default function Users() {
  const { users, companies, addManager, updateManagerCompanies, removeManager } = useStore();
  const managers = users.filter((u) => u.role === "manager");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);

  function openCreate() {
    setEditing(null);
    setForm(blank);
    setOpen(true);
  }

  function openEdit(u) {
    setEditing(u);
    setForm({ name: u.name, email: u.email, password: u.password, companyIds: [...(u.companyIds || [])] });
    setOpen(true);
  }

  function toggleCompany(id) {
    setForm((f) => ({
      ...f,
      companyIds: f.companyIds.includes(id)
        ? f.companyIds.filter((c) => c !== id)
        : [...f.companyIds, id],
    }));
  }

  function save() {
    if (editing) {
      updateManagerCompanies(editing.id, form.companyIds);
    } else {
      if (!form.name.trim() || !form.email.trim() || !form.password.trim()) return;
      addManager(form.name.trim(), form.email.trim(), form.password, form.companyIds);
    }
    setOpen(false);
  }

  const companyName = (id) => companies.find((c) => c.id === id)?.name || id;

  return (
    <div className="fade-up">
      <div className="row between page-head">
        <div>
          <h1>Managers</h1>
          <p>Create manager accounts and assign companies.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add manager</button>
      </div>

      <div className="card">
        {managers.length === 0 ? (
          <EmptyState title="No managers yet" subtitle="Create a manager and assign companies." />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Assigned companies</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {managers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="row gap-12">
                      <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>{initials(u.name)}</div>
                      <span style={{ fontWeight: 500 }}>{u.name}</span>
                    </div>
                  </td>
                  <td className="muted">{u.email}</td>
                  <td>
                    <div className="row wrap gap-8">
                      {(u.companyIds || []).length === 0 ? (
                        <span className="muted">None</span>
                      ) : (
                        u.companyIds.map((id) => (
                          <span key={id} className="chip">{companyName(id)}</span>
                        ))
                      )}
                    </div>
                  </td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(u)}>Edit</button>{" "}
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => { if (confirm(`Remove ${u.name}?`)) removeManager(u.id); }}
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
        title={editing ? `Edit ${editing.name}` : "Add manager"}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>{editing ? "Save" : "Create"}</button>
          </>
        }
      >
        {!editing && (
          <>
            <div className="field">
              <label>Full name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" />
            </div>
            <div className="field">
              <label>Email</label>
              <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@arunijone.com" />
            </div>
            <div className="field">
              <label>Temporary password</label>
              <input className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
          </>
        )}

        <div className="field">
          <label>Assigned companies</label>
          {companies.length === 0 ? (
            <p className="muted" style={{ fontSize: 13 }}>No companies available.</p>
          ) : (
            companies.map((c) => (
              <label key={c.id} className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.companyIds.includes(c.id)}
                  onChange={() => toggleCompany(c.id)}
                />
                <span>{c.name}</span>
                <span className="muted" style={{ marginLeft: "auto", fontSize: 12 }}>{c.industry}</span>
              </label>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
