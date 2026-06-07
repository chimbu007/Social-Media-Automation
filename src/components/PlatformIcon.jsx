import { platform } from "../utils/platforms";

export default function PlatformIcon({ id, size = 28, title }) {
  const p = platform(id);
  const fontSize = Math.round(size * 0.42);
  return (
    <span
      title={title || p.name}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        background: p.color,
        color: "#fff",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize,
        fontWeight: 700,
        lineHeight: 1,
        flexShrink: 0,
        textTransform: p.glyph.length > 1 ? "lowercase" : "none",
      }}
    >
      {p.glyph}
    </span>
  );
}
