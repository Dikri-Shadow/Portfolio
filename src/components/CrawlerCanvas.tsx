import { useEffect, useRef } from "react";
import {
  asciiGlitchChar,
  centipedeSpeed,
  followChain,
  steerAngle,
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

type WordRect = { x: number; y: number; w: number; h: number };

const SEGMENTS = 22;

export function CrawlerCanvas() {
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
    const scale = () => Math.min(1.2, Math.max(0.85, width / 620));
    const spacing = () => 13 * scale();

    let angle = Math.PI / 2;
    let speed = 0;
    // Mulai di luar layar kiri bawah, lalu lari masuk mendekat.
    let chain: Vec[] = Array.from({ length: SEGMENTS }, (_, i) => ({
      x: -80 - i * spacing(),
      y: height * 0.78,
    }));
    angle = -0.35;

    const cacheWords = () => {
      // Semua teks yang terlihat, bukan cuma artikel: judul, paragraf,
      // tombol, tautan, daftar. Yang diinjak kelabang ikut glitch.
      words = Array.from(
        document.querySelectorAll<HTMLElement>(
          "h1,h2,h3,h4,p,a,button,li,dt,dd,span,figcaption",
        ),
      )
        .filter((el) =>
          Array.from(el.childNodes).some(
            (n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 1,
          ),
        )
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left, y: r.top, w: r.width, h: r.height };
        })
        .filter(
          (w) =>
            w.w > 8 && w.h > 8 && w.h < 220 &&
            w.y > -80 && w.y < height + 80 && w.x > -80 && w.x < width + 80,
        );
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(
        2,
        window.devicePixelRatio || 1,
        Math.sqrt(5_000_000 / Math.max(width * height, 1)),
      );
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cacheWords();
    };

    const onPointer = (e: PointerEvent) => {
      pointer.pos = { x: e.clientX, y: e.clientY };
      pointer.until = performance.now() + 2600;
    };
    let scrollDir = 1;
    let lastScrollY = window.scrollY;
    let scrollUntil = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastScrollY) > 4) scrollDir = y > lastScrollY ? 1 : -1;
      lastScrollY = y;
      scrollUntil = performance.now() + 1400;
    };

    const draw = (now: number) => {
      if (document.hidden) return;
      raf = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = scale();
      const head = chain[0];

      let target: Vec;
      if (pointer.pos && now < pointer.until) {
        target = pointer.pos;
      } else if (now < scrollUntil) {
        // Lagi scroll: lari ke arah scroll, muncul mendekati garis baca.
        target = {
          x: width / 2 + Math.sin(now / 900) * width * 0.18,
          y: height * (scrollDir > 0 ? 0.62 : 0.3),
        };
      } else {
        target = {
          x: width / 2 + Math.sin(now / 3200) * width * 0.24,
          y: height * 0.46 + Math.sin(now / 2100) * 56,
        };
      }
      const dx = target.x - head.x;
      const dy = target.y - head.y;
      const dist = Math.hypot(dx, dy);
      // Kepala membelok terbatas 2.4 rad/detik: belokan lebar dan smooth,
      // badan mengikuti lewat rantai, bukan ikut berputar kaku.
      if (dist > 6) {
        angle = steerAngle(angle, Math.atan2(dy, dx), (speed > 320 ? 3.4 : 2.2) * dt);
      }
      const desiredSpeed = centipedeSpeed(dist) * s;
      speed += (desiredSpeed - speed) * Math.min(1, dt * 3.4);
      // Tanpa batasan kotak: boleh keluar masuk tepi layar.
      const nextHead = {
        x: head.x + Math.cos(angle) * speed * dt,
        y: head.y + Math.sin(angle) * speed * dt,
      };
      chain = followChain(chain, nextHead, spacing());

      ctx.clearRect(0, 0, width, height);

      // Teks yang diinjak segmen mana pun pecah jadi ASCII merah saja.
      ctx.font = `700 ${Math.round(14 * s)}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "middle";
      const tick = Math.floor(now / 80);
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
        // ASCII hanya di titik kaki yang lagi menginjak teks ini.
        // Begitu kaki lewat, canvas digambar ulang dan teks balik normal.
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = "#e01e26";
        const gaitNow = Math.min(1, speed / 90);
        for (let k = 2; k < SEGMENTS; k++) {
          const seg = chain[k];
          const ahead = chain[k - 1];
          const segAngle = Math.atan2(seg.y - ahead.y, seg.x - ahead.x);
          const taper = 1 - k / (SEGMENTS * 1.6);
          const legLen = 40 * s * taper;
          for (const side of [-1, 1] as const) {
            const swing = Math.sin(now / 95 - k * 0.62 + (side > 0 ? Math.PI : 0)) * 0.55 * gaitNow;
            const a = segAngle + side * (Math.PI / 2.35) + swing;
            const foot = {
              x: seg.x + Math.cos(a + side * 0.5) * legLen,
              y: seg.y + Math.sin(a + side * 0.5) * legLen,
            };
            if (
              foot.x < w.x - 6 || foot.x > w.x + w.w + 6 ||
              foot.y < w.y - 6 || foot.y > w.y + w.h + 6
            ) continue;
            for (let c = 0; c < 7; c++) {
              const seed = i * 131 + k * 17 + c * 7 + tick + (side > 0 ? 500 : 0);
              const ox = ((seed * 37) % 45) - 22;
              const oy = ((seed * 53) % 31) - 15;
              ctx.fillText(asciiGlitchChar(seed), foot.x + ox * s, foot.y + oy * s);
            }
          }
        }
      }
      ctx.globalAlpha = 1;

      // Kaki: gelombang metachronal, fase mundur per segmen.
      ctx.lineCap = "round";
      const gait = Math.min(1, speed / 90);
      for (let i = SEGMENTS - 1; i >= 2; i--) {
        const seg = chain[i];
        const ahead = chain[i - 1];
        const segAngle = Math.atan2(seg.y - ahead.y, seg.x - ahead.x);
        const taper = 1 - i / (SEGMENTS * 1.6);
        const legLen = 40 * s * taper;
        for (const side of [-1, 1] as const) {
          const swing = Math.sin(now / 95 - i * 0.62 + (side > 0 ? Math.PI : 0)) * 0.55 * gait;
          const a = segAngle + side * (Math.PI / 2.35) + swing;
          const knee = {
            x: seg.x + Math.cos(a) * legLen * 0.55,
            y: seg.y + Math.sin(a) * legLen * 0.55,
          };
          const foot = {
            x: seg.x + Math.cos(a + side * 0.5) * legLen,
            y: seg.y + Math.sin(a + side * 0.5) * legLen,
          };
          ctx.strokeStyle = "#e8e0cc";
          ctx.lineWidth = 3 * s;
          ctx.beginPath();
          ctx.moveTo(seg.x, seg.y);
          ctx.lineTo(knee.x, knee.y);
          ctx.lineTo(foot.x, foot.y);
          ctx.stroke();
        }
      }

      // Badan tulang: ruas vertebra ivory, rusuk melengkung keluar,
      // duri punggung, lubang gelap di tengah tiap ruas. Serem kayak
      // kerangka, bukan badan serangga mulus.
      for (let i = SEGMENTS - 1; i >= 1; i--) {
        const seg = chain[i];
        const ahead = chain[i - 1];
        const segAngle = Math.atan2(ahead.y - seg.y, ahead.x - seg.x);
        const taper = 1 - (i / SEGMENTS) * 0.62;
        const r = 11.5 * s * taper;
        const px = Math.cos(segAngle + Math.PI / 2);
        const py = Math.sin(segAngle + Math.PI / 2);
        const fx = Math.cos(segAngle);
        const fy = Math.sin(segAngle);
        // Rusuk: lengkung tulang ke dua sisi, ujung runcing ke belakang.
        for (const side of [-1, 1] as const) {
          ctx.strokeStyle = "#e8e0cc";
          ctx.lineWidth = Math.max(1.6, 3.2 * s * taper);
          ctx.beginPath();
          ctx.moveTo(seg.x + px * side * r * 0.5, seg.y + py * side * r * 0.5);
          ctx.quadraticCurveTo(
            seg.x + px * side * r * 2.1 - fx * r * 0.4,
            seg.y + py * side * r * 2.1 - fy * r * 0.4,
            seg.x + px * side * r * 2.5 - fx * r * 1.7,
            seg.y + py * side * r * 2.5 - fy * r * 1.7,
          );
          ctx.stroke();
        }
        // Duri punggung mengarah ke ekor.
        ctx.strokeStyle = "#e8e0cc";
        ctx.lineWidth = Math.max(1.4, 2.6 * s * taper);
        ctx.beginPath();
        ctx.moveTo(seg.x, seg.y);
        ctx.lineTo(seg.x - fx * r * 1.9, seg.y - fy * r * 1.9);
        ctx.stroke();
        // Ruas vertebra.
        ctx.save();
        ctx.translate(seg.x, seg.y);
        ctx.rotate(segAngle);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.15, r * 0.92, 0, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? "#e8e0cc" : "#d8cdb2";
        ctx.fill();
        ctx.strokeStyle = "#0a0a0a";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Lubang sumsum gelap.
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.42, r * 0.34, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#0a0a0a";
        ctx.fill();
        // Retakan tulang.
        ctx.strokeStyle = "rgba(10,10,10,0.65)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, -r * 0.5);
        ctx.lineTo(-r * 0.1, 0);
        ctx.lineTo(r * 0.55, -r * 0.35);
        ctx.stroke();
        ctx.restore();
      }
      // Kepala tetap hitam, mata merah.
      {
        const seg = chain[0];
        const r = 12.5 * s;
        ctx.beginPath();
        ctx.ellipse(seg.x, seg.y, r * 1.25, r, angle, 0, Math.PI * 2);
        ctx.fillStyle = "#0a0a0a";
        ctx.fill();
        ctx.strokeStyle = "#e8e0cc";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // Kepala: antena melengkung, mata putih, taring kecil.
      const hx = chain[0].x;
      const hy = chain[0].y;
      for (const side of [-1, 1] as const) {
        const sway = Math.sin(now / 240 + side) * 0.16;
        const a1 = angle + side * 0.5 + sway;
        const a2 = angle + side * 0.95 + sway * 1.6;
        ctx.strokeStyle = "#f4efe6";
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.moveTo(hx + Math.cos(angle) * 10 * s, hy + Math.sin(angle) * 10 * s);
        ctx.quadraticCurveTo(
          hx + Math.cos(a1) * 30 * s,
          hy + Math.sin(a1) * 30 * s,
          hx + Math.cos(a2) * 52 * s,
          hy + Math.sin(a2) * 52 * s,
        );
        ctx.stroke();
        const eye = {
          x: hx + Math.cos(angle + side * 0.65) * 8 * s,
          y: hy + Math.sin(angle + side * 0.65) * 8 * s,
        };
        ctx.fillStyle = "#e01e26";
        ctx.beginPath();
        ctx.arc(eye.x, eye.y, 3 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    raf = requestAnimationFrame(draw);
    const onResize = () => resize();
    const onVisibility = () => {
      if (!document.hidden) {
        cancelAnimationFrame(raf);
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="centipede-canvas" aria-hidden="true" />;
}
