// Phase 1 supported platforms for Arunijone SMA
export const PLATFORMS = [
  { id: "facebook", name: "Facebook", color: "#1877f2", glyph: "f" },
  { id: "instagram", name: "Instagram", color: "#e1306c", glyph: "ig" },
  { id: "linkedin", name: "LinkedIn", color: "#0a66c2", glyph: "in" },
  { id: "youtube", name: "YouTube", color: "#ff0000", glyph: "yt" },
  { id: "whatsapp", name: "WhatsApp", color: "#25d366", glyph: "wa" },
  { id: "reddit", name: "Reddit", color: "#ff4500", glyph: "r" },
  { id: "pinterest", name: "Pinterest", color: "#e60023", glyph: "p" },
  { id: "threads", name: "Threads", color: "#000000", glyph: "@" },
  { id: "tumblr", name: "Tumblr", color: "#36465d", glyph: "t" },
];

export const PLATFORM_MAP = PLATFORMS.reduce((acc, p) => {
  acc[p.id] = p;
  return acc;
}, {});

export function platform(id) {
  return PLATFORM_MAP[id] || { id, name: id, color: "#8e8e93", glyph: "?" };
}
