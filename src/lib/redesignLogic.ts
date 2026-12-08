export type Vec = { x: number; y: number };
export type ArticleTab = "artikel" | "pengalaman" | "pendidikan";

/** Lutut kaki dua tulang lewat hukum kosinus, bend memilih sisi tekuk. */
export function kneePoint(
  hip: Vec,
  foot: Vec,
  l1: number,
  l2: number,
  bend: number,
): Vec {
  const dx = foot.x - hip.x;
  const dy = foot.y - hip.y;
  const rawDist = Math.hypot(dx, dy) || 1;
  const dist = Math.min(Math.max(rawDist, Math.abs(l1 - l2) + 0.001), l1 + l2 - 0.001);
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const ux = dx / rawDist;
  const uy = dy / rawDist;
  return {
    x: hip.x + ux * a + -uy * h * bend,
    y: hip.y + uy * a + ux * h * bend,
  };
}

export function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

/** prefers-reduced-motion selalu mematikan efek, pilihan tersimpan berikutnya. */
export function initialEffectsOn(
  stored: string | null,
  prefersReducedMotion: boolean,
): boolean {
  if (prefersReducedMotion) return false;
  if (stored === "off") return false;
  return true;
}

export function tabFromSection(section: string): ArticleTab | null {
  if (section === "experience") return "pengalaman";
  if (section === "education") return "pendidikan";
  if (section === "about") return "artikel";
  return null;
}

/** Rantai segmen kelabang: kepala di titik baru, tiap segmen ditarik
 *  ke jarak tepat `spacing` dari segmen di depannya. Badan melengkung
 *  mengikuti jalur kepala, jadi belokan terbaca smooth, bukan rotasi kaku. */
export function followChain(points: Vec[], head: Vec, spacing: number): Vec[] {
  const out: Vec[] = [{ ...head }];
  for (let i = 1; i < points.length; i++) {
    const prev = out[i - 1];
    const dx = points[i].x - prev.x;
    const dy = points[i].y - prev.y;
    const d = Math.hypot(dx, dy) || 1;
    out.push({ x: prev.x + (dx / d) * spacing, y: prev.y + (dy / d) * spacing });
  }
  return out;
}

/** Belok kepala dibatasi maxTurn radian per langkah, arah terpendek. */
export function steerAngle(current: number, target: number, maxTurn: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const step = Math.max(-maxTurn, Math.min(maxTurn, diff));
  return current + step;
}

const ASCII_GLITCH = "#@%&/\\|<>*+=:;01";
export function asciiGlitchChar(seed: number): string {
  const n = Math.abs(Math.floor(Math.sin(seed * 127.1) * 43758.5453)) % ASCII_GLITCH.length;
  return ASCII_GLITCH[n];
}

/** Kecepatan kelabang menurut jarak ke target: jauh lari (maks ~950
 *  px/detik), makin dekat makin pelan, nol tepat di target. */
export function centipedeSpeed(distance: number): number {
  if (distance <= 2) return 0;
  return distance < 160 ? distance * 0.9 : Math.min(300, 144 + (distance - 160) * 1.35);
}

/** Offset pijakan kaki ke depan searah gerak kepala. Dibatasi maxLead
 *  piksel: tanpa batas, kecepatan tinggi melempar pijakan ratusan
 *  piksel melewati jangkauan kaki dan kaki beterbangan. */
export function footLeadOffset(vel: Vec, maxLead: number): Vec {
  const lead = { x: vel.x * 0.07, y: vel.y * 0.07 };
  const d = Math.hypot(lead.x, lead.y);
  if (d <= maxLead || d === 0) return lead;
  return { x: (lead.x / d) * maxLead, y: (lead.y / d) * maxLead };
}

/** Busur sendi dari a ke b dengan panjang ruas tetap. */
function arcJoints(a: Vec, b: Vec, lengths: number[], poleAngle: number): Vec[] {
  return solveArc(a, b, lengths, poleAngle);
}

/** Rantai tulang kaki sungguhan dengan lutut: kelompok pangkal
 *  (coxa..femur) naik dari pinggul ke lutut, kelompok ujung
 *  (tibia..tarsus) turun dari lutut ke pijakan. Panjang tiap ruas
 *  tetap, tekukan utama terkumpul di lutut seperti kaki asli,
 *  bukan melengkung rata kayak mi. */
export function solveLegChain(
  hip: Vec,
  foot: Vec,
  lengths: number[],
  poleAngle: number,
): Vec[] {
  const split = 4;
  const prox = lengths.slice(0, split);
  const dist = lengths.slice(split);
  const proxTotal = prox.reduce((a, b) => a + b, 0);
  const distTotal = dist.reduce((a, b) => a + b, 0);
  const bend = Math.sin(poleAngle) * Math.cos(Math.atan2(foot.y - hip.y, foot.x - hip.x))
    - Math.cos(poleAngle) * Math.sin(Math.atan2(foot.y - hip.y, foot.x - hip.x)) >= 0 ? 1 : -1;
  const knee = kneePoint(hip, foot, proxTotal * 0.94, distTotal * 0.94, bend);
  const upper = arcJoints(hip, knee, prox, poleAngle);
  const lower = arcJoints(knee, foot, dist, poleAngle + Math.PI);
  return [...upper, ...lower.slice(1)];
}

function solveArc(
  hip: Vec,
  foot: Vec,
  lengths: number[],
  poleAngle: number,
): Vec[] {
  const total = lengths.reduce((a, b) => a + b, 0);
  const dx = foot.x - hip.x;
  const dy = foot.y - hip.y;
  const chord = Math.hypot(dx, dy);
  if (chord >= total || chord < 0.001) {
    // Terentang penuh: ruas segaris, panjang tetap terjaga.
    const ux = chord < 0.001 ? Math.cos(poleAngle) : dx / chord;
    const uy = chord < 0.001 ? Math.sin(poleAngle) : dy / chord;
    const pts: Vec[] = [{ ...hip }];
    let acc = 0;
    for (const len of lengths) {
      acc += len;
      pts.push({ x: hip.x + ux * acc, y: hip.y + uy * acc });
    }
    return pts;
  }
  // Cari R: chord(R) = 2R sin(Theta/2), Theta = jumlah sudut ruas.
  const chordAt = (r: number) => {
    let theta = 0;
    for (const len of lengths) theta += 2 * Math.asin(Math.min(1, len / (2 * r)));
    return { chord: 2 * r * Math.sin(theta / 2), theta };
  };
  let lo = Math.max(...lengths) / 2 + 0.001;
  let hi = total * 4;
  // chordAt naik monoton terhadap R menuju total.
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (chordAt(mid).chord < chord) lo = mid;
    else hi = mid;
  }
  const r = (lo + hi) / 2;
  const { theta } = chordAt(r);
  const ux = dx / chord;
  const uy = dy / chord;
  // Normal sisi lengkungan: pilih yang searah pole.
  let nx = -uy;
  let ny = ux;
  if (nx * Math.cos(poleAngle) + ny * Math.sin(poleAngle) < 0) {
    nx = -nx;
    ny = -ny;
  }
  const h = r * Math.cos(theta / 2);
  const midX = (hip.x + foot.x) / 2;
  const midY = (hip.y + foot.y) / 2;
  const cx = midX - nx * h;
  const cy = midY - ny * h;
  const startA = Math.atan2(hip.y - cy, hip.x - cx);
  // Arah putar dari pinggul ke pijakan melewati sisi lengkungan.
  const cross = (hip.x - cx) * (foot.y - cy) - (hip.y - cy) * (foot.x - cx);
  const dir = cross >= 0 ? 1 : -1;
  const pts: Vec[] = [{ ...hip }];
  let acc = 0;
  for (const len of lengths) {
    acc += 2 * Math.asin(Math.min(1, len / (2 * r)));
    const a = startA + dir * acc;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  pts[pts.length - 1] = { ...foot };
  return pts;
}

/** Batasi tekukan antar ruas: badan tidak bisa melipat atau berputar
 *  360 derajat di satu titik, tekukan menyebar sepanjang badan. */
export function constrainChainAngles(
  points: Vec[],
  spacing: number,
  maxBend: number,
): Vec[] {
  if (points.length < 3) return points.map((pt) => ({ ...pt }));
  const out: Vec[] = [{ ...points[0] }, { ...points[1] }];
  let prevAngle = Math.atan2(points[1].y - points[0].y, points[1].x - points[0].x);
  for (let i = 2; i < points.length; i++) {
    const prev = out[i - 1];
    let a = Math.atan2(points[i].y - prev.y, points[i].x - prev.x);
    let diff = a - prevAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    diff = Math.max(-maxBend, Math.min(maxBend, diff));
    a = prevAngle + diff;
    out.push({ x: prev.x + Math.cos(a) * spacing, y: prev.y + Math.sin(a) * spacing });
    prevAngle = a;
  }
  return out;
}
