import { describe, expect, it } from "vitest";
import {
  initialEffectsOn,
  isWeakDevice,
  kneePoint,
  splitWords,
  tabFromSection,
  constrainChainAngles,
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

  it("perangkat lemah default mati, pilihan tersimpan menang", () => {
    expect(initialEffectsOn(null, false, true)).toBe(false);
    expect(initialEffectsOn("on", false, true)).toBe(true);
    expect(isWeakDevice({ hardwareConcurrency: 4, deviceMemory: 2 })).toBe(true);
    expect(isWeakDevice({ hardwareConcurrency: 8, deviceMemory: 8 })).toBe(false);
    expect(isWeakDevice({ connection: { saveData: true } })).toBe(true);
    expect(isWeakDevice({})).toBe(false);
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

import { asciiGlitchChar, followChain, steerAngle } from "../src/lib/redesignLogic";

describe("kelabang follow-the-leader", () => {
  it("tiap segmen berjarak tepat spacing dari segmen di depannya", () => {
    const pts = Array.from({ length: 12 }, (_, i) => ({ x: 100 - i * 4, y: 100 }));
    const out = followChain(pts, { x: 160, y: 60 }, 14);
    expect(out[0]).toEqual({ x: 160, y: 60 });
    for (let i = 1; i < out.length; i++) {
      expect(Math.hypot(out[i].x - out[i-1].x, out[i].y - out[i-1].y)).toBeCloseTo(14, 5);
    }
  });
  it("belok dibatasi maxTurn per langkah, arah terpendek", () => {
    expect(steerAngle(0, Math.PI, 0.1)).toBeCloseTo(0.1, 5);
    expect(steerAngle(3.0, -3.0, 0.1)).toBeGreaterThan(3.0);
    expect(steerAngle(0, 0.05, 0.1)).toBeCloseTo(0.05, 5);
  });
  it("karakter glitch selalu dari set ASCII", () => {
    for (let s = 0; s < 200; s++) expect("#@%&/\\|<>*+=:;01".includes(asciiGlitchChar(s))).toBe(true);
  });
});

import { centipedeSpeed, footLeadOffset, solveLegChain, LEG_JOINT_MAX_BEND } from "../src/lib/redesignLogic";
describe("rantai tulang kaki", () => {
  const lengths = [5.2, 4.2, 7.3, 12.5, 10.4, 7.3, 5.2];
  it("panjang tiap ruas tetap dan ujung nyampe pijakan", () => {
    const hip = { x: 0, y: 0 };
    const foot = { x: 24, y: 24 };
    const pts = solveLegChain(hip, foot, lengths, Math.PI / 2);
    expect(pts).toHaveLength(8);
    expect(pts[0]).toEqual(hip);
    expect(pts[7].x).toBeCloseTo(foot.x, 3);
    expect(pts[7].y).toBeCloseTo(foot.y, 3);
    for (let i = 0; i < lengths.length; i++) {
      const d = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      expect(d).toBeCloseTo(lengths[i], 2);
    }
  });
  it("kaki dekat badan menekuk lebih dalam daripada kaki jauh", () => {
    const bend = (pts: { x: number; y: number }[]) => {
      let total = 0;
      for (let i = 1; i < pts.length - 1; i++) {
        const a1 = Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x);
        const a2 = Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x);
        let d = a2 - a1;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        total += Math.abs(d);
      }
      return total;
    };
    const near = solveLegChain({ x: 0, y: 0 }, { x: 14, y: 14 }, lengths, Math.PI / 2);
    const far = solveLegChain({ x: 0, y: 0 }, { x: 34, y: 20 }, lengths, Math.PI / 2);
    expect(bend(near)).toBeGreaterThan(bend(far));
    // Tekukan menyebar ke 6 sendi, per sendi di bawah 0,6 radian.
    expect(bend(far) / 6).toBeLessThan(0.6);
  });
  it("tiap sendi menghormati batas tekuknya, lutut menekuk paling besar", () => {
    for (const foot of [{ x: 24, y: 24 }, { x: 14, y: 14 }, { x: 34, y: 20 }]) {
      const pts = solveLegChain({ x: 0, y: 0 }, foot, lengths, Math.PI / 2);
      const bends: number[] = [];
      for (let i = 1; i < pts.length - 1; i++) {
        const a1 = Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x);
        const a2 = Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x);
        let d = Math.abs(a2 - a1);
        if (d > Math.PI) d = Math.PI * 2 - d;
        bends.push(d);
        expect(d).toBeLessThanOrEqual(LEG_JOINT_MAX_BEND[i - 1] + 0.01);
      }
      // Sendi ke-4 (femur-tibia, lutut) menekuk paling besar.
      expect(bends[3]).toBe(Math.max(...bends));
    }
  });
});
describe("offset pijakan kaki", () => {
  it("kecepatan tinggi tidak melempar pijakan melewati batas", () => {
    const fast = footLeadOffset({ x: 576, y: 0 }, 30);
    expect(Math.hypot(fast.x, fast.y)).toBeLessThanOrEqual(30);
    const slow = footLeadOffset({ x: 100, y: 0 }, 30);
    expect(slow.x).toBeCloseTo(13, 5);
  });
});
describe("kecepatan kelabang jarak", () => {
  it("jauh lari cepat, dekat pelan, berhenti di target", () => {
    expect(centipedeSpeed(900)).toBeGreaterThan(250);
    expect(centipedeSpeed(120)).toBeLessThan(160);
    expect(centipedeSpeed(0)).toBe(0);
    expect(centipedeSpeed(400)).toBeGreaterThan(centipedeSpeed(120));
  });
});

describe("constrainChainAngles tekukan badan", () => {
  it("badan melipat balik dibatasi, tidak putar 360 di satu ruas", () => {
    const folded = [
      { x: 0, y: 0 }, { x: 13, y: 0 }, { x: 0, y: 0 }, { x: 13, y: 0 },
    ];
    const out = constrainChainAngles(folded, 13, 0.55);
    const a1 = Math.atan2(out[1].y - out[0].y, out[1].x - out[0].x);
    const a2 = Math.atan2(out[2].y - out[1].y, out[2].x - out[1].x);
    expect(Math.abs(a2 - a1)).toBeLessThanOrEqual(0.56);
  });
});
