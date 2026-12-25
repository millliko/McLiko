import { settings, save } from "./st.js";
import { theme } from "./themes.js";
import * as bg from "./backgrounds.js";
let last = theme();
export async function follow() {
  const now = theme();
  if (now === last) return;
  if (!settings().enabled) {
    last = now;
    return;
  }
  await bg.ready();
  const s = settings().bgOf, was = last;
  last = now;
  s[was] = bg.base();
  const to = s[now];
  if (to && to !== s[was] && (await bg.list()).includes(to)) bg.setBase(to);
  save();
}
