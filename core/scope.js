import { ctx } from "./st.js";
export class Scope {
  #undo = [];
  closed = false;
  add(fn) {
    this.#undo.push(fn);
    return fn;
  }
  #safe(fn) {
    return (...a) => {
      if (this.closed) return;
      try {
        const r = fn(...a);
        if (r?.catch) r.catch((e) => console.error("[McLiko]", e));
        return r;
      } catch (e) {
        console.error("[McLiko]", e);
      }
    };
  }
  on(target, type, fn, opt) {
    if (!target) return;
    const f = this.#safe(fn);
    target.addEventListener(type, f, opt);
    this.add(() => target.removeEventListener(type, f, opt));
  }
  event(name, fn) {
    const c = ctx(), type = c.eventTypes[name];
    if (!type) return;
    const f = this.#safe(fn);
    c.eventSource.on(type, f);
    this.add(() => c.eventSource.removeListener(type, f));
  }
  observe(target, options, fn) {
    if (!target) return;
    const o = new MutationObserver(this.#safe(fn));
    o.observe(target, options);
    this.add(() => o.disconnect());
    return o;
  }
  el(node) {
    this.add(() => node.remove());
    return node;
  }
  bodyClass(...names) {
    document.body.classList.add(...names);
    this.add(() => document.body.classList.remove(...names));
  }
  stop() {
    this.closed = true;
    for (const f of this.#undo.reverse()) {
      try {
        f();
      } catch (e) {
        console.error("[McLiko] 清理时出错", e);
      }
    }
    this.#undo = [];
  }
}
