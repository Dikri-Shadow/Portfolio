import { useEffect, useRef } from "react";
import {
  asciiGlitchChar,
  centipedeSpeed,
  followChain,
  steerAngle,
  constrainChainAngles,
  footLeadOffset,
  solveLegChain,
  type Vec,
} from "../lib/redesignLogic";

/**
 * Kelabang prosedural di canvas 2D.
 * Badan rantai follow-the-leader: tiap segmen ditarik ke jarak tetap
 * dari segmen di depannya, kepala belok dengan kecepatan sudut terbatas,
 * jadi belokan melengkung smooth seperti kelabang asli.
 * Kaki tiap segmen bergelombang metachronal (fase bergeser per segmen).
 * Jejak yang dilewati pecah jadi glitch ASCII yang memudar, dan kata
 * di dekat badan ikut bergetar jadi karakter ASCII, tanpa kotak penutup.
 */

type WordRect = { x: number; y: number; w: number; h: number; bg: string };

const SEGMENTS = 22;

export function CrawlerCanvas({ still = false }: { still?: boolean }) {
  // still: efek mati / reduced-motion. Kelabang tetap terlihat diam,
  // tidak mengejar, tidak ada loop animasi.
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let words: WordRect[] = [];
    let raf = 0;
    let last = performance.now();
    const pointer: { pos: Vec | null; until: number } = { pos: null, until: 0 };
    const scale = () =>
      Math.min(1.2, Math.max(0.85, width / 620)) * (still ? 0.52 : 1);
    const spacing = () => 13 * scale();

    let angle = Math.PI / 2;
    let turnSide = 0;
    let restTarget: Vec | null = null;
    let restUntil = 0;
    let speed = 0;
    let coil = 0; // 0 lurus, 1 menggulung spiral penuh
    let idleSince = 0;
    let lastCoilAt = -60000;
    // Mulai di luar layar kiri bawah, lalu lari masuk mendekat.
    let chain: Vec[] = Array.from({ length: SEGMENTS }, (_, i) => ({
      x: -80 - i * spacing(),
      y: window.scrollY + height * 0.78,
    }));
    angle = -0.35;
    type Foot = {
      pos: Vec; from: Vec; to: Vec; stepStart: number; stepping: boolean; landedAt: number;
    };
    const feet: Foot[][] = Array.from({ length: SEGMENTS }, () =>
      [-1, 1].map(() => ({
        pos: { x: -200, y: -200 }, from: { x: -200, y: -200 },
        to: { x: -200, y: -200 }, stepStart: 0, stepping: false, landedAt: 0,
      })),
    );
    let feetInit = false;

    let lastCacheY = -100000;
    let lastCacheAt = 0;
    const cacheWords = (force = false) => {
      // Diam: tanpa glitch ASCII, huruf jangan tertutup permanen.
      if (still) { words = []; return; }
      // Pindai huruf itu mahal (range per karakter). Ulangi hanya
      // kalau sudah gulir cukup jauh atau jeda lama, bukan tiap 600ms
      // walau halaman diam. Itu sumber patah-patahnya.
      const nowMs = performance.now();
      if (!force && Math.abs(window.scrollY - lastCacheY) < 160 && nowMs - lastCacheAt < 4000) return;
      lastCacheY = window.scrollY;
      lastCacheAt = nowMs;
      // Kotak tiap huruf: huruf yang diinjak kelabang berubah jadi
      // ASCII di kotak huruf itu sendiri, bukan di badan/kaki.
      const rects: WordRect[] = [];
      const els = document.querySelectorAll<HTMLElement>(
        "h1,h2,h3,h4,p,a,button,li,dt,dd,span,figcaption,div,footer,header,label,strong,em,small",
      );
      els.forEach((el) => {
        let bg = "rgba(0, 0, 0, 0)";
        let node: HTMLElement | null = el;
        while (node && (bg === "rgba(0, 0, 0, 0)" || bg === "transparent")) {
          bg = getComputedStyle(node).backgroundColor;
          node = node.parentElement;
        }
        const bgFinal = bg === "rgba(0, 0, 0, 0)" || bg === "transparent" ? "#0a0a0a" : bg;
        el.childNodes.forEach((child) => {
          if (child.nodeType !== 3) return;
          const text = child.textContent ?? "";
          for (let ci = 0; ci < text.length && rects.length < 2500; ci++) {
            if (!text[ci].trim()) continue;
            const range = document.createRange();
            range.setStart(child, ci);
            range.setEnd(child, ci + 1);
            const r = range.getBoundingClientRect();
            if (r.width < 3 || r.height < 6) continue;
            const y = r.top + window.scrollY;
            if (y < window.scrollY - 200 || y > window.scrollY + height + 200) continue;
            rects.push({ x: r.left, y, w: r.width, h: r.height, bg: bgFinal });
          }
        });
      });
      document.querySelectorAll<HTMLElement>("img").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 40 || r.height < 40) return;
        const y = r.top + window.scrollY;
        if (y < window.scrollY - 200 || y > window.scrollY + height + 200) return;
        // Gambar dipecah ubin 26px, teks di dalamnya ikut kena
        // glitch pas dilewati badan/kaki.
        for (let ty = 0; ty < r.height; ty += 26) {
          for (let tx = 0; tx < r.width; tx += 26) {
            rects.push({ x: r.left + tx, y: y + ty, w: 26, h: 26, bg: "rgba(10,10,10,0.55)" });
          }
        }
      });
      words = rects;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(
        width < 720 ? 1.25 : 2,
        window.devicePixelRatio || 1,
        Math.sqrt(5_000_000 / Math.max(width * height, 1)),
      );
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cacheWords(true);
    };

    const onPointer = (e: PointerEvent) => {
      pointer.pos = { x: e.clientX, y: e.clientY + window.scrollY };
      pointer.until = performance.now() + 6000;
    };
    let scrollDir = 1;
    let lastScrollY = window.scrollY;
    let scrollUntil = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastScrollY) > 4) scrollDir = y > lastScrollY ? 1 : -1;
      if (pointer.pos) pointer.pos.y += y - lastScrollY;
      lastScrollY = y;
      scrollUntil = performance.now() + 1400;
    };

    const poseStill = () => {
      angle = -0.18;
      speed = 0;
      // Pojok bawah kiri, kecil: terlihat, tidak menutupi isi.
      chain = Array.from({ length: SEGMENTS }, (_, i) => ({
        x: width * 0.46 - i * spacing() * 0.92,
        y: window.scrollY + height * 0.93 + Math.sin(i * 0.35) * 6 * scale() + i * 0.8,
      }));
      feetInit = false;
    };

    const draw = (now: number) => {
      if (document.hidden) return;
      if (!still) raf = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = scale();
      const head = chain[0];

      let target: Vec;
      if (pointer.pos && now < pointer.until) {
        const dPointer = Math.hypot(pointer.pos.x - head.x, pointer.pos.y - head.y);
        if (dPointer < 180) {
          const orbitA = now / 600;
          target = { x: pointer.pos.x + Math.cos(orbitA) * 90, y: pointer.pos.y + Math.sin(orbitA) * 90 };
        } else {
          target = pointer.pos;
        }
      } else if (now < scrollUntil) {
        // Lagi scroll: lari ke arah scroll, muncul mendekati garis baca.
        target = {
          x: width / 2 + Math.sin(now / 900) * width * 0.18,
          y: window.scrollY + height * (scrollDir > 0 ? 0.62 : 0.3),
        };
      } else {
        // Idle: jalan ke satu titik lalu diam istirahat, tidak
        // terus-terusan gerak. Titik baru tiap beberapa detik.
        if (!restTarget || now > restUntil) {
          restTarget = {
            x: width * (0.25 + Math.random() * 0.5),
            y: window.scrollY + height * (0.32 + Math.random() * 0.3),
          };
          restUntil = now + 3000;
        }
        target = { x: restTarget.x, y: window.scrollY + (restTarget.y % Math.max(1, height)) };
      }
      const dx = target.x - head.x;
      const dy = target.y - head.y;
      const dist = Math.hypot(dx, dy);
      // Kepala membelok terbatas 2.4 rad/detik: belokan lebar dan smooth,
      // badan mengikuti lewat rantai, bukan ikut berputar kaku.
      if (dist > 6) {
        // Leher ada batasnya: kepala tidak bisa menoleh lebih dari
        // sekitar 55 derajat dari arah badan, jadi putar balik selalu
        // berupa lengkung lebar, bukan kepala berputar 360 derajat.
        const bodyAngle = Math.atan2(
          chain[0].y - chain[2].y,
          chain[0].x - chain[2].x,
        );
        let desired = Math.atan2(dy, dx);
        let neckDiff = desired - bodyAngle;
        while (neckDiff > Math.PI) neckDiff -= Math.PI * 2;
        while (neckDiff < -Math.PI) neckDiff += Math.PI * 2;
        neckDiff = Math.max(-0.96, Math.min(0.96, neckDiff));
        desired = bodyAngle + neckDiff;
        const prevAngle = angle;
        angle = steerAngle(angle, desired, (speed > 320 ? 1.9 : 2.8) * dt);
        let turnDiff = angle - prevAngle;
        while (turnDiff > Math.PI) turnDiff -= Math.PI * 2;
        while (turnDiff < -Math.PI) turnDiff += Math.PI * 2;
        turnSide = Math.abs(turnDiff) > 0.004 ? -Math.sign(turnDiff) : 0;
        // Target di belakang: melambat sambil melengkung lebar.
        if (Math.abs(neckDiff) > 0.8) speed = Math.min(speed, 200);
        else if (Math.abs(neckDiff) > 0.4) speed = Math.min(speed, 320);
      }
      const idle = !(pointer.pos && now < pointer.until) && now >= scrollUntil;
      // Menggulung defensif: pas istirahat badan melingkar spiral
      // ketat, kepala ke dalam, kaki ekor menghadap keluar.
      if (!idle) idleSince = now;
      // Menggulung jarang saja: diam lama dulu, jeda antar
      // gulungan minimal 45 detik.
      const coilTarget =
        idle && dist < 130 && now - idleSince > 14000 && now - lastCoilAt > 45000 ? 1 : 0;
      if (coilTarget === 1 && coil < 0.05) lastCoilAt = now;
      coil += (coilTarget - coil) * Math.min(1, dt * (coilTarget > coil ? 0.35 : 2.2));
      if (coil > 0.02) {
        angle += dt * 1.15 * coil;
        speed = Math.max(speed, 62 * s * coil);
      }
      // Batas kecepatan puncak, dan boost cuma selama jauh: begitu
      // dekat, kecepatan balik normal walau belum muncul di layar.
      const desiredSpeed = idle && dist < 110 ? 0 : Math.min(
        760 * s,
        centipedeSpeed(dist) * s * (dist > 800 ? 2 : dist > 450 ? 1.2 : 1),
      );
      speed += (desiredSpeed - speed) * Math.min(1, dt * 3.4);
      // Tanpa batasan kotak: boleh keluar masuk tepi layar.
      // Gerak dipecah langkah kecil: satu frame drop di kecepatan
      // tinggi tidak boleh melompat lebih dari setengah spacing,
      // lompatan besar bikin rantai badan melipat dan arah ruas kacau.
      const travel = still ? 0 : speed * dt;
      const subSteps = Math.max(1, Math.ceil(travel / (spacing() * 0.5)));
      for (let step = 0; step < subSteps; step++) {
        const cur = chain[0];
        const nextHead = {
          x: cur.x + (Math.cos(angle) * travel) / subSteps,
          y: cur.y + (Math.sin(angle) * travel) / subSteps,
        };
        chain = constrainChainAngles(followChain(chain, nextHead, spacing()), spacing(), 0.5);
      }

      if (Math.floor(now / 600) !== Math.floor((now - dt * 1000) / 600)) cacheWords();
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      ctx.clearRect(0, 0, width, height);
      // Koordinat dokumen: scroll cepat ninggalin kelabang di halaman
      // yang dia tinggali, lalu dia lari ngejar ke bawah.
      ctx.translate(0, -window.scrollY);

      // Mekanisme jalan: kaki menapak diam di halaman, badan bergerak
      // melewatinya, kaki terangkat melangkah maju saat terlalu jauh
      // tertinggal. Tetangga sesisi tidak melangkah bersamaan, jadi
      // gelombangnya beriringan dari kepala ke ekor.
      // Anatomi asli: kaki makin ke belakang makin panjang, pasangan
      // terakhir jauh lebih panjang dari yang pertama supaya tidak
      // saling bertabrakan saat melangkah.
      const legScale = (k: number) => 0.85 + ((k - 2) / (SEGMENTS - 3)) * 0.35;
      const legIdeal = (k: number, side: number): Vec => {
        const seg = chain[k];
        const ahead = chain[Math.max(0, k - 1)];
        const segAngle = Math.atan2(seg.y - ahead.y, seg.x - ahead.x);
        const legLen = 38 * s * legScale(k);
        // Arah kaki bergradien: depan mengarah ke kepala, belakang
        // menyapu ke ekor, tengah tegak lurus badan.
        const dirBias = 0.35 - ((k - 2) / (SEGMENTS - 3)) * 0.55;
        const a = segAngle + side * (Math.PI / 2.15 + dirBias);
        const reachF = 0.9;
        return {
          x: seg.x + Math.cos(a) * legLen * reachF,
          y: seg.y + Math.sin(a) * legLen * reachF,
        };
      };
      if (!feetInit) {
        for (let k = 2; k < SEGMENTS; k++) {
          [-1, 1].forEach((side, si) => {
            feet[k][si].pos = legIdeal(k, side);
          });
        }
        feetInit = true;
      }
      const headVel = {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      };
      for (let k = 2; k < SEGMENTS; k++) {
        [-1, 1].forEach((side, si) => {
          const foot = feet[k][si];
          const ideal = legIdeal(k, side);
          if (foot.stepping) {
            const t = Math.min(1, (now - foot.stepStart) / (speed > 280 ? 30 : 50));
            const ease = t * t * (3 - 2 * t);
            foot.pos = {
              x: foot.from.x + (foot.to.x - foot.from.x) * ease,
              y: foot.from.y + (foot.to.y - foot.from.y) * ease -
                Math.sin(t * Math.PI) * 14 * s,
            };
            if (t >= 1) {
              foot.stepping = false;
              foot.landedAt = now;
              foot.pos = { ...foot.to };
            }
            return;
          }
          const dx = ideal.x - foot.pos.x;
          const dy = ideal.y - foot.pos.y;
          const dist = Math.hypot(dx, dy);
          const neighborStepping =
            (k > 2 && feet[k - 1][si].stepping) ||
            (k < SEGMENTS - 1 && feet[k + 1][si].stepping);
          // Kaki tidak boleh tertinggal sampai memanjang: jarak pinggul
          // ke telapak dibatasi jangkauan dua tulang, lewat itu langsung
          // melangkah walau tetangga lagi melangkah.
          const reach = 38 * s * 1.15 * legScale(k);
          const hipDist = Math.hypot(
            chain[k].x - foot.pos.x,
            chain[k].y - foot.pos.y,
          );
          // Kaki tidak boleh menginjak badan sendiri: kalau telapak
          // sudah menyeberang garis badan ke sisi sebaliknya, atau
          // terlalu dekat ke ruas lain, langsung pindah pijakan.
          const aheadSeg = chain[Math.max(0, k - 1)];
          const bodyDx = chain[k].x - aheadSeg.x;
          const bodyDy = chain[k].y - aheadSeg.y;
          const cross =
            bodyDx * (foot.pos.y - chain[k].y) -
            bodyDy * (foot.pos.x - chain[k].x);
          const wrongSide = side > 0 ? cross < 0 : cross > 0;
          let onBody = false;
          for (let j = 0; j < SEGMENTS; j++) {
            if (Math.abs(j - k) <= 1) continue;
            if (
              Math.hypot(chain[j].x - foot.pos.x, chain[j].y - foot.pos.y) <
              17 * s
            ) { onBody = true; break; }
          }
          const footAngle = Math.atan2(
            foot.pos.y - chain[k].y,
            foot.pos.x - chain[k].x,
          );
          const idealAngle = Math.atan2(
            ideal.y - chain[k].y,
            ideal.x - chain[k].x,
          );
          let angleDev = footAngle - idealAngle;
          while (angleDev > Math.PI) angleDev -= Math.PI * 2;
          while (angleDev < -Math.PI) angleDev += Math.PI * 2;
          if (
            (speed > 25 || dist > 42 * s) && (
            // Kaki depan bebas antrean kalo sudah salah sisi atau
            // ketindih badan, biar ga stuck di dekat kepala pas belok.
            (k <= 3 && (wrongSide || onBody)) ||
            (!neighborStepping && !feet[k][1 - si].stepping && (
            hipDist > reach ||
            wrongSide ||
            onBody ||
            Math.abs(angleDev) > (k < 6 || (turnSide !== 0 && side === turnSide) ? 0.45 : 0.8) ||
            (dist > (turnSide !== 0 && side !== turnSide ? 1 : k < 6 ? 6 : k > 14 ? 14 : speed > 500 ? 7 : 10) * s && now - foot.landedAt > (speed > 500 ? 20 + k * 2 : 35 + k * 4))
            ))
            )
          ) {
            foot.stepping = true;
            foot.stepStart = now;
            foot.from = { ...foot.pos };
            // Pijakan baru: geser kecil searah badan kalau titik ideal
            // ketabrak badan/kaki lain, tetap di sisi yang benar dan
            // dalam jangkauan tulang.
            const lead = footLeadOffset(headVel, 52 * s);
            const base = {
              x: ideal.x + lead.x,
              y: ideal.y + lead.y,
            };
            const blocked = (pt: Vec) => {
              for (let j = 0; j < SEGMENTS; j++) {
                if (Math.hypot(chain[j].x - pt.x, chain[j].y - pt.y) < 22 * s)
                  return true;
              }
              for (let j = 2; j < SEGMENTS; j++) {
                for (let sj = 0; sj < 2; sj++) {
                  if (j === k && sj === si) continue;
                  const other = feet[j][sj];
                  const otherPos = other.stepping ? other.to : other.pos;
                  if (Math.hypot(otherPos.x - pt.x, otherPos.y - pt.y) < 16 * s)
                    return true;
                }
              }
              return false;
            };
            // Cari pijakan terus sampai ketemu yang bebas: geser
            // searah badan, lalu menyapu sudut dan radius makin
            // lebar, sampai kaki bisa diam di pijakan bersih.
            let chosen = base;
            if (blocked(chosen)) {
              const dirA = Math.atan2(bodyDy, bodyDx);
              outer: for (const radius of [10, 18, 26]) {
                for (const angOff of [0, 0.4, -0.4, 0.8, -0.8]) {
                  const cand = {
                    x: base.x + Math.cos(dirA + angOff) * radius * s,
                    y: base.y + Math.sin(dirA + angOff) * radius * s,
                  };
                  if (
                    !blocked(cand) &&
                    Math.hypot(chain[k].x - cand.x, chain[k].y - cand.y) < reach
                  ) { chosen = cand; break outer; }
                }
              }
            }
            // Pijakan akhir tidak pernah di luar jangkauan tulang,
            // apa pun hasil pencarian titik bebasnya.
            const cdx = chosen.x - chain[k].x;
            const cdy = chosen.y - chain[k].y;
            const cDist = Math.hypot(cdx, cdy);
            const maxStep = reach * 0.92;
            foot.to = cDist > maxStep
              ? { x: chain[k].x + (cdx / cDist) * maxStep, y: chain[k].y + (cdy / cDist) * maxStep }
              : chosen;
          }
        });
      }

      const glitchPoints: { x: number; y: number; seed: number; rect: (typeof words)[number] }[] = [];
      // Teks yang diinjak segmen mana pun pecah jadi ASCII merah saja.
      ctx.font = `700 ${Math.round(14 * s)}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "middle";
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        let stepped = false;
        for (let k = 0; k < SEGMENTS; k += 2) {
          const seg = chain[k];
          if (
            seg.x > w.x - 56 && seg.x < w.x + w.w + 56 &&
            seg.y > w.y - 56 && seg.y < w.y + w.h + 56
          ) { stepped = true; break; }
        }
        if (!stepped) continue;
        // Pemicu dari kaki dan ruas badan yang melewati huruf.
        for (let k = 0; k < SEGMENTS; k++) {
          const seg = chain[k];
          if (
            seg.x > w.x - 16 && seg.x < w.x + w.w + 16 &&
            seg.y > w.y - 14 && seg.y < w.y + w.h + 14
          ) {
            glitchPoints.push({ x: seg.x, y: seg.y, seed: i * 131 + k * 17, rect: w });
          }
          if (k < 2) continue;
          [-1, 1].forEach((side, si) => {
            const foot = feet[k][si].pos;
            if (
              foot.x > w.x - 24 && foot.x < w.x + w.w + 24 &&
              foot.y > w.y - 18 && foot.y < w.y + w.h + 18
            ) {
              glitchPoints.push({ x: foot.x, y: foot.y, seed: i * 131 + k * 17 + (side > 0 ? 500 : 0), rect: w });
            }
          });
        }
      }
      ctx.globalAlpha = 1;

      // Huruf yang diinjak beneran berubah: area injakan ditutup warna
      // latar teksnya, lalu diisi ASCII merah. Lewat, balik normal.
      ctx.font = `800 ${Math.round(15 * s)}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "middle";
      const tick2 = Math.floor(now / 70);
      const seen = new Set<string>();
      for (const gp of glitchPoints) {
        const key = `${Math.round(gp.rect.x)}:${Math.round(gp.rect.y)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        ctx.fillStyle = gp.rect.bg;
        ctx.fillRect(gp.rect.x, gp.rect.y, gp.rect.w, gp.rect.h);
        ctx.fillStyle = "#ff1e26";
        ctx.font = `800 ${Math.round(gp.rect.h * 0.85)}px ui-monospace, Menlo, Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.fillText(
          asciiGlitchChar(gp.seed + tick2),
          gp.rect.x + gp.rect.w / 2,
          gp.rect.y + gp.rect.h / 2,
        );
        ctx.textAlign = "left";
      }
      ctx.globalAlpha = 1;

      // Undulasi membesar ikut kecepatan, kayak aslinya.
      const undAmp = (speed < 60 ? 0.6 : Math.min(4.2, 0.8 + speed / 130)) * s;
      const undFreq = now / Math.max(120, 340 - speed * 0.28);
      const drawChain = chain.map((pt, i) => {
        if (i === 0) return pt;
        const ahead = chain[i - 1];
        const a = Math.atan2(pt.y - ahead.y, pt.x - ahead.x);
        const off = Math.sin(undFreq - i * 0.46 + 2.5) * undAmp * (i / SEGMENTS);
        // Blok teks kayak tangga: badan naik pas melewati teks.
        let lift = 0;
        for (const w of words) {
          if (pt.x > w.x && pt.x < w.x + w.w && pt.y > w.y && pt.y < w.y + w.h) {
            lift = 0;
            break;
          }
        }
        return {
          x: pt.x + Math.cos(a + Math.PI / 2) * off,
          y: pt.y + Math.sin(a + Math.PI / 2) * off - lift,
        };
      });

      // Bayangan lembut di bawah badan, geser berlawanan arah gerak.
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = "#000000";
      for (let i = SEGMENTS - 1; i >= 1; i -= 2) {
        const pt = drawChain[i];
        ctx.beginPath();
        ctx.ellipse(pt.x + 14 * s, pt.y + 22 * s, 30 * s, 15 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Badan: ruas vertebra memanjang putih tulang, lubang oval hitam
      // besar di tengah, arsiran, duri samping runcing.
      const drawPlate = (i: number) => {
        const seg = drawChain[i];
        const ahead = drawChain[i - 1];
        const segAngle = Math.atan2(ahead.y - seg.y, ahead.x - seg.x);
        const taper = 1 - (i / SEGMENTS) * 0.58;
        const r = 14 * s * taper;
        // Heterotergy asli: tergite panjang di ruas tertentu,
        // anomali ruas 7 dan 8 sama-sama panjang.
        const longTergite = [1, 3, 5, 7, 8, 10, 12, 14, 16, 18, 20].includes(i);
        const plateLen = longTergite ? 1.02 : 0.72;
        ctx.save();
        ctx.translate(seg.x, seg.y);
        ctx.rotate(segAngle);
        // Lempeng ruas.
        // Lempeng tergit persegi membulat, krem outline hitam.
        ctx.beginPath();
        ctx.roundRect(-r * plateLen, -r * 0.97, r * plateLen * 2, r * 1.94, r * 0.45);
        const armorGrad = ctx.createLinearGradient(0, -r, 0, r);
        armorGrad.addColorStop(0, "#8f8468");
        armorGrad.addColorStop(0.22, "#ffffff");
        armorGrad.addColorStop(0.5, i % 2 === 0 ? "#f7f1de" : "#ece1c8");
        armorGrad.addColorStop(0.82, "#c9bb9c");
        armorGrad.addColorStop(1, "#6f6450");
        ctx.fillStyle = armorGrad;
        ctx.fill();
        ctx.strokeStyle = "#0a0a0a";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Kilau specular di punggung lempeng.
        ctx.beginPath();
        ctx.ellipse(-r * 0.15, -r * 0.48, r * 0.72, r * 0.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.fill();
        // Garis tengah lempeng.
        ctx.beginPath();
        ctx.moveTo(-r * 0.95, 0);
        ctx.lineTo(r * 0.95, 0);
        ctx.strokeStyle = "rgba(10,10,10,0.35)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.strokeStyle = "#f2ead8";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        // Spirakel: hanya 9 pasang, di ruas tertentu saja.
        if (![3, 5, 8, 10, 12, 14, 16, 18, 20].includes(i)) { ctx.restore(); return; }
        for (const side of [-1, 1] as const) {
          ctx.beginPath();
          ctx.ellipse(-r * 0.35, side * r * 0.78, r * 0.22, r * 0.13, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#241d12";
          ctx.fill();
        }
        ctx.restore();
      };
      // Kaki tujuh podomere (coxa, femur, tibia, tarsus) diselesaikan
      // FABRIK: tiap sendi menekuk menyesuaikan pijakan, lebih menekuk
      // saat kaki terangkat melangkah, lurus mendorong saat menapak.
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Gambar dari ekor ke kepala, lempeng lalu kaki tiap ruas,
      // jadi bagian depan selalu menutup bagian belakang yang dilewati.
      const drawOrder = Array.from({ length: SEGMENTS - 2 }, (_, n) => n + 2)
        .sort((a, b) => Math.max(feet[a][0].pos.y, feet[a][1].pos.y) - Math.max(feet[b][0].pos.y, feet[b][1].pos.y));
      const drawLegs = (nearPass: boolean, onlySeg = -1) => {
      const legOrder = [...drawOrder].sort((a,b)=>Math.min(feet[a][0].pos.y,feet[a][1].pos.y)-Math.min(feet[b][0].pos.y,feet[b][1].pos.y));
      for (const i of legOrder) {
        if (onlySeg >= 0 && i !== onlySeg) continue;
        const seg = drawChain[i];
        const ahead = drawChain[i - 1];
        const segAngle = Math.atan2(seg.y - ahead.y, seg.x - ahead.x);
        [-1, 1].forEach((side, si) => {
          // Sisi dekat penonton: normal kaki menghadap bawah layar.
          const near = Math.sin(segAngle + side * (Math.PI / 2)) > 0;
          if (near !== nearPass) return;
          const footState = feet[i][si];
          // Pijakan tidak pernah digambar lebih jauh dari 80% panjang
          // kaki, jadi pas menukik kaki tidak lurus memanjang.
          const rawFoot = footState.pos;
          const fdx = rawFoot.x - seg.x;
          const fdy = rawFoot.y - seg.y;
          const fDist = Math.hypot(fdx, fdy) || 1;
          const maxReach = 38 * s * 0.9 * legScale(i);
          const foot = fDist > maxReach
            ? { x: seg.x + (fdx / fDist) * maxReach, y: seg.y + (fdy / fDist) * maxReach }
            : rawFoot;
          // Kaki tujuh podomere: coxa, trochanter, prefemur, femur,
          // tibia, tarsus 1, tarsus 2, ditambah cakar di ujung.
          // Sendi tersebar sepanjang lengkung kaki, tekukan dibagi
          // rata tiap sendi.
          const poleA = segAngle + side * (Math.PI / 2);
          const hip = { x: seg.x + Math.cos(poleA) * 8 * s, y: seg.y + Math.sin(poleA) * 8 * s };
          // Tujuh podomere beneran bekerja: panjang tiap ruas tetap
          // (coxa, trochanter, prefemur, femur, tibia, tarsus 1,
          // tarsus 2), sendi menekuk menyesuaikan jarak pijakan,
          // ujung kaki selalu nyampe titik tapaknya. Pas melangkah
          // arah tekuk berayun kecil mengikuti fase langkah.
          const sway = footState.stepping && speed >= 12
            ? Math.sin(now / 85 - i * 1.05 + (side > 0 ? Math.PI : 0)) * 0.1
            : 0;
          const boneLengths = [2.6, 1.3, 7.7, 7.1, 6.5, 3.9, 2.3].map((v) => v * s * legScale(i));
          const joints = solveLegChain(hip, foot, boneLengths, poleA + sway);
          // Tabung beruas outline hitam isi krem.
          const legGrad = ctx.createLinearGradient(
            joints[0].x, joints[0].y - 8 * s,
            joints[0].x, joints[0].y + 8 * s,
          );
          const farSide = Math.sin(poleA) < 0;
          legGrad.addColorStop(0, farSide ? "#d8cbb0" : "#ffffff");
          legGrad.addColorStop(0.5, farSide ? "#c4b494" : "#f4efe2");
          legGrad.addColorStop(1, farSide ? "#8f8062" : "#b8ab8c");
          for (const [wdt, col] of [
            [9 * s, "#0a0a0a"],
            [6 * s, legGrad],
          ] as const) {
            ctx.strokeStyle = col;
            ctx.lineWidth = wdt;
            ctx.beginPath();
            ctx.moveTo(joints[0].x, joints[0].y);
            for (let j = 1; j < joints.length; j++) {
              ctx.lineTo(joints[j].x, joints[j].y);
            }
            ctx.stroke();
          }
          // Engsel tiap sendi.
          for (let j = 1; j < joints.length - 1; j++) {
            ctx.beginPath();
            ctx.arc(joints[j].x, joints[j].y, 1.15 * s, 0, Math.PI * 2);
            const ball = ctx.createRadialGradient(
              joints[j].x - 1.2 * s, joints[j].y - 1.2 * s, 0.5,
              joints[j].x, joints[j].y, 3.4 * s,
            );
            ball.addColorStop(0, "#ffffff");
            ball.addColorStop(0.6, "#f4efe2");
            ball.addColorStop(1, "#a99a7c");
            ctx.fillStyle = ball;
            ctx.fill();
            ctx.strokeStyle = "#0a0a0a";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          // Cakar melengkung runcing, bukan segitiga: dua sisi
          // melengkung bertemu di ujung tajam, menekuk ke bawah.
          const lastJoint = joints[joints.length - 2];
          const clawA = Math.atan2(foot.y - lastJoint.y, foot.x - lastJoint.x);
          const clawLen = 7 * s;
          const clawW = 2.2 * s;
          const tip = {
            x: foot.x + Math.cos(clawA + 0.35) * clawLen,
            y: foot.y + Math.sin(clawA + 0.35) * clawLen,
          };
          ctx.beginPath();
          ctx.moveTo(
            foot.x + Math.cos(clawA + Math.PI / 2) * clawW,
            foot.y + Math.sin(clawA + Math.PI / 2) * clawW,
          );
          ctx.quadraticCurveTo(
            foot.x + Math.cos(clawA + 0.15) * clawLen * 0.65,
            foot.y + Math.sin(clawA + 0.15) * clawLen * 0.65,
            tip.x, tip.y,
          );
          ctx.quadraticCurveTo(
            foot.x + Math.cos(clawA + 0.55) * clawLen * 0.5,
            foot.y + Math.sin(clawA + 0.55) * clawLen * 0.5,
            foot.x + Math.cos(clawA - Math.PI / 2) * clawW,
            foot.y + Math.sin(clawA - Math.PI / 2) * clawW,
          );
          ctx.closePath();
          ctx.fillStyle = "#f4efe2";
          ctx.fill();
          ctx.strokeStyle = "#0a0a0a";
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }

      };
      // Kaki sisi jauh dulu, badan, lalu kaki sisi dekat: yang jauh
      // setengah tertutup badan, yang dekat terlihat semua.
      // Bayangan murah: elips offset, tanpa shadowBlur (fps).
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      for (let i = 0; i < SEGMENTS; i += 2) {
        ctx.beginPath();
        ctx.ellipse(drawChain[i].x + 8 * s, drawChain[i].y + 12 * s, 16 * s, 10 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const drawUltimate = () => {
      // Ultimate legs: tebal beruas berduri, terarah ke belakang
      // terangkat, tidak ikut melangkah. Panjang sekitar seperlima
      // badan, ruas prefemur paling panjang.
      {
        const tailSeg = drawChain[SEGMENTS - 1];
        const tailAhead = drawChain[SEGMENTS - 3];
        const tailA = Math.atan2(tailSeg.y - tailAhead.y, tailSeg.x - tailAhead.x);
        for (const side of [-1, 1] as const) {
          const sway = Math.sin(now / 420 + side) * 0.12;
          const segLens = [18, 15, 11, 9, 5].map((v) => v * s);
          const pts: Vec[] = [{ ...tailSeg }];
          let a = tailA + side * (0.27 + sway);
          for (let j = 0; j < segLens.length; j++) {
            const prev = pts[j];
            pts.push({ x: prev.x + Math.cos(a) * segLens[j], y: prev.y + Math.sin(a) * segLens[j] });
            a += side * 0.1;
          }
          for (let j = 0; j < segLens.length; j++) {
            const wdt = (7 - j * 1.1) * s;
            ctx.strokeStyle = "#0a0a0a"; ctx.lineWidth = wdt + 2.4 * s;
            ctx.beginPath(); ctx.moveTo(pts[j].x, pts[j].y); ctx.lineTo(pts[j + 1].x, pts[j + 1].y); ctx.stroke();
            ctx.strokeStyle = j % 2 === 0 ? "#e8dcc0" : "#d8c8a4"; ctx.lineWidth = wdt;
            ctx.beginPath(); ctx.moveTo(pts[j].x, pts[j].y); ctx.lineTo(pts[j + 1].x, pts[j + 1].y); ctx.stroke();
            // Duri hitam di ruas pangkal.
            if (j < 2) {
              const mx = (pts[j].x + pts[j + 1].x) / 2, my = (pts[j].y + pts[j + 1].y) / 2;
              const sa = Math.atan2(pts[j + 1].y - pts[j].y, pts[j + 1].x - pts[j].x) + side * 1.9;
              ctx.strokeStyle = "#0a0a0a"; ctx.lineWidth = 2 * s;
              ctx.beginPath(); ctx.moveTo(mx, my);
              ctx.lineTo(mx + Math.cos(sa) * 9 * s, my + Math.sin(sa) * 9 * s); ctx.stroke();
            }
          }
        }
      }
      };
      // Urutan layer selalu ekor ke kepala: ekor dan kaki belakang
      // paling bawah, tidak pernah menginjak badan yang lebih dulu,
      // badan depan dan kaki depan paling atas.
      drawUltimate();
      for (let i = SEGMENTS - 1; i >= 2; i--) {
        drawLegs(false, i);
        drawPlate(i);
        drawLegs(true, i);
      }
      drawPlate(1);
      // Forcipules: cakar bisa di bawah kepala, pangkal gemuk lalu
      // tarsungulum sabit meruncing, membuka menyamping dan menutup
      // menyilang. Warna amber kontras, ujung gelap.
      {
        const base = drawChain[1];
        const open = 0.55 + Math.sin(now / 650) * 0.16 + (speed > 320 ? 0.25 : 0);
        for (const side of [-1, 1] as const) {
          const hipF = { x: base.x + Math.cos(angle + side * 1.15) * 12 * s, y: base.y + Math.sin(angle + side * 1.15) * 12 * s };
          const elbow = { x: hipF.x + Math.cos(angle + side * open) * 26 * s, y: hipF.y + Math.sin(angle + side * open) * 26 * s };
          const tipF = { x: elbow.x + Math.cos(angle - side * 0.35) * 34 * s, y: elbow.y + Math.sin(angle - side * 0.35) * 34 * s };
          ctx.lineCap = "round";
          ctx.strokeStyle = "#160b06"; ctx.lineWidth = 11 * s;
          ctx.beginPath(); ctx.moveTo(hipF.x, hipF.y); ctx.lineTo(elbow.x, elbow.y); ctx.stroke();
          ctx.strokeStyle = "#b85c1e"; ctx.lineWidth = 8 * s;
          ctx.beginPath(); ctx.moveTo(hipF.x, hipF.y); ctx.lineTo(elbow.x, elbow.y); ctx.stroke();
          ctx.strokeStyle = "#160b06"; ctx.lineWidth = 6.5 * s;
          ctx.beginPath(); ctx.moveTo(elbow.x, elbow.y);
          ctx.quadraticCurveTo(elbow.x + Math.cos(angle + side * 0.15) * 14 * s, elbow.y + Math.sin(angle + side * 0.15) * 14 * s, tipF.x, tipF.y); ctx.stroke();
          ctx.strokeStyle = "#e08a3c"; ctx.lineWidth = 4 * s;
          ctx.beginPath(); ctx.moveTo(elbow.x, elbow.y);
          ctx.quadraticCurveTo(elbow.x + Math.cos(angle + side * 0.15) * 14 * s, elbow.y + Math.sin(angle + side * 0.15) * 14 * s, tipF.x, tipF.y); ctx.stroke();
        }
      }
      // Cephalic plate pipih, tanpa tanduk dan gigi karangan.
      {
        const seg = drawChain[0];
        const r = 15 * s;
        ctx.save();
        ctx.translate(seg.x, seg.y);
        ctx.rotate(angle);
        // Lapisan bawah kepala, offset ke bawah: ketebalan 3D.
        ctx.beginPath();
        ctx.ellipse(r * 0.12, r * 0.34, r * 1.45, r * 0.95, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#6f6450";
        ctx.fill();
        ctx.strokeStyle = "#0a0a0a";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.45, r * 0.95, 0, 0, Math.PI * 2);
        const dome = ctx.createRadialGradient(-r * 0.5, -r * 0.45, r * 0.2, 0, 0, r * 1.7);
        dome.addColorStop(0, "#ffffff");
        dome.addColorStop(0.55, "#f4efe2");
        dome.addColorStop(1, "#9a8c6e");
        ctx.fillStyle = dome;
        ctx.fill();
        ctx.strokeStyle = "#0a0a0a";
        ctx.lineWidth = 2.2;
        ctx.stroke();
        // Kilau kubah kepala.
        ctx.beginPath();
        ctx.ellipse(-r * 0.45, -r * 0.42, r * 0.62, r * 0.3, -0.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(r * 0.25, r * 0.62, r * 0.95, r * 0.3, 0.25, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(90,78,55,0.35)";
        ctx.fill();
        ctx.restore();
      }

      // Kepala: antena beruas meruncing, gugus 4 ocelli tiap sisi.
      const hx = chain[0].x;
      const hy = chain[0].y;
      for (const side of [-1, 1] as const) {
        const sway = Math.sin(now / 240 + side) * 0.16;
        const a1 = angle + side * 0.5 + sway;
        const a2 = angle + side * 0.95 + sway * 1.6;
        const p0 = { x: hx + Math.cos(angle) * 10 * s, y: hy + Math.sin(angle) * 10 * s };
        const p1 = { x: hx + Math.cos(a1) * 34 * s, y: hy + Math.sin(a1) * 34 * s };
        const p2 = { x: hx + Math.cos(a2) * 62 * s, y: hy + Math.sin(a2) * 62 * s };
        // 14 artikel antena, pangkal gemuk ujung meruncing.
        let prev = p0;
        for (let j = 1; j <= 14; j++) {
          const tt = j / 14, mt = 1 - tt;
          const pt = { x: mt*mt*p0.x + 2*mt*tt*p1.x + tt*tt*p2.x, y: mt*mt*p0.y + 2*mt*tt*p1.y + tt*tt*p2.y };
          const wdt = (3.6 - tt * 2.2) * s;
          ctx.strokeStyle = "#111111"; ctx.lineWidth = wdt + 1.6 * s;
          ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(pt.x, pt.y); ctx.stroke();
          ctx.strokeStyle = j % 2 === 0 ? "#f4efe6" : "#d9cdb2"; ctx.lineWidth = wdt;
          ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(pt.x, pt.y); ctx.stroke();
          prev = pt;
        }
        // Gugus ocelli: 4 titik kecil di sisi kepala.
        for (let o = 0; o < 4; o++) {
          const oa = angle + side * (0.5 + (o % 2) * 0.28);
          const od = (7 + Math.floor(o / 2) * 4.5) * s;
          const eye = { x: hx + Math.cos(oa) * od, y: hy + Math.sin(oa) * od };
          ctx.beginPath();
          
          ctx.arc(eye.x, eye.y, 2.3 * s, 0, Math.PI * 2);
          ctx.fillStyle = "#e01e26"; ctx.fill();
          
        }
      }

    };

    resize();
    if (still) {
      poseStill();
      draw(performance.now());
    } else {
      raf = requestAnimationFrame(draw);
    }
    const onResize = () => {
      resize();
      if (still) {
        poseStill();
        draw(performance.now());
      }
    };
    const onScrollStill = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        poseStill();
        draw(performance.now());
      });
    };
    const onVisibility = () => {
      if (!document.hidden) {
        cancelAnimationFrame(raf);
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", still ? onScrollStill : onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScrollStill);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [still]);

  return <canvas ref={canvasRef} className="centipede-canvas" aria-hidden="true" />;
}
