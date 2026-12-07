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
