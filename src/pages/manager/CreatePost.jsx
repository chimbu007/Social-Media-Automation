import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../data/store";
import { PLATFORMS } from "../../utils/platforms";
import PlatformIcon from "../../components/PlatformIcon";

function fileMeta(file) {
  return { type: file.type.startsWith("video") ? "video" : "image", name: file.name };
}

export default function CreatePost() {
  const { currentUser, companies, accounts, submitPost } = useStore();
  const navigate = useNavigate();

  const assigned = companies.filter((c) => currentUser.companyIds.includes(c.id));
  const [companyId, setCompanyId] = useState(assigned[0]?.id || "");
  const [mode, setMode] = useState("unified");
  const [selected, setSelected] = useState([]);
  const [caption, setCaption] = useState("");
  const [media, setMedia] = useState([]);
  const [variants, setVariants] = useState({});
  const [done, setDone] = useState(false);
  const fileRef = useRef(null);

  // platforms that the selected company actually has connected
  const available = useMemo(() => {
    const ids = new Set(accounts.filter((a) => a.companyId === companyId).map((a) => a.platform));
    return PLATFORMS.filter((p) => ids.has(p.id));
  }, [accounts, companyId]);

  function togglePlatform(id) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  function onFiles(e, platformId) {
    const files = Array.from(e.target.files || []).map(fileMeta);
    if (platformId) {
      setVariants((v) => ({
        ...v,
        [platformId]: { ...(v[platformId] || { caption: "" }), media: [...((v[platformId]?.media) || []), ...files] },
      }));
    } else {
      setMedia((m) => [...m, ...files]);
    }
    e.target.value = "";
  }

  const valid = useMemo(() => {
    if (!companyId || selected.length === 0) return false;
    if (mode === "unified") return caption.trim() || media.length > 0;
    return selected.every((p) => (variants[p]?.caption?.trim() || (variants[p]?.media || []).length > 0));
  }, [companyId, selected, mode, caption, media, variants]);

  function submit() {
    const base = {
      companyId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      mode,
      platforms: selected,
    };
    if (mode === "unified") {
      submitPost({ ...base, caption: caption.trim(), media, variants: {} });
    } else {
      const v = {};
      selected.forEach((p) => {
        v[p] = { caption: (variants[p]?.caption || "").trim(), media: variants[p]?.media || [] };
      });
      submitPost({ ...base, caption: "", media: [], variants: v });
    }
    setDone(true);
    setTimeout(() => navigate("/manager/submissions"), 900);
  }

  if (assigned.length === 0) {
    return (
      <div className="fade-up">
        <div className="page-head"><h1>Create post</h1></div>
        <div className="card card-pad"><p className="muted">You have no companies assigned yet. Please contact your admin.</p></div>
      </div>
    );
  }

  return (
    <div className="fade-up" style={{ maxWidth: 760 }}>
      <div className="page-head">
        <h1>Create post</h1>
        <p>Compose content and submit it to admin for approval.</p>
      </div>

      {done && (
        <div className="card card-pad" style={{ background: "var(--green-soft)", color: "var(--green)", marginBottom: 18 }}>
          ✓ Submitted for approval. Redirecting…
        </div>
      )}

      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="field" style={{ marginBottom: 0 }}>
          <label>Company</label>
          <select
            className="select"
            value={companyId}
            onChange={(e) => { setCompanyId(e.target.value); setSelected([]); }}
          >
            {assigned.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="section-title">Posting mode</div>
        <div className="seg">
          <button className={mode === "unified" ? "active" : ""} onClick={() => setMode("unified")}>Unified</button>
          <button className={mode === "customized" ? "active" : ""} onClick={() => setMode("customized")}>Customized</button>
        </div>
        <p className="muted" style={{ fontSize: 13, marginBottom: 0, marginTop: 12 }}>
          {mode === "unified"
            ? "One caption and media set for every selected platform."
            : "Tailor a different caption and media for each platform."}
        </p>
      </div>

      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="section-title">Platforms</div>
        {available.length === 0 ? (
          <p className="muted" style={{ fontSize: 13 }}>
            No connected accounts for this company. Ask your admin to connect one.
          </p>
        ) : (
          <div className="platform-grid">
            {available.map((p) => (
              <div
                key={p.id}
                className={`platform-toggle ${selected.includes(p.id) ? "selected" : ""}`}
                onClick={() => togglePlatform(p.id)}
              >
                <PlatformIcon id={p.id} size={28} />
                {p.name}
              </div>
            ))}
          </div>
        )}
      </div>

      {selected.length > 0 && mode === "unified" && (
        <div className="card card-pad" style={{ marginBottom: 18 }}>
          <div className="section-title">Content</div>
          <div className="field">
            <label>Caption</label>
            <textarea className="textarea" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Write a caption for all selected platforms…" />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Media</label>
            <div className="dropzone" onClick={() => fileRef.current?.click()}>
              ⬆ Click to upload images or videos
            </div>
            <input ref={fileRef} type="file" multiple accept="image/*,video/*" hidden onChange={(e) => onFiles(e)} />
            {media.length > 0 && (
              <div style={{ marginTop: 8 }}>
                {media.map((m, i) => (
                  <span key={i} className="media-thumb">
                    {m.type === "video" ? "🎬" : "🖼"} {m.name}
                    <span style={{ cursor: "pointer", marginLeft: 4 }} onClick={() => setMedia(media.filter((_, x) => x !== i))}>✕</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {selected.length > 0 && mode === "customized" && (
        <div style={{ marginBottom: 18 }}>
          {selected.map((pl) => (
            <CustomVariant
              key={pl}
              platformId={pl}
              variant={variants[pl] || { caption: "", media: [] }}
              onCaption={(val) => setVariants((v) => ({ ...v, [pl]: { ...(v[pl] || { media: [] }), caption: val } }))}
              onFiles={(e) => onFiles(e, pl)}
              onRemoveMedia={(i) =>
                setVariants((v) => ({ ...v, [pl]: { ...v[pl], media: v[pl].media.filter((_, x) => x !== i) } }))
              }
            />
          ))}
        </div>
      )}

      <div className="row gap-12">
        <button className="btn btn-primary" disabled={!valid || done} onClick={submit}>
          Submit for approval
        </button>
        <span className="muted" style={{ fontSize: 13 }}>
          {selected.length} platform{selected.length === 1 ? "" : "s"} selected
        </span>
      </div>
    </div>
  );
}

function CustomVariant({ platformId, variant, onCaption, onFiles, onRemoveMedia }) {
  const ref = useRef(null);
  return (
    <div className="card card-pad" style={{ marginBottom: 14 }}>
      <div className="row gap-8" style={{ marginBottom: 12 }}>
        <PlatformIcon id={platformId} size={28} />
        <strong>{platformId[0].toUpperCase() + platformId.slice(1)}</strong>
      </div>
      <div className="field">
        <label>Caption</label>
        <textarea className="textarea" value={variant.caption} onChange={(e) => onCaption(e.target.value)} placeholder={`Caption for ${platformId}…`} />
      </div>
      <div className="field" style={{ marginBottom: 0 }}>
        <label>Media</label>
        <div className="dropzone" onClick={() => ref.current?.click()}>⬆ Upload for {platformId}</div>
        <input ref={ref} type="file" multiple accept="image/*,video/*" hidden onChange={onFiles} />
        {(variant.media || []).length > 0 && (
          <div style={{ marginTop: 8 }}>
            {variant.media.map((m, i) => (
              <span key={i} className="media-thumb">
                {m.type === "video" ? "🎬" : "🖼"} {m.name}
                <span style={{ cursor: "pointer", marginLeft: 4 }} onClick={() => onRemoveMedia(i)}>✕</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
