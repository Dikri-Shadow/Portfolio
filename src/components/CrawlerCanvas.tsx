import { useEffect, useRef, type RefObject } from "react";
import type { Vec } from "../lib/redesignLogic";

/**
 * Laba-laba wireframe neon prosedural di canvas 2D.
 * Delapan kaki dua ruas, lutut terangkat keluar, gait kaki ditanam:
 * kaki diam di kata yang dipijak, melangkah saat tertinggal.
 * Rect kata di-cache sekali per layout, bukan dibaca per frame.
 */

type WordRect = { x: number; y: number; w: number; h: number };
type Leg = {
  side: 1 | -1;
  index: number;
  foot: Vec;
  stepFrom: Vec;
  stepTo: Vec;
  stepStart: number;
  stepping: boolean;
};

const BOX_COLORS = ["#22d3ee", "#facc15", "#4ade80", "#e879f9", "#f87171"];

export function CrawlerCanvas({
  containerRef,
  cacheKey,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
  cacheKey: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let words: WordRect[] = [];
    let raf = 0;
    let visible = false;
    let last = performance.now();
    const pointer: { pos: Vec | null; until: number } = { pos: null, until: 0 };
    const body: Vec = { x: width / 2, y: 140 };
    const velocity: Vec = { x: 0, y: 0 };
    let angle = Math.PI / 2;

    const scale = () => Math.min(1.25, Math.max(0.92, width / 560));

    const cacheWords = () => {
      const cr = container.getBoundingClientRect();
      words = Array.from(container.querySelectorAll<HTMLElement>("[data-word]"))
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height };
        })
        .filter((w) => w.w > 0 && w.h > 0);
    };

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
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

    const legs: Leg[] = [];
    for (const side of [-1, 1] as const) {
      for (let i = 0; i < 4; i++) {
        legs.push({
          side,
          index: i,
          foot: { x: body.x + side * 118, y: body.y + (i - 1.5) * 54 },
          stepFrom: { x: 0, y: 0 },
          stepTo: { x: 0, y: 0 },
          stepStart: 0,
          stepping: false,
        });
      }
    }

    const hipOf = (leg: Leg): Vec => {
      const s = scale();
      const along = (leg.index - 1.5) * 16 * s;
      const out = leg.side * 20 * s;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: body.x + cos * along - sin * out,
        y: body.y + sin * along + cos * out,
      };
    };

    const restOf = (leg: Leg): Vec => {
      const s = scale();
      const along = (leg.index - 1.5) * 58 * s;
      const out = leg.side * 132 * s;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: Math.min(
          Math.max(body.x + cos * along - sin * out + velocity.x * 0.16, 16),
          Math.max(width - 16, 16),
        ),
        y: body.y + sin * along + cos * out + velocity.y * 0.16,
      };
    };

    const onPointer = (e: PointerEvent) => {
      const cr = container.getBoundingClientRect();
      pointer.pos = { x: e.clientX - cr.left, y: e.clientY - cr.top };
      pointer.until = performance.now() + 2600;
    };

    const draw = (now: number) => {
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const s = scale();
      // Target: pointer/sentuhan bila baru, selain itu garis baca scroll.
      let target: Vec;
      if (pointer.pos && now < pointer.until) {
        target = pointer.pos;
      } else {
        const cr = container.getBoundingClientRect();
        const readY = Math.min(
          Math.max(window.innerHeight * 0.42 - cr.top, 90),
          Math.max(height - 90, 90),
        );
        target = {
          x: width / 2 + Math.sin(now / 2600) * width * 0.16,
          y: readY + Math.sin(now / 1700) * 46,
        };
      }
      const dx = target.x - body.x;
      const dy = target.y - body.y;
      const dist = Math.hypot(dx, dy);
      const maxSpeed = 190 * s;
      const desired =
        dist > 4
          ? {
              x: (dx / dist) * Math.min(maxSpeed, dist * 2.4),
              y: (dy / dist) * Math.min(maxSpeed, dist * 2.4),
            }
          : { x: 0, y: 0 };
      velocity.x += (desired.x - velocity.x) * Math.min(1, dt * 3.2);
      velocity.y += (desired.y - velocity.y) * Math.min(1, dt * 3.2);
      body.x = Math.min(Math.max(body.x + velocity.x * dt, 86), Math.max(width - 86, 86));
      body.y = Math.min(Math.max(body.y + velocity.y * dt, 76), Math.max(height - 76, 76));
      // Badan tetap tegak menghadap bawah (arah baca), miring sedikit
      // mengikuti gerak horizontal. Rotasi bebas bikin kaki silang.
      const targetAngle =
        Math.PI / 2 + Math.max(-0.38, Math.min(0.38, velocity.x * 0.0022));
      angle += (targetAngle - angle) * Math.min(1, dt * 5);

      // Gait: kelompok tetrapod bergantian melangkah.
      for (const leg of legs) {
        const rest = restOf(leg);
        if (!leg.stepping) {
          const lag = Math.hypot(leg.foot.x - rest.x, leg.foot.y - rest.y);
          if (lag > (20 + leg.index * 7) * s) {
            leg.stepping = true;
            leg.stepFrom = { ...leg.foot };
            leg.stepTo = rest;
            leg.stepStart = now;
          }
        } else {
          const t = Math.min((now - leg.stepStart) / 140, 1);
          const ease = 1 - (1 - t) * (1 - t);
          leg.foot.x = leg.stepFrom.x + (leg.stepTo.x - leg.stepFrom.x) * ease;
          leg.foot.y =
            leg.stepFrom.y +
            (leg.stepTo.y - leg.stepFrom.y) * ease -
            Math.sin(t * Math.PI) * 10 * s;
          if (t >= 1) leg.stepping = false;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Bounding box kata dekat tubuh.
      const radius = 138 * s;
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        const cx = w.x + w.w / 2;
        const cy = w.y + w.h / 2;
        const d = Math.hypot(cx - body.x, cy - body.y);
        if (d > radius) continue;
        const alpha = 1 - d / radius;
        ctx.globalAlpha = 0.16 + alpha * 0.5;
        ctx.fillStyle = BOX_COLORS[i % BOX_COLORS.length];
        ctx.fillRect(w.x - 2, w.y - 1, w.w + 4, w.h + 2);
        ctx.globalAlpha = 0.35 + alpha * 0.65;
        ctx.strokeStyle = BOX_COLORS[i % BOX_COLORS.length];
        ctx.lineWidth = 1;
        ctx.strokeRect(w.x - 2.5, w.y - 1.5, w.w + 5, w.h + 3);
      }
      ctx.globalAlpha = 1;

      // Kaki: lutut diangkat keluar dari sumbu badan supaya 8 kaki
      // menyebar simetris dan terbaca sebagai laba-laba, bukan coretan.
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const leg of legs) {
        const hip = hipOf(leg);
        const dx = leg.foot.x - hip.x;
        const dy = leg.foot.y - hip.y;
        const dist = Math.hypot(dx, dy) || 1;
        const bend = dist * 0.34;
        const knee = {
          x: hip.x + dx * 0.5 + leg.side * (dy / dist) * bend,
          y: hip.y + dy * 0.5 - leg.side * (dx / dist) * bend,
        };
        ctx.strokeStyle = leg.side === -1 ? "#f87171" : "#fb923c";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(hip.x, hip.y);
        ctx.lineTo(knee.x, knee.y);
        ctx.lineTo(leg.foot.x, leg.foot.y);
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(knee.x, knee.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(leg.foot.x, leg.foot.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Badan wireframe: dua ruas elips + kotak-kotak kecil di punggung.
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const local = (along: number, out: number): Vec => ({
        x: body.x + cos * along - sin * out,
        y: body.y + sin * along + cos * out,
      });
      const abdomen = local(-38 * s, 0);
      const head = local(42 * s, 0);
      ctx.beginPath();
      ctx.ellipse(abdomen.x, abdomen.y, 50 * s, 36 * s, angle, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(239, 68, 68, 0.55)";
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(head.x, head.y, 29 * s, 25 * s, angle, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(249, 115, 22, 0.62)";
      ctx.fill();
      ctx.strokeStyle = "#f97316";
      ctx.stroke();
      for (const side of [-1, 1] as const) {
        const eye = local(50 * s, side * 9 * s);
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(eye.x, eye.y, 3.6 * s, 0, Math.PI * 2);
        ctx.fill();
        const fang = local(66 * s, side * 7 * s);
        const fangBase = local(54 * s, side * 14 * s);
        ctx.strokeStyle = "#f4efe6";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fangBase.x, fangBase.y);
        ctx.lineTo(fang.x, fang.y);
        ctx.stroke();
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const startLoop = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(draw);
    };
    const intersection = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible && !document.hidden) startLoop();
      },
      { rootMargin: "120px" },
    );
    const onVisibility = () => {
      if (!document.hidden && visible) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    intersection.observe(container);
    container.addEventListener("pointermove", onPointer);
    container.addEventListener("pointerdown", onPointer);
    // Cache ulang setelah font/layout menetap.
    const settle = window.setTimeout(cacheWords, 350);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      document.removeEventListener("visibilitychange", onVisibility);
      resizeObserver.disconnect();
      intersection.disconnect();
      container.removeEventListener("pointermove", onPointer);
      container.removeEventListener("pointerdown", onPointer);
    };
  }, [containerRef, cacheKey]);

  return <canvas ref={canvasRef} className="crawler-canvas" aria-hidden="true" />;
}
