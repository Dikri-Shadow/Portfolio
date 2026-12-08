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
import { initialEffectsOn } from "./lib/redesignLogic";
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

const MC_VARIANTS = [
  { bg: "#9e0b0f", accent: "#c8102e", eye: "#ff1e26", label: "01" },
  { bg: "#101820", accent: "#2e6fc8", eye: "#57b6ff", label: "02" },
  { bg: "#1a0f2e", accent: "#7b2ec8", eye: "#c857ff", label: "03" },
  { bg: "#0f2418", accent: "#1faa59", eye: "#57ff9a", label: "04" },
  { bg: "#241a08", accent: "#e08a1e", eye: "#ffb347", label: "05" },
];
function ManhwaCharacter({ variant = 0 }: { variant?: number }) {
  const v = MC_VARIANTS[variant % MC_VARIANTS.length];
  return (
    <svg className="manhwa-char" viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="800" height="1000" fill={v.bg} />
      <circle className="mc-moon" cx="590" cy="230" r="170" fill="#f4efe6" />
      <circle cx="590" cy="230" r="170" fill="none" stroke="#0a0a0a" strokeWidth="10" />
      {Array.from({ length: 26 }, (_, i) => (
        <line key={i} className="mc-speed" x1={-80} y1={60 + i * 38} x2={260} y2={20 + i * 38} stroke="#0a0a0a" strokeWidth={i % 3 === 0 ? 7 : 3} opacity="0.5" style={{ animationDelay: `${(i % 7) * 0.14}s` }} />
      ))}
      <g className="mc-body">
        <path className="mc-coat" d="M400 300 L250 980 L360 900 L420 990 L520 880 L610 980 L520 320 Q400 250 400 300Z" fill="#0a0a0a" />
        <path d="M400 180 Q300 200 310 340 Q320 450 400 470 Q480 450 490 340 Q500 200 400 180Z" fill="#141414" />
        <path d="M400 215 Q335 235 340 335 Q345 415 400 430 Q455 415 460 335 Q465 235 400 215Z" fill="#050505" />
        <ellipse className="mc-eye" cx="368" cy="330" rx="17" ry="7" fill={v.eye} />
        <ellipse className="mc-eye" cx="432" cy="330" rx="17" ry="7" fill={v.eye} />
        <path d="M330 470 Q400 520 470 470 L500 560 Q400 620 300 560Z" fill={v.accent} />
        <path className="mc-scarf" d="M470 500 Q620 470 700 560 Q600 560 500 600Z" fill={v.accent} />
        {variant === 1 && <path d="M520 560 L720 240 L745 255 L560 600Z" fill="#dfe6ee" />}
        {variant === 2 && <><line x1="600" y1="300" x2="660" y2="900" stroke="#3a2410" strokeWidth="16" /><circle className="mc-eye" cx="598" cy="285" r="34" fill={v.eye} /></>}
        {variant === 3 && <path d="M300 240 L250 120 L330 200 M500 240 L550 120 L470 200" stroke="#0a0a0a" strokeWidth="26" fill="none" />}
        {variant === 4 && <path d="M320 420 Q120 300 60 520 Q200 520 320 560 M480 420 Q680 300 740 520 Q600 520 480 560" fill="#0a0a0a" opacity="0.92" />}
        <path d="M315 620 L180 900 L230 915 L355 680Z" fill="#0a0a0a" />
        <path d="M490 620 L640 880 L595 900 L455 680Z" fill="#0a0a0a" />
      </g>
      <path d="M0 1000 L240 760 L420 1000Z" fill="#0a0a0a" />
      <path d="M380 1000 L620 800 L800 1000Z" fill="#0a0a0a" opacity="0.9" />
    </svg>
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
    );
  });
  const [introDone, setIntroDone] = useState(false);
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
          scrub: 0.5,
          onUpdate: (self) => {
            const next = self.progress > 0.78;
            setIntroDone((prev) => (prev === next ? prev : next));
          },
        },
      });
      slides.forEach((slide, i) => {
        if (i === 0) return;
        hero
          .to(slides[i - 1].querySelector(".intro-word"), {
            scale: 1.18, opacity: 0, ease: "none", duration: 1,
          }, i - 1)
          .to(slide, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 1 }, i - 1)
          .fromTo(slide.querySelector(".intro-word"),
            { yPercent: 26 }, { yPercent: 0, ease: "none", duration: 1 }, i - 1);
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

  return (
    <div ref={rootRef} data-effects={effectsOn ? "on" : "off"}>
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
              <ManhwaCharacter />
              <div className="intro-word">
                <h1 className="sr-only">Dikriana</h1>
              </div>
              <p className="scroll-hint" aria-hidden="true">Gulir</p>
            </div>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="intro-slide intro-1">
                <ManhwaCharacter variant={n} />
                <div className="intro-word"><p className="intro-index" aria-hidden="true">0{n + 1}</p></div>
              </div>
            ))}
            <div className="intro-slide intro-2">
              <p className="intro-index" aria-hidden="true">01</p>
              <h2 className="intro-word">Website.</h2>
            </div>
            <div className="intro-slide intro-3">
              <p className="intro-index" aria-hidden="true">02</p>
              <h2 className="intro-word">Otomasi.</h2>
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

        <section id="contact" className="section contact">
          <div>
            <p className="eyebrow">04 / Kontak</p>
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
            <label className="human-check">
              Cek manusia: berapa 3 + 4?
              <input
                name="answer"
                inputMode="numeric"
                required
                value={captcha}
                onChange={(e) => setCaptcha(e.target.value)}
                pattern="7"
              />
            </label>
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
              <p className="form-message error" role="alert">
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
      {effectsOn && <CrawlerCanvas />}
      {selected && (
        <ProjectModal project={selected} onClose={() => setSelected(null)} />
      )}
      <PortfolioAssistant open={assistantOpen} setOpen={setAssistantOpen} />
    </div>
  );
}
