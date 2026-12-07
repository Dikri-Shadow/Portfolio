import { useEffect, useRef, useState } from "react";
import { profile, socials } from "../data/portfolio";
import { projects } from "../data/projects";
import { experience } from "../data/experience";
import { education } from "../data/education";
import { certifications } from "../data/certifications";
import { CrawlerCanvas } from "./CrawlerCanvas";
import { splitWords, tabFromSection, type ArticleTab } from "../lib/redesignLogic";

type TabId = ArticleTab;

const tabs: { id: TabId; label: string }[] = [
  { id: "artikel", label: "Artikel" },
  { id: "pengalaman", label: "Pengalaman" },
  { id: "pendidikan", label: "Pendidikan" },
];

/** Teks dipecah per kata untuk crawler, salinan utuh untuk screen reader. */
function SplitWords({ text }: { text: string }) {
  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {splitWords(text).map((word, i) => (
          <span key={i}>
            <span data-word>{word}</span>{" "}
          </span>
        ))}
      </span>
    </>
  );
}

export function ArticleSection({ effectsOn }: { effectsOn: boolean }) {
  const [tab, setTab] = useState<TabId>("artikel");
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const open = (e: Event) => {
      const next = tabFromSection((e as CustomEvent<string>).detail);
      if (next) setTab(next);
    };
    addEventListener("open-article-tab", open);
    return () => removeEventListener("open-article-tab", open);
  }, []);

  return (
    <section id="artikel" className="article-section" aria-labelledby="article-title">
      <div className="article-chrome">
        <p className="article-wordmark">
          DIKRI<span>OPEDIA</span>
        </p>
        <p className="article-chrome-links">
          <a href={socials.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <span aria-hidden="true">·</span>
          <a href={profile.cvUrl}>Unduh CV</a>
          <span aria-hidden="true">·</span>
          <a href="#contact">Kontak</a>
        </p>
      </div>

      <div className="article-head">
        <h2 id="article-title">Dikriana</h2>
        <p className="article-count">{projects.length} proyek tercatat</p>
      </div>

      <div className="article-tabs" role="tablist" aria-label="Isi artikel">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            className={tab === t.id ? "active" : ""}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => {
              const i = tabs.findIndex((x) => x.id === t.id);
              let next: number | null = null;
              if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
              if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
              if (e.key === "Home") next = 0;
              if (e.key === "End") next = tabs.length - 1;
              if (next !== null) {
                e.preventDefault();
                setTab(tabs[next].id);
                document.getElementById(`tab-${tabs[next].id}`)?.focus();
              }
            }}
          >
            {t.label}
          </button>
        ))}
        <span className="article-tabs-note" aria-hidden="true">
          Baca · Riwayat
        </span>
      </div>

      <div className="article-body" ref={bodyRef}>
        {effectsOn && <CrawlerCanvas containerRef={bodyRef} cacheKey={tab} />}

        <div
          role="tabpanel"
          id="panel-artikel"
          aria-labelledby="tab-artikel"
          tabIndex={0}
          hidden={tab !== "artikel"}
        >
          <p className="article-lead">
            <SplitWords text="Dikriana adalah mahasiswa Teknik Informatika semester 7 di Universitas Muhammadiyah Sukabumi, dengan fondasi Teknik Komputer dan Jaringan serta pengalaman magang IT Support di Diskominfo Kota Sukabumi." />
          </p>
          <p>
            <SplitWords text="Cara kerja dari masa IT Support itu kebawa sampai sekarang: pahami masalahnya, isolasi penyebabnya, lalu komunikasikan solusinya dengan jelas. Halaman ini mendokumentasikan proyek yang ia bangun, dari undangan digital Kedatangan yang sudah live, demo landing page dan chatbot untuk usaha lokal, sampai SundaLang, bahasa pemrograman berbahasa Sunda loma." />
          </p>
          <p>
            <SplitWords text="Prinsip yang dipakai di semua proyeknya sederhana. Bukti, bukan klaim. Demo diberi label contoh yang jujur, bukan diklaim sebagai klien. Angka yang ditampilkan nyata: satu produk live, sepuluh demo usaha lokal, enam tema undangan. Prosesnya dicatat supaya bisa diperiksa ulang." />
          </p>
          <p>
            <SplitWords text="Saat ini ia terbuka untuk kesempatan internship, kolaborasi belajar, atau diskusi soal proyek di halaman ini. Makhluk berkaki delapan yang merayap di atas teks ini adalah penanda bacanya. Ia mengikuti garis baca saat halaman digulir, dan mengejar sentuhan atau kursor yang lewat." />
          </p>
          <aside className="article-infobox" aria-label="Ringkas">
            <h3>Ringkas</h3>
            <dl>
              <div>
                <dt>Domisili</dt>
                <dd>{profile.location}</dd>
              </div>
              <div>
                <dt>Kampus</dt>
                <dd>{profile.campus}</dd>
              </div>
              <div>
                <dt>Fokus</dt>
                <dd>{profile.focus.join(", ")}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{profile.availability}</dd>
              </div>
            </dl>
          </aside>
        </div>

        <div
          role="tabpanel"
          id="panel-pengalaman"
          aria-labelledby="tab-pengalaman"
          tabIndex={0}
          hidden={tab !== "pengalaman"}
        >
          {experience.map((x) => (
            <article className="article-entry" key={x.role}>
              <p className="article-period">{x.period}</p>
              <h3>{x.role}</h3>
              <p className="article-org">{x.organization}</p>
              <ul>
                {x.items.map((item) => (
                  <li key={item}>
                    <SplitWords text={item} />
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div
          role="tabpanel"
          id="panel-pendidikan"
          aria-labelledby="tab-pendidikan"
          tabIndex={0}
          hidden={tab !== "pendidikan"}
        >
          {education.map((x) => (
            <article className="article-entry" key={x.program}>
              <p className="article-period">{x.period}</p>
              <h3>{x.program}</h3>
              <p className="article-org">{x.institution}</p>
            </article>
          ))}
          {certifications.map((x) => (
            <article className="article-entry" key={x.name}>
              <p className="article-period">{x.period}</p>
              <h3>{x.name}</h3>
              <p className="article-org">
                {x.issuer} · {x.status}
              </p>
            </article>
          ))}
          <p>
            <SplitWords text="Sertifikasi KKNI Level II Teknik Komputer dan Jaringan dari BNSP diterbitkan pada 2023 dan berlaku sampai 2026. Akar teknisnya di jaringan dan perangkat keras, lalu berkembang ke pengembangan web dan otomasi." />
          </p>
        </div>

        <div className="further-reading">
          <h3>Bacaan lanjutan</h3>
          <ol>
            <li>
              <a href={socials.github} target="_blank" rel="noopener noreferrer">
                Profil GitHub Dikri-Shadow
              </a>
            </li>
            <li>
              <a href={profile.cvUrl}>CV Dikriana, PDF satu halaman</a>
            </li>
            {projects
              .filter((p) => p.liveUrl)
              .map((p) => (
                <li key={p.id}>
                  <a href={p.liveUrl!} target="_blank" rel="noopener noreferrer">
                    {p.name}, situs live
                  </a>
                </li>
              ))}
            <li>
              <a
                href="https://github.com/Dikri-Shadow/SundaLang"
                target="_blank"
                rel="noopener noreferrer"
              >
                SundaLang, repo publik
              </a>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
