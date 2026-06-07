import PlatformIcon from "./PlatformIcon";

function MediaList({ media }) {
  if (!media || media.length === 0) return <span className="muted" style={{ fontSize: 12 }}>No media</span>;
  return (
    <div>
      {media.map((m, i) => (
        <span key={i} className="media-thumb">
          {m.type === "video" ? "🎬" : "🖼"} {m.name}
        </span>
      ))}
    </div>
  );
}

export default function PostContent({ post }) {
  if (post.mode === "customized") {
    return (
      <div className="grid" style={{ gap: 12 }}>
        {post.platforms.map((pl) => {
          const v = post.variants?.[pl] || {};
          return (
            <div key={pl} className="variant-card" style={{ marginTop: 0 }}>
              <div className="row gap-8" style={{ marginBottom: 8 }}>
                <PlatformIcon id={pl} size={24} />
                <strong style={{ fontSize: 14 }}>{pl[0].toUpperCase() + pl.slice(1)}</strong>
              </div>
              <p style={{ margin: "0 0 8px", whiteSpace: "pre-wrap" }}>{v.caption || <span className="muted">No caption</span>}</p>
              <MediaList media={v.media} />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div>
      <div className="row gap-8 wrap" style={{ marginBottom: 10 }}>
        {post.platforms.map((pl) => (
          <PlatformIcon key={pl} id={pl} size={26} />
        ))}
      </div>
      <p style={{ margin: "0 0 10px", whiteSpace: "pre-wrap" }}>
        {post.caption || <span className="muted">No caption</span>}
      </p>
      <MediaList media={post.media} />
    </div>
  );
}
