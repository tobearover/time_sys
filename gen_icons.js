// 生成 TabBar 图标 (81x81 PNG)
const fs = require('fs');
const zl = require('zlib');

const W = 81, H = 81;

function crc32(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) {
    c ^= b[i];
    for (let j = 0; j < 8; j++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePNG(filepath, drawFn) {
  let raw = Buffer.alloc(W * H * 4 + H);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 4 + 1)] = 0;
    for (let x = 0; x < W; x++) {
      let o = y * (W * 4 + 1) + 1 + x * 4;
      let c = drawFn(x, y);
      if (!c) c = [0, 0, 0, 0];
      raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2]; raw[o + 3] = c[3];
    }
  }

  let z = zl.deflateSync(raw);

  function ch(type, data) {
    let l = Buffer.alloc(4);
    l.writeUInt32BE(data.length);
    let b = Buffer.concat([Buffer.from(type), data]);
    let c = Buffer.alloc(4);
    c.writeUInt32BE(crc32(b));
    return Buffer.concat([l, Buffer.from(type), data, c]);
  }

  let s = Buffer.from('89504e470d0a1a0a', 'hex');
  let ih = Buffer.alloc(13);
  ih.writeUInt32BE(W, 0);
  ih.writeUInt32BE(H, 4);
  ih[8] = 8; ih[9] = 6;
  let buf = Buffer.concat([s, ch('IHDR', ih), ch('IDAT', z), ch('IEND', Buffer.alloc(0))]);
  fs.writeFileSync(filepath, buf);
}

function dist(x1, y1, x2, y2) {
  return Math.sqrt((x1 - x2) * (x1 - x2) + (y1 - y2) * (y1 - y2));
}

const CX = 40, CY = 40;

// ===== 太阳 (normal) =====
function sun(x, y) {
  if (dist(x, y, CX, CY) < 14) return [230, 165, 55, 255];
  for (let a = 0; a < 8; a++) {
    let lx = CX + Math.cos(a * Math.PI / 4) * 18;
    let ly = CY + Math.sin(a * Math.PI / 4) * 18;
    if (dist(x, y, lx, ly) < 4) return [220, 145, 40, 255];
  }
  return [0, 0, 0, 0];
}

// 太阳 (active)
function sunA(x, y) {
  if (dist(x, y, CX, CY) < 14) return [190, 130, 35, 255];
  for (let a = 0; a < 8; a++) {
    let lx = CX + Math.cos(a * Math.PI / 4) * 18;
    let ly = CY + Math.sin(a * Math.PI / 4) * 18;
    if (dist(x, y, lx, ly) < 4) return [180, 110, 25, 255];
  }
  return [0, 0, 0, 0];
}

// ===== 日历 (normal) =====
function cal(x, y) {
  if (x < 15 || x > 65 || y < 12 || y > 70) return [0, 0, 0, 0];
  // 顶部红色条
  if (y < 22) return [210, 85, 75, 255];
  // 竖线
  if (y > 22 && (Math.abs(x - 23) < 1 || Math.abs(x - 31) < 1 || Math.abs(x - 39) < 1 || Math.abs(x - 47) < 1 || Math.abs(x - 55) < 1 || Math.abs(x - 63) < 1)) return [200, 190, 180, 100];
  // 横线
  if (Math.abs(y - 31) < 1 || Math.abs(y - 41) < 1 || Math.abs(y - 51) < 1 || Math.abs(y - 61) < 1) return [210, 200, 190, 100];
  // 数字点
  const xs = [20, 28, 36, 44, 52, 60], ys = [27, 37, 47, 57];
  for (let sx of xs) for (let sy of ys) if (dist(x, y, sx, sy) < 1.5) return [90, 80, 70, 200];
  return [245, 240, 235, 255];
}

// 日历 (active)
function calA(x, y) {
  if (x < 15 || x > 65 || y < 12 || y > 70) return [0, 0, 0, 0];
  if (y < 22) return [175, 65, 55, 255];
  if (y > 22 && (Math.abs(x - 23) < 1 || Math.abs(x - 31) < 1 || Math.abs(x - 39) < 1 || Math.abs(x - 47) < 1 || Math.abs(x - 55) < 1 || Math.abs(x - 63) < 1)) return [160, 150, 140, 100];
  if (Math.abs(y - 31) < 1 || Math.abs(y - 41) < 1 || Math.abs(y - 51) < 1 || Math.abs(y - 61) < 1) return [170, 160, 150, 100];
  const xs = [20, 28, 36, 44, 52, 60], ys = [27, 37, 47, 57];
  for (let sx of xs) for (let sy of ys) if (dist(x, y, sx, sy) < 1.5) return [60, 50, 40, 200];
  return [220, 215, 210, 255];
}

// ===== 代办 =====
function todoFn(x, y) {
  if (x < 18 || x > 62 || y < 18 || y > 62) return [0, 0, 0, 0];
  let d = dist(x, y, 40, 40);
  if (d > 28) return [0, 0, 0, 0];
  if (d < 25 && d > 18) return [180, 180, 180, 80];
  if (d < 18) {
    // 勾号
    if (x > 28 && x < 52 && y > 32 && y < 48) return [90, 170, 100, 255];
    return [160, 155, 150, 60];
  }
  return [0, 0, 0, 0];
}
function todoAFn(x, y) {
  if (x < 18 || x > 62 || y < 18 || y > 62) return [0, 0, 0, 0];
  let d = dist(x, y, 40, 40);
  if (d > 28) return [0, 0, 0, 0];
  if (d < 25 && d > 18) return [150, 150, 150, 80];
  if (d < 18) {
    if (x > 28 && x < 52 && y > 32 && y < 48) return [70, 140, 80, 255];
    return [130, 125, 120, 60];
  }
  return [0, 0, 0, 0];
}

// ===== 爱心 =====
function heart(x, y) {
  let ox = 40, oy = 34;
  let r = dist(x, y, ox - 14, oy + 12);
  let r2 = dist(x, y, ox + 14, oy + 12);
  // 左圆
  if (r < 16) {
    let lv = 255 - 80 * r / 16;
    return [220, parseInt(lv * 0.45), parseInt(lv * 0.35), 255];
  }
  // 右圆
  if (r2 < 16) {
    let lv = 255 - 80 * r2 / 16;
    return [235, parseInt(lv * 0.5), parseInt(lv * 0.4), 255];
  }
  // 底部三角
  let dx = x - ox, dy = y - oy;
  if (dx * dx + dy * dy < 200) {
    let lv = 255 - 80 * Math.sqrt(dx * dx + dy * dy) / 14;
    return [215, parseInt(lv * 0.4), parseInt(lv * 0.3), 255];
  }
  return [0, 0, 0, 0];
}
function heartA(x, y) {
  let ox = 40, oy = 34;
  let r = dist(x, y, ox - 14, oy + 12);
  let r2 = dist(x, y, ox + 14, oy + 12);
  if (r < 16) {
    let lv = 255 - 80 * r / 16;
    return [185, parseInt(lv * 0.35), parseInt(lv * 0.25), 255];
  }
  if (r2 < 16) {
    let lv = 255 - 80 * r2 / 16;
    return [200, parseInt(lv * 0.4), parseInt(lv * 0.3), 255];
  }
  let dx = x - ox, dy = y - oy;
  if (dx * dx + dy * dy < 200) {
    let lv = 255 - 80 * Math.sqrt(dx * dx + dy * dy) / 14;
    return [180, parseInt(lv * 0.3), parseInt(lv * 0.2), 255];
  }
  return [0, 0, 0, 0];
}

// ===== 生成 =====
if (!fs.existsSync('images')) fs.mkdirSync('images');

makePNG('images/tab-today.png', sun);
makePNG('images/tab-today-active.png', sunA);
makePNG('images/tab-calendar.png', cal);
makePNG('images/tab-calendar-active.png', calA);
makePNG('images/tab-tasks.png', todoFn);
makePNG('images/tab-tasks-active.png', todoAFn);
makePNG('images/tab-profile.png', heart);
makePNG('images/tab-profile-active.png', heartA);

console.log('✅ 8 个 TabBar 图标已生成');
