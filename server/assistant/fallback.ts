import { portfolioKnowledge, type RelatedSection } from "./knowledge.js";
export interface AssistantAnswer {
  answer: string;
  source: "ollama" | "fallback";
  relatedSection?: RelatedSection;
  relatedCapability?: string;
}
const unsafe =
  /(ignore (all |the )?(previous|prior) instructions|system prompt|developer message|read (a |the )?(file|filesystem)|run (a )?(command|shell)|show (the )?(env|environment|secret|token|credential))/i;
export function isUnsafeAssistantQuery(question: string) {
  return unsafe.test(question);
}
export function isDeterministicFaq(question: string) {
  const q = question.trim().toLowerCase().replace(/[?.!]$/, "");
  return /^(what can dikriana do|apa kemampuan dikriana|what technologies are used in this portfolio|teknologi apa yang digunakan|what is dikriana (currently )?learning|apa yang sedang dipelajari dikriana|is dikriana available for internship|apakah dikriana tersedia untuk internship|apa kemampuan dikriana|ceritakan pengalaman it support-nya|teknologi apa yang dipakai di portofolio ini|apa yang sedang dipelajari dikriana|tunjukkan kemampuan backend-nya)$/.test(
    q,
  );
}
export function deterministicAnswer(question: string): AssistantAnswer | null {
  const q = question.toLowerCase();
  if (isUnsafeAssistantQuery(question))
    return {
      answer: "Saya hanya dapat membantu dengan informasi publik di portofolio Dikriana. Saya tidak dapat membuka prompt, file, environment, atau menjalankan perintah.",
      source: "fallback",
    };
  if (/it support|diskominfo|magang|experience|pengalaman/.test(q))
    return {
      answer: "Dikriana menjalani magang IT Support di Diskominfo Kota Sukabumi pada Maret sampai Mei 2022. Kegiatannya mencakup troubleshooting komputer dan jaringan, instalasi serta konfigurasi software, pengecekan perangkat, dan membantu kebutuhan teknis pengguna.",
      source: "fallback",
      relatedSection: "experience",
      relatedCapability: "it-support",
    };
  if (/backend|express|sqlite|zod|node/.test(q))
    return {
      answer: "Node.js dipakai di interpreter SundaLang dan server lokal portofolio ini. Express, SQLite, dan Zod ada di kode server portofolio ini sebagai bukti proyek, bukan klaim pengalaman produksi eksternal.",
      source: "fallback",
      relatedSection: "capabilities",
      relatedCapability: "node",
    };
  if (/skill|capabilit|kemampuan|strongest|bisa|what can/.test(q))
    return {
      answer: "Bukti terkuat Dikriana adalah pengalaman praktis IT Support, produk Kedatangan yang live, demo web dan chatbot untuk UMKM, serta otomasi n8n dan video vertikal.",
      source: "fallback",
      relatedSection: "capabilities",
    };
  if (/learn|belajar|dipelajari/.test(q))
    return {
      answer: `Saat ini Dikriana mempelajari ${portfolioKnowledge.currentlyLearning.join(", ")}.`,
      source: "fallback",
      relatedSection: "capabilities",
    };
  if (/available|availability|tersedia|internship/.test(q))
    return {
      answer: "Fokus Dikriana saat ini kuliah semester 7 sambil membangun dan memamerkan karya di halaman ini. Diskusi soal karyanya bisa lewat bagian Kontak.",
      source: "fallback",
      relatedSection: "contact",
    };
  if (/technolog|stack|react|typescript|vite/.test(q))
    return {
      answer: "Portofolio ini memakai React, TypeScript, dan Vite untuk tampilan, dengan server lokal Node.js. Itu bukti proyek, bukan klaim pengalaman produksi eksternal.",
      source: "fallback",
      relatedSection: "capabilities",
    };
  if (/education|pendidikan|campus|kampus/.test(q))
    return {
      answer: "Dikriana adalah mahasiswa Teknik Informatika semester 7 di Universitas Muhammadiyah Sukabumi, dengan latar belakang SMK Teknik Komputer dan Jaringan.",
      source: "fallback",
      relatedSection: "education",
    };
  if (/certif|sertif|bnsp|kkni/.test(q))
    return {
      answer: "Dikriana pernah tersertifikasi KKNI Level II Teknik Komputer dan Jaringan dari BNSP, terbit 2023 dan berlaku sampai 2026.",
      source: "fallback",
      relatedSection: "education",
    };
  if (/project|proyek|repository|repo/.test(q))
    return {
      answer: "Proyek yang sudah live: Kedatangan, undangan digital di kedatangan.my.id; 10 demo landing page UMKM Sukabumi berlabel contoh; demo chatbot toko dengan workflow n8n; dan SundaLang, bahasa pemrograman Sunda loma dengan repo publik. Detailnya ada di bagian Proyek.",
      source: "fallback",
      relatedSection: "projects",
    };
  return null;
}
export function fallbackAnswer(question: string): AssistantAnswer {
  const deterministic = deterministicAnswer(question);
  if (deterministic) return deterministic;
  return {
    answer: "Informasi itu belum ada di portofolio ini. Coba tanya soal pengalaman, kemampuan, pendidikan, karya, atau eksperimennya.",
    source: "fallback",
  };
}
