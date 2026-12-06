import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Menu,
  Search,
  Send,
  Terminal as TerminalIcon,
  X,
} from "lucide-react";
import { profile, socials } from "./data/portfolio";
import { projects } from "./data/projects";
import { experience } from "./data/experience";
import { education } from "./data/education";
import { certifications } from "./data/certifications";
import { capabilities } from "./data/capabilities";
import { CapabilityExplorer } from "./components/CapabilityExplorer";
import { PortfolioAssistant } from "./components/PortfolioAssistant";
import { useActiveSection } from "./hooks/useActiveSection";
import type { Project } from "./types/content";
const nav = [
  ["home", "Beranda"],
  ["layanan", "Layanan"],
  ["projects", "Proyek"],
  ["experience", "Pengalaman"],
  ["capabilities", "Kemampuan"],
  ["contact", "Kontak"],
] as const;
const services = [
  {
    title: "Landing page dan website UMKM",
    description:
      "Halaman usaha yang rapi di HP: katalog, harga, jam buka, lokasi Google Maps, dan tombol WhatsApp. Demo jadi dibuat dulu, jadi kamu bisa lihat hasilnya sebelum memutuskan.",
    items: ["Demo dulu sebelum bayar", "Katalog dan tombol WhatsApp", "Google Maps dan jam buka"],
  },
  {
    title: "Chatbot FAQ dan pencatatan order",
    description:
      "Pertanyaan berulang soal harga, stok, dan jam buka dijawab otomatis. Order pelanggan diringkas rapi lalu diteruskan ke admin, bukan hilang di chat.",
    items: ["Jawaban katalog dan harga", "Ringkasan order untuk admin", "Workflow n8n"],
  },
  {
    title: "Undangan digital",
    description:
      "Undangan pernikahan, khitanan, dan aqiqah berbasis website dengan nama tamu personal, RSVP, ucapan, galeri, musik, dan amplop digital. Produknya sudah live di Kedatangan.",
    items: ["6 tema pilihan", "RSVP dan nama tamu personal", "Galeri, musik, amplop digital"],
  },
  {
    title: "Video produk vertikal",
    description:
      "Video pendek vertikal untuk promosi dan affiliate, dengan caption yang mudah dibaca, voiceover AI berlabel jelas, dan hook di detik pertama.",
    items: ["Format vertikal 720x1280", "Caption dan voiceover AI", "Label konten AI yang jujur"],
  },
];
const processSteps = [
  ["Cerita kebutuhan", "Kamu cerita usaha dan tujuannya lewat email. Tidak perlu paham teknis."],
  ["Demo atau draf dulu", "Untuk UMKM, contoh jadi dibuat duluan. Kamu lihat, baru putuskan lanjut atau tidak."],
  ["Revisi sampai pas", "Isi, foto, dan tampilan disesuaikan. Batas revisi disepakati di awal, tidak ada biaya diam-diam."],
  ["Serah terima", "Link final diserahkan setelah pembayaran terkonfirmasi, lengkap dengan panduan singkat cara pakainya."],
];
const faqs = [
  ["Berapa lama pengerjaannya?", "Landing page UMKM umumnya 1 sampai 2 hari kerja setelah data lengkap. Undangan digital juga 1 sampai 2 hari kerja. Chatbot dan video menyesuaikan isi katalog dan jumlah video."],
  ["Bayarnya bagaimana?", "Transfer bank atau QRIS setelah demo atau draf kamu setujui. Harga final dibahas di awal berdasarkan kebutuhan, bukan berubah di tengah jalan."],
  ["Domain dan hosting termasuk?", "Belum termasuk, kecuali disepakati lain. Saya bantu arahkan pilihan domain dan hosting yang masuk akal untuk usaha kecil, akunnya tetap milik kamu."],
  ["Bisa revisi?", "Bisa. Batas dan masa revisi ditulis di awal supaya jelas untuk dua pihak. Perubahan besar di luar kesepakatan dibahas dulu sebelum dikerjakan."],
];
const publicProjects = projects.filter((project) => !project.placeholder);
const isStaticDeployment = import.meta.env.VITE_STATIC_DEPLOYMENT === "true";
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
  return href ? (
    <a
      className="button secondary"
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
    >
      {icon}
      {label}
    </a>
  ) : (
    <span
      className="button secondary disabled"
      aria-disabled="true"
      title="TODO: USER_DATA_REQUIRED"
    >
      {icon}
      {label}
    </span>
  );
}
function ProjectVisual({ project }: { project: Project }) {
  const shot = project.screenshots?.[0];
  if (shot) {
    return (
      <div className="project-visual has-image">
        <img src={shot.src} alt={shot.alt} loading="lazy" width={900} height={620} />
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
function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: (p: Project) => void;
}) {
  return (
    <article className="project-card">
      <button
        className="project-open"
        onClick={() => onOpen(project)}
        aria-label={`Buka detail ${project.name}`}
      >
        <ProjectVisual project={project} />
        <div className="project-body">
          <div className="meta">
            <span className="status">{project.status}</span>
            <span>{project.year}</span>
          </div>
          <h3>{project.name}</h3>
          <p>{project.summary}</p>
          <div className="chips">
            {(project.stack ?? []).map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <span className="text-link">
            Lihat detail <ArrowRight size={16} />
          </span>
        </div>
      </button>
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
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const old = document.activeElement as HTMLElement;
    dialog.current?.focus();
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    addEventListener("keydown", fn);
    document.body.classList.add("locked");
    return () => {
      removeEventListener("keydown", fn);
      document.body.classList.remove("locked");
      old?.focus();
    };
  }, [onClose]);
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
          aria-label="Tutup detail"
        >
          <X />
        </button>
        <ProjectVisual project={project} />
        <div className="modal-content">
          <p className="eyebrow">
            {project.category} · {project.status}
          </p>
          <h2 id="project-title">{project.name}</h2>
          {project.description && <p className="lead">{project.description}</p>}
          {project.role && <><h3>Role</h3><p>{project.role}</p></>}
          {project.architecture && <><h3>Architecture</h3><p>{project.architecture}</p></>}
          {project.placeholder && (
            <div className="notice">
              Demo placeholder — ganti dengan bukti proyek nyata sebelum
              dipublikasikan.
            </div>
          )}
          {(project.challenges?.length || project.solutions?.length) && (
            <div className="case-grid">
            {project.challenges?.length ? <div>
              <h3>Tantangan</h3>
              {project.challenges.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div> : null}
            {project.solutions?.length ? <div>
              <h3>Solusi</h3>
              {project.solutions.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div> : null}
            </div>
          )}
          {project.highlights?.length ? <><h3>Fitur Utama</h3><ul>
            {project.highlights.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul></> : null}
          {project.learnings?.length ? <><h3>What I Learned</h3><ul>
            {project.learnings.map((x) => <li key={x}>{x}</li>)}
          </ul></> : null}
          {(project.gallery ?? project.screenshots)?.length ? <><h3>Gallery</h3><div className="project-gallery">
            {(project.gallery ?? project.screenshots ?? []).map((image) => (
              <img key={image.src} src={image.src} alt={image.alt} loading="lazy" />
            ))}
          </div></> : null}
          {project.stack?.length ? <div className="chips">
            {project.stack.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div> : null}
          <div className="actions">
            <LinkButton
              href={project.liveUrl ?? null}
              label="Buka situs live"
              icon={<ExternalLink size={16} />}
            />
            <LinkButton
              href={project.repositoryVisibility === "public" ? project.repositoryUrl ?? null : null}
              label={project.repositoryVisibility === "private" ? "Repo privat" : "Repo GitHub"}
              icon={<FolderGit2 size={16} />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
function CommandPalette({
  close,
  actions,
}: {
  close: () => void;
  actions: { label: string; run: () => void; enabled?: boolean }[];
}) {
  const [q, setQ] = useState("");
  const [index, setIndex] = useState(0);
  const items = actions.filter((x) =>
    x.label.toLowerCase().includes(q.toLowerCase()),
  );
  useEffect(() => setIndex(0), [q]);
  return (
    <div
      className="modal-backdrop command-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className="command"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
      >
        <div className="command-search">
          <Search size={18} />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search commands…"
            aria-label="Search commands"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setIndex((i) => (i + 1) % Math.max(items.length, 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setIndex(
                  (i) => (i - 1 + items.length) % Math.max(items.length, 1),
                );
              }
              if (e.key === "Enter" && items[index]?.enabled !== false) {
                items[index].run();
                close();
              }
              if (e.key === "Escape") close();
            }}
          />
          <kbd>ESC</kbd>
        </div>
        <div className="command-list">
          {items.length ? (
            items.map((x, i) => (
              <button
                key={x.label}
                className={i === index ? "active" : ""}
                disabled={x.enabled === false}
                onMouseEnter={() => setIndex(i)}
                onClick={() => {
                  x.run();
                  close();
                }}
              >
                {x.label}
                <span>{x.enabled === false ? "Needs profile data" : "↵"}</span>
              </button>
            ))
          ) : (
            <div className="empty">No command found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
function DevTerminal() {
  const [input, setInput] = useState("");
  const [lines, setLines] = useState(["Portfolio terminal v1.0 — type “help”"]);
  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    const responses: Record<string, string> = {
      help: "Commands: about, projects, skills, capabilities, ai, experience, education, contact, whoami, status, stack, clear",
      about: profile.summary,
      projects: `${projects.length} proyek nyata dengan tautan live. Lihat bagian Projects.`,
      skills: capabilities.map((x) => x.name).join(" · "),
      capabilities: [...new Set(capabilities.map((x) => x.category))].join(
        " · ",
      ),
      ai: "Ask Dikriana assistant is available with a verified offline fallback.",
      experience: "IT Support Intern — Diskominfo Kota Sukabumi (Mar–May 2022)",
      education:
        "Active Informatics Engineering student; vocational background in Computer & Network Engineering.",
      contact:
        profile.email ??
        "Email has not been configured. TODO: USER_DATA_REQUIRED",
      whoami:
        profile.name === "Nama Anda"
          ? "Name pending — TODO: USER_DATA_REQUIRED"
          : profile.name,
      status: "Available for internship opportunities.",
      stack: "React · TypeScript · Vite · Node.js · Express · SQLite",
    };
    if (cmd === "clear") {
      setLines([]);
    } else
      setLines((v) => [
        ...v,
        `$ ${raw}`,
        responses[cmd] ?? `Command not found: ${cmd || "(empty)"}`,
      ]);
    setInput("");
  };
  return (
    <div className="terminal">
      <div className="terminal-top">
        <span />
        <span />
        <span />
        <b>
          <TerminalIcon size={14} /> developer terminal
        </b>
      </div>
      <div className="terminal-body" aria-live="polite">
        {lines.map((x, i) => (
          <div key={i}>{x}</div>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(input);
          }}
        >
          <label htmlFor="terminal-input">$</label>
          <input
            id="terminal-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            aria-label="Terminal command"
          />
        </form>
      </div>
    </div>
  );
}
export default function App() {
  const active = useActiveSection(nav.map((x) => x[0]));
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [selected, setSelected] = useState<Project | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState<
    "idle" | "sending" | "success" | "error" | "static"
  >("idle");
  const [captcha, setCaptcha] = useState("");
  const categories = ["All", ...new Set(publicProjects.map((p) => p.category))];
  const visible = useMemo(
    () =>
      publicProjects.filter(
        (p) =>
          (category === "All" || p.category === category) &&
          `${p.name} ${p.summary} ${(p.stack ?? []).join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [category, query],
  );
  useEffect(() => {
    const update = () =>
      setProgress(
        (scrollY / (document.documentElement.scrollHeight - innerHeight)) *
          100 || 0,
      );
    addEventListener("scroll", update, { passive: true });
    update();
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    addEventListener("keydown", key);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("keydown", key);
    };
  }, []);
  const copyEmail = async () => {
    if (!profile.email) return;
    await navigator.clipboard.writeText(profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const commands = [
    ...nav.map((x) => ({ label: x[1], run: () => scrollToId(x[0]) })),
    {
      label: "Download CV",
      run: () => profile.cvUrl && location.assign(profile.cvUrl),
      enabled: !!profile.cvUrl,
    },
    { label: "Salin Email", run: copyEmail, enabled: !!profile.email },
    { label: "Tanya Dikriana", run: () => setAssistantOpen(true) },
    {
      label: "Buka GitHub",
      run: () => socials.github && open(socials.github, "_blank", "noopener"),
      enabled: !!socials.github,
    },
  ];
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isStaticDeployment) {
      const form = new FormData(e.currentTarget);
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
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form);
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error();
      setFormState("success");
      e.currentTarget.reset();
    } catch {
      setFormState("error");
    }
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="progress" style={{ width: `${progress}%` }} />
      <header className="nav-shell">
        <a className="brand" href="#home" onClick={() => setMenu(false)}>
          <span>D</span>
          <b>{profile.name}</b>
        </a>
        <nav className={menu ? "open" : ""} aria-label="Navigasi utama">
          {nav.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? "active" : ""}
              onClick={() => setMenu(false)}
            >
              {label}
            </a>
          ))}
          <button className="command-trigger" onClick={() => setPalette(true)}>
            <Search size={15} /> Quick find <kbd>Ctrl K</kbd>
          </button>
        </nav>
        <button
          className="menu-button"
          onClick={() => setMenu((v) => !v)}
          aria-expanded={menu}
          aria-label="Toggle menu"
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main id="main">
        <section id="home" className="hero section">
          <div className="hero-copy">
            <div className="availability">
              <i />
              {profile.availability}
            </div>
            <p className="eyebrow">Dikriana, Sukabumi</p>
            <h1>
              Website dan automation yang membantu usaha kecil{" "}
              <span>tampil serius.</span>
            </h1>
            <p className="hero-lead">{profile.summary}</p>
            <div className="focus-row">
              {profile.focus.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <div className="actions">
              <button
                className="button primary"
                onClick={() => scrollToId("projects")}
              >
                Lihat proyek <ArrowRight size={17} />
              </button>
              <button
                className="button secondary"
                onClick={() => scrollToId("contact")}
              >
                Mulai proyek
              </button>
              <LinkButton
                href={profile.cvUrl}
                label={profile.cvUrl ? "Download CV" : "CV coming soon"}
                icon={<Download size={16} />}
              />
            </div>
            <div className="social-row">
              <LinkButton href={socials.github} label="GitHub" />
              <LinkButton href={`mailto:${profile.email}`} label="Email" />
            </div>
            <dl className="proof-strip">
              <div>
                <dt>1</dt>
                <dd>produk live yang dijual, Kedatangan</dd>
              </div>
              <div>
                <dt>10</dt>
                <dd>demo landing page UMKM Sukabumi</dd>
              </div>
              <div>
                <dt>6</dt>
                <dd>tema undangan digital</dd>
              </div>
            </dl>
          </div>
          <figure className="hero-figure">
            <img
              src="projects/kedatangan.jpg"
              alt="Enam tema undangan digital Kedatangan"
              width={900}
              height={900}
              fetchPriority="high"
            />
            <figcaption>
              Kedatangan, undangan digital yang sudah live di{" "}
              <a href="https://kedatangan.my.id/" target="_blank" rel="noopener noreferrer">
                kedatangan.my.id
              </a>
            </figcaption>
          </figure>
        </section>
        <section id="about" className="section split">
          <div>
            <p className="eyebrow">01 / Tentang</p>
            <h2>Dari IT Support, sekarang membangun produk yang dipakai orang.</h2>
          </div>
          <div>
            <p className="lead">
              Saya mahasiswa Teknik Informatika semester 7 di Universitas
              Muhammadiyah Sukabumi, dengan fondasi Teknik Komputer dan
              Jaringan serta pengalaman magang IT Support di Diskominfo Kota
              Sukabumi. Cara kerja itu kebawa sampai sekarang: pahami masalah,
              isolasi penyebabnya, lalu komunikasikan solusi dengan jelas.
            </p>
            <div className="principles">
              <span>Bukti, bukan klaim</span>
              <span>Demo dulu, baru bayar</span>
              <span>Harga jelas di awal</span>
            </div>
          </div>
        </section>
        <section id="layanan" className="section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">02 / Layanan</p>
              <h2>Yang bisa saya kerjakan untuk usaha kamu.</h2>
            </div>
            <p>
              Harga final dibahas setelah kebutuhan jelas. Untuk UMKM, demo
              atau draf dibuat dulu supaya kamu tidak membeli janji.
            </p>
          </div>
          <div className="service-list">
            {services.map((service, index) => (
              <article className="service-row" key={service.title}>
                <span className="service-number">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>
                <ul>
                  {service.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
        <section id="projects" className="section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">03 / Proyek</p>
              <h2>Karya yang sudah live, silakan dibuka.</h2>
            </div>
            <p>
              Proyek yang sudah live dan bisa dibuka langsung. Demo untuk UMKM
              diberi label contoh dengan jelas, bukan diklaim sebagai klien.
            </p>
          </div>
          <div className="filters">
            <label className="search">
              <Search size={17} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari proyek"
              />
            </label>
            <div className="filter-tabs" aria-label="Filter category">
              {categories.map((x) => (
                <button
                  key={x}
                  className={category === x ? "active" : ""}
                  onClick={() => setCategory(x)}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
          {visible.length ? (
            <div className="project-grid">
              {visible.map((p) => (
                <ProjectCard key={p.id} project={p} onOpen={setSelected} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search />
              <h3>Tidak ada proyek yang cocok.</h3>
              <p>Coba kata kunci atau kategori lain.</p>
              {publicProjects.length > 0 && (
                <button
                  onClick={() => {
                    setQuery("");
                    setCategory("All");
                  }}
                >
                  Reset filters
                </button>
              )}
            </div>
          )}
        </section>
        <section id="experience" className="section">
          <p className="eyebrow">04 / Pengalaman</p>
          <h2>Fondasi praktisnya dibangun di sini.</h2>
          <div className="timeline">
            {experience.map((x) => (
              <article key={x.role}>
                <div className="timeline-marker">
                  <BriefcaseBusiness />
                </div>
                <div>
                  <span>{x.period}</span>
                  <h3>{x.role}</h3>
                  <h4>{x.organization}</h4>
                  <ul>
                    {x.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
        <CapabilityExplorer />
        <section id="education" className="section">
          <p className="eyebrow">06 / Pendidikan dan Sertifikasi</p>
          <h2>Belajar formal, akar teknisnya jelas.</h2>
          <div className="education-grid">
            {education.map((x) => (
              <article key={x.program}>
                <GraduationCap />
                <small>{x.period}</small>
                <h3>{x.program}</h3>
                <p>{x.institution}</p>
              </article>
            ))}
            {certifications.map((x) => (
              <article className="cert" key={x.name}>
                <Check />
                <small>{x.period}</small>
                <h3>{x.name}</h3>
                <p>{x.issuer} · {x.status}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="proses" className="section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">07 / Alur Kerja</p>
              <h2>Demo dulu, keputusan tetap di tangan kamu.</h2>
            </div>
            <p>
              Alur yang sama dipakai untuk landing page, chatbot, undangan,
              dan video. Tidak ada biaya yang muncul diam-diam.
            </p>
          </div>
          <ol className="process-list">
            {processSteps.map(([title, description], index) => (
              <li key={title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
          <div className="faq-list">
            {faqs.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="section terminal-section">
          <div>
            <p className="eyebrow">Easter egg</p>
            <h2>Terminal kecil untuk yang penasaran.</h2>
            <p>
              Ketik <code>help</code> untuk mulai. Bagian ini pelengkap saja,
              semua hal penting ada di atas.
            </p>
          </div>
          <DevTerminal />
        </section>
        <section id="contact" className="section contact">
          <div>
            <p className="eyebrow">08 / Kontak</p>
            <h2>Ceritakan kebutuhan usaha atau tim kamu.</h2>
            <p className="lead">
              Untuk proyek freelance, internship, atau sekadar tanya dulu.
              Balasan datang dari saya sendiri, bukan bot.
            </p>
            <button
              className="copy-email"
              disabled={!profile.email}
              onClick={copyEmail}
            >
              <Copy size={17} />
              {copied ? "Tersalin" : (profile.email ?? "Email belum diisi")}
            </button>
          </div>
          <form onSubmit={submit}>
            <div className="field-row">
              <label>
                Nama
                <input
                  name="name"
                  required
                  maxLength={80}
                  autoComplete="name"
                />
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
              Company website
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
              <Send size={16} />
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
          <span>D</span>
          <b>{profile.name}</b>
        </a>
        <p>Sukabumi, Indonesia. Website, automation, dan konten untuk usaha kecil.</p>
        <span>© {new Date().getFullYear()} Dikriana</span>
      </footer>
      {palette && (
        <CommandPalette close={() => setPalette(false)} actions={commands} />
      )}{" "}
      {selected && (
        <ProjectModal project={selected} onClose={() => setSelected(null)} />
      )}
      <PortfolioAssistant open={assistantOpen} setOpen={setAssistantOpen} />
    </>
  );
}
