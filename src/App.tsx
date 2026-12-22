import { useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  Menu,
  Send,
  X,
  Zap,
  ZapOff,
} from "lucide-react";
import { profile, socials } from "./data/portfolio";
import { projects } from "./data/projects";
import { CapabilityExplorer } from "./components/CapabilityExplorer";
import { PortfolioAssistant } from "./components/PortfolioAssistant";
import { ArticleSection } from "./components/ArticleSection";
import { CrawlerCanvas } from "./components/CrawlerCanvas";
import { useActiveSection } from "./hooks/useActiveSection";
import { useDialog } from "./hooks/useDialog";
import { initialEffectsOn, isWeakDevice } from "./lib/redesignLogic";
import type { Project } from "./types/content";

gsap.registerPlugin(ScrollTrigger);

const nav = [
  ["home", "Beranda"],
  ["projects", "Proyek"],
  ["artikel", "Artikel"],
  ["capabilities", "Kemampuan"],
  ["contact", "Kontak"],
] as const;
const publicProjects = projects.filter((project) => !project.placeholder);
const isStaticDeployment = import.meta.env.VITE_STATIC_DEPLOYMENT === "true";
const panelAccents = ["panel-red", "panel-cyan", "panel-green", "panel-yellow"];

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
  history.replaceState(null, "", `#${id}`);
}

function LinkButton({
  href,
  label,
  icon,
}: {
  href: string | null;
  label: string;
  icon?: React.ReactNode;
}) {
  if (!href) return null;
  return (
    <a
      className="button secondary"
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
    >
      {icon}
      {label}
    </a>
  );
}

function ProjectVisual({ project }: { project: Project }) {
  const shot = project.screenshots?.[0];
  if (shot) {
    return (
      <div className="project-visual has-image">
        <img src={shot.src} alt={shot.alt} loading="lazy" width={shot.src.includes("demo") ? 585 : 900} height={shot.src.includes("demo") ? 930 : 300} />
        <span className="visual-tag">{project.category}</span>
      </div>
    );
  }
  if (project.id === "demo-chatbot-toko") {
    return (
      <div className="project-visual chat-visual" aria-hidden="true">
        <span className="visual-tag">{project.category}</span>
        <div className="chat-bubbles">
          <p className="bubble customer">Kak, harga kopinya berapa?</p>
          <p className="bubble bot">Kopi susu 15 ribu, kak. Mau sekalian pesan?</p>
          <p className="bubble customer">Mau 2, atas nama Rina</p>
          <p className="bubble bot summary">Order diteruskan ke admin: 2 kopi susu, total 30 ribu.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="project-visual code-visual" aria-hidden="true">
      <span className="visual-tag">{project.category}</span>
      <pre>{`aya nilai = 85

mun nilai >= 75 mimiti
  tempo "Alus, euy!"
beres`}</pre>
    </div>
  );
}

function ProjectPanel({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: (p: Project) => void;
}) {
  return (
    <article className={`project-panel ${panelAccents[index % panelAccents.length]}`}>
      <div className="project-panel-inner">
        <p className="panel-label">
          Panel {String(index + 1).padStart(2, "0")} / {project.category} / {project.year}
        </p>
        <ProjectVisual project={project} />
        <div className="project-panel-copy">
          <p className="project-status">
            {project.status} · {project.year}
          </p>
          <h3>{project.name}</h3>
          <p className="project-summary">{project.summary}</p>
          <div className="chips">
            {(project.stack ?? []).map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <div className="actions">
            <button className="button panel-button" onClick={() => onOpen(project)}>
              Lihat detail <ArrowRight size={16} aria-hidden="true" />
            </button>
            {project.liveUrl && (
              <a
                className="button panel-link"
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buka situs live <ExternalLink size={16} aria-hidden="true" />
              </a>
            )}
            {!project.liveUrl && project.repositoryUrl && (
              <a
                className="button panel-link"
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Repo GitHub <FolderGit2 size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const dialog = useDialog(onClose);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        tabIndex={-1}
        ref={dialog}
      >
        <button
          className="icon-button close"
          onClick={onClose}
          aria-label="Tutup detail proyek"
        >
          <X aria-hidden="true" />
        </button>
        <ProjectVisual project={project} />
        <div className="modal-content">
          <p className="eyebrow">
            {project.category} · {project.status}
          </p>
          <h2 id="project-title">{project.name}</h2>
          {project.description && <p className="lead">{project.description}</p>}
          {project.role && (
            <>
              <h3>Peran</h3>
              <p>{project.role}</p>
            </>
          )}
          {project.architecture && (
            <>
              <h3>Arsitektur</h3>
              <p>{project.architecture}</p>
            </>
          )}
          {(project.challenges?.length || project.solutions?.length) && (
            <div className="case-grid">
              {project.challenges?.length ? (
                <div>
                  <h3>Tantangan</h3>
                  {project.challenges.map((x) => (
                    <p key={x}>{x}</p>
                  ))}
                </div>
              ) : null}
              {project.solutions?.length ? (
                <div>
                  <h3>Solusi</h3>
                  {project.solutions.map((x) => (
                    <p key={x}>{x}</p>
                  ))}
                </div>
              ) : null}
            </div>
          )}
          {project.highlights?.length ? (
            <>
              <h3>Fitur utama</h3>
              <ul>
                {project.highlights.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          ) : null}
          {project.learnings?.length ? (
            <>
              <h3>Yang dipelajari</h3>
              <ul>
                {project.learnings.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          ) : null}
          {(project.gallery ?? project.screenshots)?.length ? (
            <>
              <h3>Galeri</h3>
              <div className="project-gallery">
                {(project.gallery ?? project.screenshots ?? []).map((image) => (
                  <img
                    key={image.src}
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    width={image.src.includes("demo") ? 585 : 900}
                    height={image.src.includes("demo") ? 930 : 300}
                  />
                ))}
              </div>
            </>
          ) : null}
          {project.stack?.length ? (
            <div className="chips">
              {project.stack.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
          ) : null}
          <div className="actions">
            <LinkButton
              href={project.liveUrl ?? null}
              label="Buka situs live"
              icon={<ExternalLink size={16} aria-hidden="true" />}
            />
            <LinkButton
              href={
                project.repositoryVisibility === "public"
                  ? (project.repositoryUrl ?? null)
                  : null
              }
              label="Repo GitHub"
              icon={<FolderGit2 size={16} aria-hidden="true" />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MagicCircle() {
  const runes = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
  return (
    <div className="magic-wrap" aria-hidden="true">
      <svg className="magic-circle" viewBox="-70 -70 740 740">
        <g className="mc-ring-a">
          <circle cx="300" cy="300" r="282" fill="none" stroke="#ff1e26" strokeWidth="7" />
          <circle cx="300" cy="300" r="262" fill="none" stroke="#ff1e26" strokeWidth="4" />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return (
              <text key={i} x={300 + Math.cos(a) * 272} y={300 + Math.sin(a) * 272}
                fill="#ff1e26" fontSize="24" textAnchor="middle" dominantBaseline="middle"
                style={{ animationDelay: `${0.5 + i * 0.06}s` }} transform={`rotate(${(a * 180) / Math.PI + 90} ${300 + Math.cos(a) * 272} ${300 + Math.sin(a) * 272})`}>
                {runes[i % runes.length]}
              </text>
            );
          })}
        </g>
        <g className="mc-ring-b">
          <circle cx="300" cy="300" r="218" fill="none" stroke="#f4efe6" strokeWidth="5" />
          <polygon points="300,92 480,404 120,404" fill="none" stroke="#ff1e26" strokeWidth="6" />
          <polygon points="300,508 480,196 120,196" fill="none" stroke="#f4efe6" strokeWidth="5" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <circle key={i} cx={300 + Math.cos(a) * 218} cy={300 + Math.sin(a) * 218} r="7" fill="#ff1e26" />;
          })}
        </g>
        <g className="mc-ring-c">
          <circle cx="300" cy="300" r="128" fill="none" stroke="#ff1e26" strokeWidth="5" strokeDasharray="26 10" />
          <circle cx="300" cy="300" r="52" fill="none" stroke="#f4efe6" strokeWidth="6" />
          <circle className="mc-core" cx="300" cy="300" r="20" fill="#ff1e26" />
        </g>
        <g className="mc-dread">
          {Array.from({ length: 36 }, (_, i) => {
            const a = (i / 36) * Math.PI * 2;
            const r1 = 288, r2 = i % 3 === 0 ? 340 : 318;
            return <line key={i} x1={300 + Math.cos(a) * r1} y1={300 + Math.sin(a) * r1} x2={300 + Math.cos(a) * r2} y2={300 + Math.sin(a) * r2} stroke="#ff1e26" strokeWidth={i % 3 === 0 ? 5 : 2.5} />;
          })}
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + 0.39;
            const x = 300 + Math.cos(a) * 238, y = 300 + Math.sin(a) * 238;
            return (
              <g key={i} className="mc-eye-ring">
                <ellipse cx={x} cy={y} rx="20" ry="11" fill="#0a0a0a" stroke="#f4efe6" strokeWidth="5" transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />
                <circle cx={x} cy={y} r="5.5" fill="#ff1e26" />
              </g>
            );
          })}
          <polygon points="300,150 388,422 156,254 444,254 212,422" fill="none" stroke="#c8102e" strokeWidth="7" />
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const x = 300 + Math.cos(a) * 168, y = 300 + Math.sin(a) * 168;
            return <rect key={i} x={x - 9} y={y - 5} width="18" height="10" rx="5" fill="none" stroke="#8a8a8a" strokeWidth="6" transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`} />;
          })}
          <path d="M120 520 q6 44 -2 78 M480 520 q-6 44 2 78 M300 560 q4 40 0 66" stroke="#c8102e" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

export default function App() {
  const active = useActiveSection(nav.map((x) => x[0]));
  const [menu, setMenu] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [selected, setSelected] = useState<Project | null>(null);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [effectsOn, setEffectsOn] = useState<boolean>(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("portfolio-effects");
    } catch {
      stored = null;
    }
    return initialEffectsOn(
      stored,
      matchMedia("(prefers-reduced-motion: reduce)").matches,
      isWeakDevice(navigator as Navigator & { deviceMemory?: number }),
    );
  });
  const [introDone, setIntroDone] = useState(false);
  const [mantraActive, setMantraActive] = useState(false);
  const [formState, setFormState] = useState<
    "idle" | "sending" | "success" | "error" | "static"
  >("idle");
  const [captcha, setCaptcha] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const value =
          Math.round(
            ((scrollY / (document.documentElement.scrollHeight - innerHeight)) *
              100 || 0) * 2,
          ) / 2;
        setProgress((prev) => (prev === value ? prev : value));
      });
    };
    addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      setReducedMotion(query.matches);
      if (query.matches) setEffectsOn(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Dialog modal (proyek/Centipede): latar belakang inert biar
  // keyboard + screen reader ga nyasar ke konten di belakangnya.
  useEffect(() => {
    const modalOpen = assistantOpen || selected !== null;
    rootRef.current
      ?.querySelectorAll<HTMLElement>(":scope > header, :scope > main, :scope > footer")
      .forEach((el) => {
        el.inert = modalOpen;
      });
  }, [assistantOpen, selected]);

  useEffect(() => {
    if (!effectsOn) {
      setIntroDone(true);
      return;
    }
    const ctx = gsap.context(() => {
      const slides = gsap.utils.toArray<HTMLElement>(".intro-slide");
      slides.forEach((slide, i) => {
        if (i > 0) gsap.set(slide, { clipPath: "inset(100% 0% 0% 0%)" });
      });
      const hero = gsap.timeline({
        scrollTrigger: {
          trigger: ".hero-driver",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.15,
          onUpdate: (self) => {
            const next = self.progress > 0.85;
            setIntroDone((prev) => (prev === next ? prev : next));
            // Mantra aktif di 7,6 dari total timeline ~12,1.
            const summoned = self.progress > 0.62;
            setMantraActive((prev) => (prev === summoned ? prev : summoned));
          },
        },
      });
      // Satu lingkaran mantra, digambar a sampai z mengikuti scroll:
      // inti dan cincin dalam, segitiga, cincin luar dan rune,
      // duri mata rantai darah, penyalaan, baru aktif.
      const mantra = slides[0];
      const order = [".mc-ring-c", ".mc-ring-b", ".mc-ring-a", ".mc-dread"];
      order.forEach((sel, g) => {
        const els = mantra.querySelectorAll(sel + " circle, " + sel + " polygon, " + sel + " line, " + sel + " path, " + sel + " rect");
        els.forEach((el, j) => {
          hero.fromTo(el,
            { strokeDasharray: 1800, strokeDashoffset: 1800 },
            { strokeDashoffset: 0, ease: "none", duration: 0.6 },
            g * 1.6 + (j / Math.max(els.length, 1)) * 1.4);
        });
      });
      hero.fromTo(mantra.querySelectorAll(".mc-ring-a text"),
        { opacity: 0.2 }, { opacity: 1, ease: "none", duration: 0.4, stagger: 0.03 }, 6.6);
      hero.fromTo(mantra.querySelectorAll(".mc-eye-ring"),
        { opacity: 0 }, { opacity: 1, ease: "none", duration: 0.5, stagger: 0.07 }, 7.0);
      hero.fromTo(mantra.querySelector(".mc-core"),
        { opacity: 0.3, scale: 0.6, transformOrigin: "300px 300px" },
        { opacity: 1, scale: 1, ease: "none", duration: 0.6 }, 7.2);
      hero.fromTo(mantra.querySelector(".magic-circle"),
        { filter: "drop-shadow(0 0 0px rgba(255,30,38,0))" },
        { filter: "drop-shadow(0 0 55px rgba(255,30,38,1))", ease: "none", duration: 0.8 }, 7.3);
      hero.fromTo(mantra.querySelector(".magic-wrap"),
        { backgroundColor: "#0a0a0a" },
        { backgroundColor: "#7a0a10", ease: "none", duration: 0.8 }, 7.4);
      hero.call(() => mantra.classList.add("mantra-active"), undefined, 7.6);
      hero.call(() => mantra.classList.remove("mantra-active"), undefined, 7.59);
      hero.fromTo(mantra.querySelector(".magic-circle"),
        { scale: 1 }, { scale: 1.12, ease: "power2.out", duration: 0.25 }, 7.6);
      hero.to(mantra.querySelector(".magic-circle"),
        { scale: 1, ease: "power2.inOut", duration: 0.5 }, 7.85);
      hero.fromTo(mantra.querySelector(".magic-wrap"),
        { boxShadow: "inset 0 0 0px rgba(255,60,60,0)" },
        { boxShadow: "inset 0 0 180px rgba(255,60,60,0.95)", ease: "power2.out", duration: 0.25 }, 7.6);
      hero.to(mantra.querySelector(".magic-wrap"),
        { boxShadow: "inset 0 0 90px rgba(255,60,60,0.45)", ease: "power2.inOut", duration: 0.6 }, 7.85);
      // Sesudah mantra aktif, slide berikutnya masuk.
      slides.forEach((slide, i) => {
        if (i === 0) return;
        const at = 8.2 + (i - 1) * 1.2;
        hero
          .to(slides[i - 1].querySelector(".intro-word"), {
            scale: 1.18, opacity: 0, ease: "none", duration: 1,
          }, at)
          .to(slide, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 1 }, at)
          .fromTo(slide.querySelector(".intro-word"),
            { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, ease: "none", duration: 0.7 }, at)
          .to(slide.querySelector(".intro-word"),
            { yPercent: -160, opacity: 0, ease: "none", duration: 0.7 }, at + 0.8);
      });
      gsap.utils.toArray<HTMLElement>(".project-panel").forEach((panel, i, all) => {
        if (i === all.length - 1) return;
        gsap.to(panel.querySelector(".project-panel-inner"), {
          scale: 0.92,
          opacity: 0.55,
          filter: "saturate(0.65)",
          ease: "none",
          scrollTrigger: {
            trigger: all[i + 1],
            start: "top bottom",
            end: "top top+=56",
            scrub: true,
          },
        });
      });
    }, rootRef);
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.clearTimeout(refresh);
      
      ctx.revert();
    };
  }, [effectsOn]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      location.assign(`mailto:${profile.email}`);
    }
  };

  const toggleEffects = () => {
    setEffectsOn((v) => {
      try {
        localStorage.setItem("portfolio-effects", v ? "off" : "on");
      } catch {
        /* storage diblokir, pilihan berlaku sesi ini saja */
      }
      return !v;
    });
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    if (isStaticDeployment) {
      const form = new FormData(formElement);
      const name = String(form.get("name") ?? "");
      const email = String(form.get("email") ?? "");
      const subject = String(form.get("subject") ?? "") || `Pesan dari ${name}`;
      const message = String(form.get("message") ?? "");
      const body = `${message}\n\nDari: ${name} (${email})`;
      location.assign(
        `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      );
      setFormState("static");
      return;
    }
    setFormState("sending");
    const body = Object.fromEntries(new FormData(formElement));
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error();
      setFormState("success");
      formElement.reset();
    } catch {
      setFormState("error");
    }
  }

  // Loader 1,8 detik, bisa di-skip klik/scroll/tombol apa pun.
  // Efek mati / reduced-motion / perangkat lemah: langsung masuk.
  const [loading, setLoading] = useState(effectsOn);
  const [loadPct, setLoadPct] = useState(0);
  useEffect(() => {
    if (!loading) return;
    document.body.style.overflow = "hidden";
    const start = performance.now();
    const tick = setInterval(() => {
      setLoadPct(Math.min(100, Math.round(((performance.now() - start) / 1600) * 100)));
    }, 50);
    const finish = () => {
      clearInterval(tick);
      clearTimeout(t);
      setLoadPct(100);
      setLoading(false);
      document.body.style.overflow = "";
      removeEventListener("wheel", finish);
      removeEventListener("touchmove", finish);
      removeEventListener("pointerdown", finish);
      removeEventListener("keydown", finish);
    };
    const t = setTimeout(finish, 1800);
    addEventListener("wheel", finish, { passive: true });
    addEventListener("touchmove", finish, { passive: true });
    addEventListener("pointerdown", finish);
    addEventListener("keydown", finish);
    return finish;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={rootRef} data-effects={effectsOn ? "on" : "off"} data-centipede={!effectsOn || mantraActive ? "on" : "off"}>
      {loading && (
        <div className="loader" aria-hidden="true">
          <div className="loader-track">
            <svg viewBox="0 0 220 60" className="loader-centipede">
              {Array.from({ length: 12 }, (_, i) => (
                <g key={i}>
                  <ellipse cx={24 + i * 15} cy={30 + Math.sin(i * 0.9) * 4} rx="10" ry="8" />
                  <path d={`M ${24 + i * 15} 38 l -6 14 M ${24 + i * 15} 38 l 6 14`} />
                </g>
              ))}
              <circle cx="206" cy="28" r="11" />
              <circle cx="210" cy="25" r="2.6" className="loader-eye" />
              <path d="M 214 20 q 14 -12 22 -10 M 212 18 q 8 -14 16 -16" />
            </svg>
          </div>
          <p className="loader-pct">{loadPct}%</p>
          <p>LOADING...</p>
        </div>
      )}
      <a className="skip" href="#main">
        Lewati ke isi
      </a>
      <div className="progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      <header className="nav-shell">
        <a className="brand" href="#home" onClick={() => setMenu(false)}>
          <b>DIKRIOPEDIA</b>
          <span>Portofolio</span>
        </a>
        <nav id="nav-utama" className={menu ? "open" : ""} aria-label="Navigasi utama">
          {nav.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? "active" : ""}
              aria-current={active === id ? "true" : undefined}
              onClick={() => setMenu(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <button
          className="effects-toggle"
          onClick={toggleEffects}
          disabled={reducedMotion}
          aria-pressed={effectsOn}
          aria-label={
            reducedMotion
              ? "Efek gerak mati mengikuti preferensi gerak berkurang"
              : effectsOn
                ? "Matikan efek gerak"
                : "Nyalakan efek gerak"
          }
        >
          {effectsOn ? <Zap size={16} aria-hidden="true" /> : <ZapOff size={16} aria-hidden="true" />}
          <span>Efek {effectsOn ? "nyala" : "mati"}</span>
        </button>
        <button
          className="menu-button"
          onClick={() => setMenu((v) => !v)}
          onKeyDown={(e) => e.key === "Escape" && setMenu(false)}
          aria-expanded={menu}
          aria-controls="nav-utama"
          aria-label={menu ? "Tutup menu" : "Buka menu"}
        >
          {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          <span>Menu</span>
        </button>
      </header>
      <main id="main">
        <section id="home" className="hero-driver" aria-label="Beranda">
          <div className="hero-stage">
            <div className="intro-slide intro-1">
              <MagicCircle />
              <div className="intro-word">
                <h1 className="sr-only">Dikriana</h1>
              </div>
              <div className="scroll-hint" aria-hidden="true" />
              
            </div>
            <div className="intro-slide intro-2">
              <p className="intro-index" aria-hidden="true">01</p>
              <div className="intro-word">
                <h2>Website.</h2>
              </div>
            </div>
            <div className="intro-slide intro-3">
              <p className="intro-index" aria-hidden="true">02</p>
              <div className="intro-word">
                <h2>Otomasi.</h2>
              </div>
            </div>
            <div className="intro-slide intro-4">
              <p className="intro-index" aria-hidden="true">03</p>
              <div className="intro-word">
                <p className="availability">{profile.availability}</p>
                <h2>Dikriana.</h2>
                <p className="intro-sub">Mahasiswa Teknik Informatika, semester 7. Dicatat prosesnya.</p>
                <p className="focus-row">{profile.focus.join(" \u00b7 ")}</p>
                <div className="actions" inert={effectsOn && !introDone}>
                  <button className="button primary" onClick={() => scrollToId("projects")}>
                    Lihat proyek <ArrowRight size={17} aria-hidden="true" />
                  </button>
                  <button className="button secondary" onClick={() => scrollToId("contact")}>
                    Hubungi saya
                  </button>
                  <LinkButton href={profile.cvUrl} label="Unduh CV" icon={<Download size={16} aria-hidden="true" />} />
                </div>
                <dl className="proof-strip">
                  <div><dt>1</dt><dd>produk live, Kedatangan</dd></div>
                  <div><dt>10</dt><dd>demo landing UMKM</dd></div>
                  <div><dt>6</dt><dd>tema undangan digital</dd></div>
                </dl>
              </div>
            </div>
            <div className="scanlines" aria-hidden="true" />
          </div>
        </section>

        <section id="projects" className="projects-section">
          <div className="section-heading">
            <p className="eyebrow">01 / Proyek</p>
            <h2>Karya yang sudah live, silakan dibuka.</h2>
            <p>
              Tiap proyek satu panel. Gulir untuk pindah panel, demo UMKM
              berlabel contoh dengan jelas, bukan diklaim sebagai klien.
            </p>
          </div>
          <div className="project-panels">
            {publicProjects.map((p, i) => (
              <ProjectPanel key={p.id} project={p} index={i} onOpen={setSelected} />
            ))}
          </div>
        </section>

        <ArticleSection />
        <CapabilityExplorer />

        <section id="layanan" className="section">
          <div className="section-heading">
            <p className="eyebrow">04 / Layanan</p>
            <h2>Yang bisa saya kerjakan.</h2>
          </div>
          <div className="service-grid">
            {[
              ["Landing page dan website UMKM", "Satu halaman yang menjelaskan usaha, katalog, dan tombol WhatsApp. Demo dibuat dulu, bayar setelah cocok."],
              ["Chatbot FAQ dan pencatatan order", "Jawaban otomatis soal harga, jam buka, dan lokasi, order tercatat rapi tanpa dibalas manual terus."],
              ["Undangan digital", "Enam tema, RSVP, ucapan, Google Maps, nama tamu personal, dan amplop digital. Sudah live dan dijual."],
              ["Video produk vertikal", "Video pendek untuk katalog dan promosi, siap unggah ke Shorts, Reels, dan TikTok."],
            ].map(([title, desc]) => (
              <article key={title} className="service-card">
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
          <div className="section-heading">
            <p className="eyebrow">Open source</p>
            <h2>Alat gratis yang saya publikasikan.</h2>
          </div>
          <div className="service-grid">
            {[
              ["Chatbot FAQ UMKM", "https://dikri-shadow.github.io/chatbot-faq-umkm/"],
              ["Template landing page UMKM", "https://dikri-shadow.github.io/landing-umkm-template/"],
              ["Kalkulator harga jasa", "https://dikri-shadow.github.io/kalkulator-harga-jasa/"],
              ["Workflow n8n UMKM", "https://github.com/Dikri-Shadow/n8n-workflow-umkm"],
            ].map(([title, href]) => (
              <article key={title} className="service-card">
                <h3>{title}</h3>
                <p><a href={href} target="_blank" rel="noreferrer">Buka dan coba sendiri</a></p>
              </article>
            ))}
          </div>
        </section>

        <section id="contact" className="section contact">
          <div>
            <p className="eyebrow">05 / Kontak</p>
            <h2>Mau diskusi soal teknologi atau proyek?</h2>
            <p className="lead">
              Untuk kesempatan internship, kolaborasi belajar, atau sekadar
              tanya soal proyek di halaman ini. Balasan datang dari saya
              sendiri, bukan bot.
            </p>
            <button className="copy-email" onClick={copyEmail}>
              {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
              {copied ? "Tersalin" : profile.email}
            </button>
            <div className="social-row">
              <LinkButton href={socials.github} label="GitHub" />
              <LinkButton href={`mailto:${profile.email}`} label="Email" />
            </div>
          </div>
          <form onSubmit={submit}>
            <div className="field-row">
              <label>
                Nama
                <input name="name" required maxLength={80} autoComplete="name" />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                />
              </label>
            </div>
            <label>
              Subjek <span>(boleh kosong)</span>
              <input name="subject" maxLength={120} />
            </label>
            <label>
              Pesan
              <textarea
                name="message"
                required
                minLength={10}
                maxLength={2000}
                rows={6}
              />
            </label>
            <label className="bot-field" aria-hidden="true">
              Situs perusahaan
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
            {!isStaticDeployment && (
              <label className="human-check">
                Cek manusia: berapa 3 + 4?
                <input
                  name="answer"
                  inputMode="numeric"
                  required
                  value={captcha}
                  onChange={(e) => setCaptcha(e.target.value)}
                  pattern="7"
                  aria-describedby={formState === "error" ? "form-error" : undefined}
                />
              </label>
            )}
            <button
              className="button primary"
              disabled={formState === "sending"}
            >
              {formState === "sending" ? "Mengirim…" : "Kirim pesan"}{" "}
              <Send size={16} aria-hidden="true" />
            </button>
            {formState === "success" && (
              <p className="form-message success" role="status">
                Pesan tersimpan. Terima kasih.
              </p>
            )}
            {formState === "error" && (
              <p className="form-message error" role="alert" id="form-error">
                Pesan gagal terkirim. Periksa isian lalu coba lagi, atau email
                langsung ke {profile.email}.
              </p>
            )}
            {formState === "static" && (
              <p className="form-message" role="status">
                Aplikasi email kamu dibuka dengan pesan yang sudah terisi.
                Tinggal tekan kirim di sana.
              </p>
            )}
          </form>
        </section>
      </main>
      <footer>
        <a className="brand" href="#home">
          <b>DIKRIOPEDIA</b>
          <span>Portofolio</span>
        </a>
        <p>Sukabumi, Indonesia. Website, otomasi, dan dokumentasi proyek pribadi.</p>
        <span>© {new Date().getFullYear()} Dikriana</span>
      </footer>
      <CrawlerCanvas still={!effectsOn} />
      {selected && (
        <ProjectModal project={selected} onClose={() => setSelected(null)} />
      )}
      <PortfolioAssistant open={assistantOpen} setOpen={setAssistantOpen} />
    </div>
  );
}
