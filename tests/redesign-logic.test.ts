import { describe, expect, it } from "vitest";
import {
  initialEffectsOn,
  kneePoint,
  splitWords,
  tabFromSection,
} from "../src/lib/redesignLogic";

describe("kneePoint inverse kinematics dua tulang", () => {
  it("lutut berjarak tepat l1 dari pinggul dan l2 dari kaki", () => {
    const hip = { x: 0, y: 0 };
    const foot = { x: 80, y: 40 };
    const knee = kneePoint(hip, foot, 58, 74, 1);
    expect(Math.hypot(knee.x - hip.x, knee.y - hip.y)).toBeCloseTo(58, 5);
    expect(Math.hypot(knee.x - foot.x, knee.y - foot.y)).toBeCloseTo(74, 5);
  });

  it("arah tekuk berlawanan menghasilkan lutut di sisi berlawanan", () => {
    const hip = { x: 0, y: 0 };
    const foot = { x: 90, y: 0 };
    expect(kneePoint(hip, foot, 58, 74, 1).y).toBeGreaterThan(0);
    expect(kneePoint(hip, foot, 58, 74, -1).y).toBeLessThan(0);
  });

  it("kaki sangat dekat tetap menghasilkan lutut berjarak l1", () => {
    const knee = kneePoint({ x: 0, y: 0 }, { x: 5, y: 0 }, 58, 74, 1);
    expect(Math.hypot(knee.x, knee.y)).toBeCloseTo(58, 3);
  });

  it("kaki di luar jangkauan tidak menghasilkan NaN", () => {
    const knee = kneePoint({ x: 0, y: 0 }, { x: 500, y: 0 }, 58, 74, 1);
    expect(Number.isFinite(knee.x)).toBe(true);
    expect(Number.isFinite(knee.y)).toBe(true);
  });
});

describe("splitWords", () => {
  it("memecah teks jadi kata tanpa spasi kosong", () => {
    expect(splitWords("bukti  bukan   klaim")).toEqual(["bukti", "bukan", "klaim"]);
  });

  it("teks kosong menghasilkan array kosong", () => {
    expect(splitWords("   ")).toEqual([]);
  });
});

describe("initialEffectsOn", () => {
  it("menghormati prefers-reduced-motion saat belum ada pilihan tersimpan", () => {
    expect(initialEffectsOn(null, true)).toBe(false);
    expect(initialEffectsOn(null, false)).toBe(true);
  });

  it("prefers-reduced-motion mematikan efek walau pilihan tersimpan nyala", () => {
    expect(initialEffectsOn("on", true)).toBe(false);
    expect(initialEffectsOn("off", false)).toBe(false);
    expect(initialEffectsOn("on", false)).toBe(true);
  });
});

describe("tabFromSection", () => {
  it("memetakan bagian asisten ke tab artikel", () => {
    expect(tabFromSection("experience")).toBe("pengalaman");
    expect(tabFromSection("education")).toBe("pendidikan");
    expect(tabFromSection("about")).toBe("artikel");
  });

  it("bagian lain tidak membuka tab", () => {
    expect(tabFromSection("projects")).toBeNull();
    expect(tabFromSection("contact")).toBeNull();
  });
});
