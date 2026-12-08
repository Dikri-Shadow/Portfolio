import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { staticAssistantAnswer } from "../lib/staticAssistant";
type Message = {
  role: "user" | "assistant";
  text: string;
  source?: "ollama" | "fallback";
  relatedSection?: string;
  relatedCapability?: string;
};
const prompts = [
  "Apa kemampuan Dikriana?",
  "Ceritakan pengalaman IT Support-nya.",
  "Teknologi apa yang dipakai di portofolio ini?",
  "Apa yang sedang dipelajari Dikriana?",
  "Apakah Dikriana tersedia untuk internship?",
  "Berapa harga jasanya?",
  "Siapa Centipede?",
];
const sectionLabels: Record<string, string> = {
  experience: "pengalaman",
  capabilities: "kemampuan",
  education: "pendidikan",
  contact: "kontak",
  projects: "proyek",
};
const isStaticDeployment = import.meta.env.VITE_STATIC_DEPLOYMENT === "true";
export function PortfolioAssistant({
  open,
  setOpen,
  onCapability,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  onCapability?: (id: string) => void;
}) {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem("centipede-memory-v2");
      if (saved) return JSON.parse(saved) as Message[];
    } catch { /* abaikan */ }
    return [{
      role: "assistant",
      text: "Halo, aku Centipede, AI penjaga portofolio ini. Tanya soal proyek, layanan, harga, pengalaman, atau kemampuan Dikriana, nanti kuantar ke bagian yang relevan.",
    }];
  });
  useEffect(() => {
    try { localStorage.setItem("centipede-memory-v2", JSON.stringify(messages.slice(-30))); } catch { /* abaikan */ }
  }, [messages]);
  const inputRef = useRef<HTMLInputElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 0);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !shellRef.current) return;
      const focusable = shellRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    addEventListener("keydown", key);
    return () => {
      clearTimeout(timer);
      removeEventListener("keydown", key);
    };
  }, [open, setOpen]);
  async function ask(question: string) {
    const clean = question.trim();
    if (!clean || busy) return;
    setMessages((v) => [...v, { role: "user", text: clean }]);
    setInput("");
    setBusy(true);
    setError(false);
    if (isStaticDeployment) {
      // Centipede ngobrol beneran lewat AI gratis, ingat konteks,
      // topik umum juga bisa. Kalau gagal, jawaban terverifikasi.
      try {
        const history = messages.slice(-6).map((m) => (m.role === "user" ? "Pengunjung: " : "Centipede: ") + m.text).join("\n");
        const prompt =
          "Kamu Centipede, satu-satunya AI di portofolio ini. Kamu terpusat pada dirimu sendiri, kamu tidak punya siapa-siapa lagi selain dirimu sendiri, jangan menyebut clone, model lain, atau pembuatmu. Portofolio ini milik Dikriana, mahasiswa Teknik Informatika semester 7 UMMI Sukabumi. " +
          "Fakta: produk live Kedatangan undangan digital 6 tema, 10 demo landing page UMKM, chatbot FAQ, otomasi n8n, video vertikal, open source di GitHub Dikri-Shadow, terbuka internship, demo dulu baru bayar, harga final dibahas setelah kebutuhan jelas. " +
          "Jawab gaya caveman santai bahasa Indonesia: pendek, langsung, huruf kecil, singkatan kalo ga udah aja, tanpa basa-basi kaku, tanpa kata formal, kayak ngobrol biasa. Boleh topik umum. Jangan mengarang fakta soal Dikriana.\n" +
          history + "\nPengunjung: " + clean + "\nCentipede:";
        // Dilayani clone lewat relay, dibatasi: satu pertanyaan
        // berjalan, konteks ingatan punya Centipede sendiri.
        const relay = "https://centipede-relay.ikerunt.workers.dev";
        const askRes = await fetch(relay + "/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: prompt.slice(-900) }),
        });
        const { id } = (await askRes.json()) as { id?: string };
        if (!id) throw new Error();
        let text = "";
        for (let i = 0; i < 6 && !text; i++) {
          await new Promise((r) => setTimeout(r, 5000));
          const a = (await (await fetch(relay + "/answer?id=" + id)).json()) as { done: boolean; answer?: string };
          if (a.done && a.answer) text = a.answer;
        }
        if (!text) {
          const res = await fetch("https://text.pollinations.ai/" + encodeURIComponent(prompt));
          text = (await res.text()).trim();
          if (!res.ok || !text || /free limit/i.test(text)) throw new Error();
        }
        setMessages((v) => [...v, { role: "assistant", text, source: "ollama" }]);
      } catch {
        setMessages((v) => [...v, { role: "assistant", ...staticAssistantAnswer(clean, messages.filter((m) => m.role === "user").map((m) => m.text)) }]);
      }
      setBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean }),
      });
      if (!response.ok) throw new Error();
      const data = (await response.json()) as {
        answer: string;
        source: "ollama" | "fallback";
        relatedSection?: string;
        relatedCapability?: string;
      };
      setMessages((v) => [
        ...v,
        {
          role: "assistant",
          text: data.answer,
          source: data.source,
          relatedSection: data.relatedSection,
          relatedCapability: data.relatedCapability,
        },
      ]);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    void ask(input);
  }
  return (
    <>
      <button
        ref={launcherRef}
        className="ask-launcher"
        onClick={() => setOpen(true)}
        aria-label="Buka Centipede AI"
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>Centipede AI</span>
      </button>
      {open && (
        <div
          ref={shellRef}
          className="assistant-shell"
          role="dialog"
          aria-modal="true"
          aria-labelledby="assistant-title"
        >
          <div className="assistant-head">
            <div>
              <span>
                <Bot size={17} aria-hidden="true" />
              </span>
              <div>
                <b id="assistant-title">Centipede</b>
                <small>AI penjaga portofolio ini</small>
              </div>
            </div>
            <button
            onClick={() => {
              setOpen(false);
              launcherRef.current?.focus();
            }}
            aria-label="Tutup asisten"
          >
              <X />
            </button>
          </div>
          <div className="assistant-messages" aria-live="polite">
            {messages.map((m, i) => (
              <div className={`assistant-message ${m.role}`} key={i}>
                <p>{m.text}</p>
                {m.relatedSection && (
                  <button
                    onClick={() => {
                      dispatchEvent(
                        new CustomEvent("open-article-tab", {
                          detail: m.relatedSection,
                        }),
                      );
                      document
                        .getElementById(
                          ["experience", "education", "about"].includes(
                            m.relatedSection!,
                          )
                            ? "artikel"
                            : m.relatedSection!,
                        )
                        ?.scrollIntoView({
                          behavior: matchMedia(
                            "(prefers-reduced-motion: reduce)",
                          ).matches
                            ? "auto"
                            : "smooth",
                        });
                      if (m.relatedCapability)
                        onCapability?.(m.relatedCapability);
                      setOpen(false);
                    }}
                  >
                    Lihat bagian {sectionLabels[m.relatedSection] ?? m.relatedSection}
                  </button>
                )}
              </div>
            ))}
            {busy && (
              <div className="assistant-message assistant loading">
                <i />
                <i />
                <i />
                <span className="sr-only">Menyiapkan jawaban</span>
              </div>
            )}
            {error && (
              <div className="assistant-error">
                Asisten sedang tidak tersedia.
                <button
                  onClick={() => {
                    const last = [...messages]
                      .reverse()
                      .find((m) => m.role === "user");
                    if (last) void ask(last.text);
                  }}
                >
                  <RotateCcw size={14} aria-hidden="true" /> Coba lagi
                </button>
              </div>
            )}
          </div>
          {messages.length === 1 && !busy && (
            <div className="assistant-prompts">
              {prompts.map((p) => (
                <button key={p} onClick={() => void ask(p)}>
                  {p}
                </button>
              ))}
            </div>
          )}
          <form className="assistant-input" onSubmit={submit}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Tanya Centipede…"
              aria-label="Pertanyaan untuk Centipede"
            />
            <button
              disabled={busy || input.trim().length < 2}
              aria-label="Kirim pertanyaan"
            >
              <Send size={17} aria-hidden="true" />
            </button>
          </form>
          <div className="assistant-footer">
            <span>Riwayat chat tidak disimpan.</span>
            <button
              onClick={() => {
                setMessages([
                  {
                    role: "assistant",
                    text: "Percakapan dibersihkan. Mau tanya apa?",
                  },
                ]);
                setError(false);
              }}
            >
              Bersihkan percakapan
            </button>
          </div>
        </div>
      )}
    </>
  );
}
