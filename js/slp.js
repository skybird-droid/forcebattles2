// Reads the sprite format used by Star Wars Galactic Battlegrounds (SLP 2.0N).
// slpDecode(bytes) -> {frames:[{w, h, cx, cy, px}]}: px holds one palette index per pixel.
//   0xFFFF = empty, 0x100 + n = shadow, 0x200 + n = team colour shade n (0-15), anything else = palette index
const SLP_NONE = 0xFFFF, SLP_SHADOW = 0x100, SLP_TEAM = 0x200;
function slpFrames(b){ return new DataView(b.buffer, b.byteOffset, b.byteLength).getInt32(4, true) }
function slpDecode(b, only){
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), n = v.getInt32(4, true), frames = [];
  for (let f = 0; f < n; f++) {
    if (only && !only(f)) { frames.push(null); continue }
    const o = 32 + f * 32, cmds = v.getUint32(o, true), edges = v.getUint32(o + 4, true);
    const w = v.getInt32(o + 16, true), h = v.getInt32(o + 20, true), cx = v.getInt32(o + 24, true), cy = v.getInt32(o + 28, true);
    const px = new Uint16Array(w * h).fill(SLP_NONE);
    for (let y = 0; y < h; y++) {
      const left = v.getUint16(edges + y * 4, true); if (left == 0x8000 || left >= w) continue;
      let p = v.getUint32(cmds + y * 4, true), x = y * w + left; const end = (y + 1) * w;
      const put = c => { if (x < end) px[x] = c; x++ };
      for (let guard = 0; guard < 5000; guard++) {
        const c = b[p++], lo = c & 15, two = c & 3;
        if (c === undefined || lo == 0x0F) break;
        const count = () => (c >> 4) || b[p++];
        if (lo == 0x02) { let k = ((c & 0xF0) << 4) + b[p++]; while (k--) put(b[p++]) }
        else if (lo == 0x03) x += ((c & 0xF0) << 4) + b[p++];
        else if (lo == 0x06) { let k = count(); while (k--) put(SLP_TEAM + (b[p++] & 15)) }
        else if (lo == 0x07) { let k = count(); const q = b[p++]; while (k--) put(q) }
        else if (lo == 0x0A) { let k = count(); const q = b[p++] & 15; while (k--) put(SLP_TEAM + q) }
        else if (lo == 0x0B) { let k = count(); while (k--) put(SLP_SHADOW) }
        else if (lo == 0x0E) { if (c == 0x4E || c == 0x6E) x++; else if (c == 0x5E || c == 0x7E) x += b[p++] }
        else if (two == 0) { let k = c >> 2; while (k--) put(b[p++]) }
        else if (two == 1) x += (c >> 2) || b[p++];
      }
    }
    frames.push({w, h, cx, cy, px});
  }
  return {frames};
}
