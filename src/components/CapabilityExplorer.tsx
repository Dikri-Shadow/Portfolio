import { useState } from "react";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import { capabilities, capabilityCategories } from "../data/capabilities";
import type { Capability } from "../types/capability";
import { useDialog } from "../hooks/useDialog";

export function CapabilityExplorer() {
  const [filter, setFilter] =
    useState<(typeof capabilityCategories)[number]>("Semua");
  const [selected, setSelected] = useState<Capability | null>(null);
  const visible = capabilities.filter(
    (c) => filter === "Semua" || c.category === filter,
  );
  return (
    <section id="capabilities" className="section capability-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">03 / Kemampuan</p>
          <h2>Bukti kerja, bukan persentase.</h2>
        </div>
        <p>
          Bukan sekadar daftar teknologi. Setiap kemampuan di bawah terhubung
          ke proyek atau pengalaman yang bisa diperiksa.
        </p>
      </div>
      <div className="filter-tabs" aria-label="Saring kemampuan">
        {capabilityCategories.map((c) => (
          <button
            key={c}
            className={filter === c ? "active" : ""}
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="capability-grid">
        {visible.map((c) => (
          <button
            className="capability-card"
            key={c.id}
            onClick={() => setSelected(c)}
          >
            <span className={`level ${c.status}`}>{c.level}</span>
            <small>{c.category}</small>
            <h3>{c.name}</h3>
            <p>{c.summary}</p>
            <span className="text-link">
              Lihat bukti <ArrowRight size={15} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
      {selected && (
        <CapabilityDetail item={selected} close={() => setSelected(null)} />
      )}
    </section>
  );
}

function CapabilityDetail({
  item,
  close,
}: {
  item: Capability;
  close: () => void;
}) {
  const dialog = useDialog(close);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className="modal capability-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="capability-title"
        tabIndex={-1}
        ref={dialog}
      >
        <button
          className="icon-button close"
          onClick={close}
          aria-label="Tutup detail kemampuan"
        >
          <X aria-hidden="true" />
        </button>
        <div className="modal-content">
          <p className="eyebrow">{item.category}</p>
          <h2 id="capability-title">{item.name}</h2>
          <span className={`level ${item.status}`}>{item.level}</span>
          <p className="lead">{item.summary}</p>
          <h3>Bukti</h3>
          <ul className="evidence-list">
            {item.evidence.map((x) => (
              <li key={x}>
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>{x}</span>
              </li>
            ))}
          </ul>
          {item.relatedExperience.length > 0 && (
            <>
              <h3>Pengalaman terkait</h3>
              {item.relatedExperience.map((x) => (
                <p className="evidence-source" key={x}>
                  {x}
                </p>
              ))}
            </>
          )}
          {item.relatedProjects.length > 0 && (
            <>
              <h3>Dipakai di</h3>
              {item.relatedProjects.map((x) => (
                <p className="evidence-source" key={x}>
                  {x}
                </p>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
