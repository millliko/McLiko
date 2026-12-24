import { ctx, settings, save, stModule, toast } from "./st.js";
import { esc } from "./ui.js";
const SKY = {
  home: "radial-gradient(120% 60% at 20% 62%,#c9c9c9,transparent 70%),radial-gradient(110% 46% at 82% 74%,#b9b9b9,transparent 72%),linear-gradient(#f3f3f3,#d9d9d9 58%,#ededed)",
  world: "radial-gradient(70% 90% at 78% 58%,#c4c4c4,transparent 70%),radial-gradient(60% 60% at 24% 70%,#d2d2d2,transparent 72%),linear-gradient(#efefef,#dedede)",
  api: "radial-gradient(130% 50% at 70% 66%,#bfbfbf,transparent 70%),linear-gradient(#f1f1f1,#d8d8d8 60%,#efefef)",
  preset: "radial-gradient(60% 80% at 16% 84%,#bdbdbd,transparent 70%),radial-gradient(60% 90% at 86% 78%,#c8c8c8,transparent 72%),linear-gradient(#f2f2f2,#e0e0e0)"
};
const url = (u) => `url("${String(u).replace(/["\\\n]/g, encodeURIComponent)}")`;
export const picCss = (key) => {
  const u = settings().images[key];
  return u ? url(u) : SKY[key.split(":")[0]] || SKY.world;
};
export const cssUrl = url;
export async function shrink(file, max = 1400) {
  const src = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.86).split(",")[1];
  } finally {
    URL.revokeObjectURL(src);
  }
}
export async function keep(data) {
  const { saveBase64AsFile } = await stModule("/scripts/utils.js");
  if (!saveBase64AsFile) throw new Error("没有保存图片的功能");
  return saveBase64AsFile(data, "McLiko", "mcliko_" + Date.now(), "jpg");
}
export function choosePic(page, key, title, done) {
  const cur = settings().images[key] || "";
  const set = (v) => {
    const i = settings().images;
    if (v) i[key] = v;
    else delete i[key];
    save();
    page.hideSheet();
    done?.();
  };
  const el = page.sheet(title, `<button class="ln" data-a="file">从手机选一张</button><label class="ln">图片网址<input id="iu" inputmode="url" placeholder="https://" value="${esc(/^https?:/.test(cur) ? cur : "")}"></label><button class="ln" data-a="url">使用这个网址</button>${cur ? '<button class="ln dim" data-a="reset">恢复默认</button>' : ""}<input type="file" accept="image/*" hidden>`, {
    file: () => el.querySelector("input[type=file]").click(),
    url: () => {
      const v = el.querySelector("#iu").value.trim();
      if (/^https?:\/\//.test(v)) set(v);
      else el.querySelector("#iu").focus();
    },
    reset: () => set("")
  });
  el.querySelector("input[type=file]").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      set(await keep(await shrink(f)));
    } catch (err) {
      console.error("[McLiko]", err);
      toast("这张图没有存成功，换一张试试。", "error");
    }
  });
}
export function avatarFull(message, isUser) {
  const c = ctx();
  if (message?.force_avatar) {
    const u = message.force_avatar;
    const m = /[?&]type=(avatar|persona)&file=([^&]+)/.exec(u);
    return m ? (m[1] === "persona" ? "User Avatars/" : "characters/") + m[2] : u;
  }
  if (isUser) return null;
  const ch = c.groupId && message?.original_avatar ? c.characters.find((x) => x.avatar === message.original_avatar) : c.characters[c.characterId];
  return ch?.avatar && ch.avatar !== "none" ? "characters/" + encodeURIComponent(ch.avatar) : null;
}
