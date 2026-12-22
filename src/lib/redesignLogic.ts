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

/** prefers-reduced-motion selalu mematikan efek, pilihan tersimpan
 *  berikutnya, perangkat lemah default mati (toggle tetap bisa nyalain). */
export function initialEffectsOn(
  stored: string | null,
  prefersReducedMotion: boolean,
  weakDevice = false,
): boolean {
  if (prefersReducedMotion) return false;
  if (stored === "off") return false;
  if (stored === "on") return true;
  if (weakDevice) return false;
  return true;
}

/** Perangkat lemah: hemat data, atau inti sedikit + memori kecil. */
export function isWeakDevice(nav: {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}): boolean {
  if (nav.connection?.saveData) return true;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  return cores <= 4 && memory <= 2;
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
  const lead = { x: vel.x * 0.13, y: vel.y * 0.13 };
  const d = Math.hypot(lead.x, lead.y);
  if (d <= maxLead || d === 0) return lead;
  return { x: (lead.x / d) * maxLead, y: (lead.y / d) * maxLead };
}

/** Batas tekuk tiap sendi kaki (radian), urut dari pangkal:
 *  coxa-trochanter, trochanter-prefemur, prefemur-femur,
 *  femur-tibia (lutut, paling bebas), tibia-tarsus1, tarsus1-tarsus2.
 *  Tiap sendi beneran bekerja: tekukan total kaki dibagi menurut
 *  kelenturan ini dan tidak ada sendi yang melewati batasnya. */
export const LEG_JOINT_MAX_BEND = [0.15, 0.25, 0.35, 1.15, 0.55, 0.4];

export function solveLegChain(
  hip: Vec,
  foot: Vec,
  lengths: number[],
  poleAngle: number,
): Vec[] {
  const total = lengths.reduce((a, b) => a + b, 0);
  const dx = foot.x - hip.x;
  const dy = foot.y - hip.y;
  const chord = Math.hypot(dx, dy);
  const chordAngle = Math.atan2(dy, dx);
  // Arah tekuk: lutut mengarah ke sisi pole.
  const dir = Math.sin(poleAngle - chordAngle) >= 0 ? 1 : -1;
  const maxBends = LEG_JOINT_MAX_BEND.slice(0, lengths.length - 1);
  const maxTotal = maxBends.reduce((a, b) => a + b, 0);
  // Fraksi tekukan kumulatif sebelum tiap ruas.
  const frac: number[] = [0];
  let acc = 0;
  for (const mb of maxBends) { acc += mb / maxTotal; frac.push(acc); }
  const resultant = (bendTotal: number) => {
    let x = 0, y = 0;
    for (let i = 0; i < lengths.length; i++) {
      const a = dir * bendTotal * frac[i];
      x += lengths[i] * Math.cos(a);
      y += lengths[i] * Math.sin(a);
    }
    return { mag: Math.hypot(x, y), delta: Math.atan2(y, x) };
  };
  let bendTotal = 0;
  if (chord < total) {
    // Cari tekukan total yang resultannya persis sejauh pijakan.
    let lo = 0, hi = maxTotal;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (resultant(mid).mag > chord) lo = mid; else hi = mid;
    }
    bendTotal = (lo + hi) / 2;
  }
  const { delta } = resultant(bendTotal);
  const phi0 = chordAngle - delta;
  const pts: Vec[] = [{ ...hip }];
  for (let i = 0; i < lengths.length; i++) {
    const a = phi0 + dir * bendTotal * frac[i];
    const prev = pts[i];
    pts.push({ x: prev.x + Math.cos(a) * lengths[i], y: prev.y + Math.sin(a) * lengths[i] });
  }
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
