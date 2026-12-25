const skip = new Set(["name", "zoomed_avatar_magnification", "show_swipe_num_all_messages", "click_to_edit", "media_display"]);
export function hash(s) {
  let a = 3735928559, b = 1103547991;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
  b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
export const sum = (t) => hash(Object.keys(t).filter((k) => !skip.has(k)).sort().map((k) => k + "=" + String(t[k] ?? "").trim()).join("\n").replace(/\r/g, ""));
