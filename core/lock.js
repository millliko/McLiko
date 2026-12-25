const K = new Uint32Array(64), H0 = new Uint32Array(8);
for (let n = 2, i = 0; i < 64; n++) {
  let p = true;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) {
    p = false;
    break;
  }
  if (!p) continue;
  const f = (x) => (x - Math.floor(x)) * 4294967296;
  if (i < 8) H0[i] = f(Math.sqrt(n));
  K[i++] = f(Math.cbrt(n));
}
const W = new Uint32Array(64);
function block(h, d, o) {
  for (let i = 0; i < 16; i++) W[i] = d[o + i * 4] << 24 | d[o + i * 4 + 1] << 16 | d[o + i * 4 + 2] << 8 | d[o + i * 4 + 3];
  for (let i = 16; i < 64; i++) {
    const x = W[i - 15], y = W[i - 2];
    W[i] = W[i - 16] + W[i - 7] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10);
  }
  let [a, b, c, e4, e, f, g, k] = h;
  for (let i = 0; i < 64; i++) {
    const t = k + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[i] + W[i] | 0, u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0;
    k = g;
    g = f;
    f = e;
    e = e4 + t | 0;
    e4 = c;
    c = b;
    b = a;
    a = t + u | 0;
  }
  h[0] += a;
  h[1] += b;
  h[2] += c;
  h[3] += e4;
  h[4] += e;
  h[5] += f;
  h[6] += g;
  h[7] += k;
}
function digest(d, from = H0, before = 0) {
  const h = Uint32Array.from(from), n = d.length, full = n - n % 64;
  for (let o = 0; o < full; o += 64) block(h, d, o);
  const r = n - full, t = new Uint8Array(r > 55 ? 128 : 64), v = new DataView(t.buffer), bits = (n + before) * 8;
  t.set(d.subarray(full));
  t[r] = 128;
  v.setUint32(t.length - 8, bits / 4294967296);
  v.setUint32(t.length - 4, bits >>> 0);
  for (let o = 0; o < t.length; o += 64) block(h, t, o);
  const out = new Uint8Array(32), w = new DataView(out.buffer);
  h.forEach((x, i) => w.setUint32(i * 4, x));
  return out;
}
export const sha256 = (d) => digest(d);
export function mac(key) {
  if (key.length > 64) key = digest(key);
  const pad = (x) => {
    const b2 = new Uint8Array(64).fill(x);
    key.forEach((k, i) => {
      b2[i] ^= k;
    });
    const h = Uint32Array.from(H0);
    block(h, b2, 0);
    return h;
  }, a = pad(54), b = pad(92);
  return (d) => digest(digest(d, a, 64), b, 64);
}
export function pbkdf2(pass, salt, rounds, len) {
  const f = mac(pass), out = new Uint8Array(len);
  for (let n = 1, o = 0; o < len; n++, o += 32) {
    const s = new Uint8Array(salt.length + 4);
    s.set(salt);
    new DataView(s.buffer).setUint32(salt.length, n);
    let u = f(s);
    const t = Uint8Array.from(u);
    for (let i = 1; i < rounds; i++) {
      u = f(u);
      for (let j = 0; j < 32; j++) t[j] ^= u[j];
    }
    out.set(t.subarray(0, Math.min(32, len - o)), o);
  }
  return out;
}
export function chacha(key, nonce, data) {
  const s = new Uint32Array(16), k = new DataView(key.buffer, key.byteOffset), n = new DataView(nonce.buffer, nonce.byteOffset), out = new Uint8Array(data.length), x = new Uint32Array(16), b = new Uint8Array(x.buffer);
  s.set([1634760805, 857760878, 2036477234, 1797285236]);
  for (let i = 0; i < 8; i++) s[4 + i] = k.getUint32(i * 4, true);
  for (let i = 0; i < 3; i++) s[13 + i] = n.getUint32(i * 4, true);
  const q = (a, c, d, e) => {
    let t;
    x[a] += x[c];
    t = x[e] ^ x[a];
    x[e] = t << 16 | t >>> 16;
    x[d] += x[e];
    t = x[c] ^ x[d];
    x[c] = t << 12 | t >>> 20;
    x[a] += x[c];
    t = x[e] ^ x[a];
    x[e] = t << 8 | t >>> 24;
    x[d] += x[e];
    t = x[c] ^ x[d];
    x[c] = t << 7 | t >>> 25;
  };
  for (let o = 0; o < data.length; o += 64) {
    x.set(s);
    for (let i = 0; i < 10; i++) {
      q(0, 4, 8, 12);
      q(1, 5, 9, 13);
      q(2, 6, 10, 14);
      q(3, 7, 11, 15);
      q(0, 5, 10, 15);
      q(1, 6, 11, 12);
      q(2, 7, 8, 13);
      q(3, 4, 9, 14);
    }
    for (let i = 0; i < 16; i++) x[i] += s[i];
    s[12]++;
    for (let i = Math.min(64, data.length - o); i--; ) out[o + i] = data[o + i] ^ b[i];
  }
  return out;
}
const HEAD = [77, 67, 76, 49], ROUNDS = 2e4, utf = (s) => new TextEncoder().encode(s.normalize("NFKC").trim());
const keys = (pass, salt) => {
  const k = pbkdf2(utf(pass), salt, ROUNDS, 64);
  return [k.slice(0, 32), k.slice(32)];
};
export function seal(pass, data, random) {
  const salt = random.slice(0, 16), nonce = random.slice(16, 28), [k, m] = keys(pass, salt), body = chacha(k, nonce, data), out = new Uint8Array(64 + body.length);
  out.set(HEAD);
  out.set(salt, 4);
  out.set(nonce, 20);
  out.set(body, 32);
  out.set(mac(m)(out.subarray(0, 32 + body.length)), 32 + body.length);
  return out;
}
export function unseal(pass, box) {
  if (box.length < 64 || HEAD.some((x, i) => box[i] !== x)) throw new Error("包不完整");
  const end = box.length - 32, [k, m] = keys(pass, box.slice(4, 20)), t = mac(m)(box.subarray(0, end));
  let bad = 0;
  for (let i = 0; i < 32; i++) bad |= t[i] ^ box[end + i];
  return bad ? null : chacha(k, box.slice(20, 32), box.subarray(32, end));
}
