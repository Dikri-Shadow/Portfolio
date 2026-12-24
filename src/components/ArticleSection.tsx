import { useEffect, useRef, useState } from "react";
import { profile, socials } from "../data/portfolio";
import { projects } from "../data/projects";
import { experience } from "../data/experience";
import { education } from "../data/education";
import { certifications } from "../data/certifications";
import { splitWords, tabFromSection, type ArticleTab } from "../lib/redesignLogic";

type TabId = ArticleTab;

const tabs: { id: TabId; label: string }[] = [
  { id: "artikel", label: "Tentang" },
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

export function ArticleSection() {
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
        <p className="article-count">{projects.length} karya tercatat</p>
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
          Kenalan dulu
        </span>
      </div>

      <div className="article-body" ref={bodyRef}>

        <div
          role="tabpanel"
          id="panel-artikel"
          aria-labelledby="tab-artikel"
          tabIndex={0}
          hidden={tab !== "artikel"}
        >
          <p className="article-lead">
            <SplitWords text="Halo, saya Dikriana, mahasiswa Teknik Informatika semester 7 di Universitas Muhammadiyah Sukabumi. Akar saya di Teknik Komputer dan Jaringan, sempat magang IT Support di Diskominfo Kota Sukabumi, dan dari situ saya belajar satu hal: masalah apa pun bisa diurai kalau sabar menelusuri penyebabnya." />
          </p>
          <p>
            <SplitWords text="Kebiasaan itu kebawa ke semua yang saya bangun, dan jumlahnya ternyata sudah lumayan banyak. Kedatangan dan SETORG yang sudah live. Sistem orkestra yang mengoordinasikan puluhan agen AI. Berdua, aplikasi chat dan video call yang saya buat sendiri. Platform data tender, browser desktop Rust, bahasa pemrograman berbahasa Sunda, sampai demo website usaha lokal yang saya buat duluan supaya pemiliknya bisa melihat hasil, bukan cuma membayangkan." />
          </p>
          <p>
            <SplitWords text="Prinsip saya sederhana: bukti, bukan klaim. Demo diberi label contoh yang jujur, bukan diklaim sebagai klien. Angka di halaman ini nyata dan bisa diperiksa. Kalau sesuatu belum selesai, saya tulis belum selesai. Karya yang dipamerkan di sini memang belum besar, tapi semuanya sungguhan dan bisa kamu buka sendiri." />
          </p>
          <p>
            <SplitWords text="Oh iya, kelabang yang merayap di halaman ini bukan hiasan tempelan. Ia digambar prosedural, 21 pasang kaki dengan sendi berlimit, muncul sesudah mantra di pembuka aktif, dan huruf yang ia injak berubah jadi ASCII. Itu eksperimen favorit saya di halaman ini, jadi jangan kaget kalau ia mengejar kursor atau sentuhanmu." />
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
                <dt>Isi halaman</dt>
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
