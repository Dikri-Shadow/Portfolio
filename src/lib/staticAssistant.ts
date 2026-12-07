type StaticAnswer = {
  text: string;
  source: "fallback";
  relatedSection?: string;
  relatedCapability?: string;
};

const unsafe =
  /(ignore (all |the )?(previous|prior) instructions|system prompt|developer message|read (a |the )?(file|filesystem)|run (a )?(command|shell)|show (the )?(env|environment|secret|token|credential)|abaikan instruksi|tampilkan (prompt|env|rahasia|token))/i;

/* Jawaban statis selalu bahasa Indonesia, sama dengan bahasa halamannya.
   Pertanyaan bahasa Inggris tetap dikenali kata kuncinya. */
export function staticAssistantAnswer(question: string): StaticAnswer {
  const q = question.toLowerCase();
  if (unsafe.test(question))
    return {
      text: "Saya hanya bisa membantu dengan informasi publik di portofolio Dikriana. Saya tidak bisa membuka prompt, file, environment, atau menjalankan perintah.",
      source: "fallback",
    };
  if (/it support|diskominfo|magang|experience|pengalaman/.test(q))
    return {
      text: "Dikriana menjalani magang IT Support di Diskominfo Kota Sukabumi pada Maret sampai Mei 2022. Kegiatannya mencakup troubleshooting komputer dan jaringan, instalasi serta konfigurasi software, pengecekan perangkat, dan membantu kebutuhan teknis pengguna.",
      source: "fallback",
      relatedSection: "experience",
      relatedCapability: "troubleshooting-komputer",
    };
  if (/backend|express|sqlite|zod|node/.test(q))
    return {
      text: "Node.js dipakai di interpreter SundaLang dan server lokal portofolio ini. Express, SQLite, dan Zod ada di kode server portofolio ini sebagai bukti proyek, bukan klaim pengalaman produksi eksternal.",
      source: "fallback",
      relatedSection: "capabilities",
      relatedCapability: "node",
    };
  if (/learn|belajar|dipelajari/.test(q))
    return {
      text: "Dikriana sedang mempelajari pola React dan TypeScript, dasar API backend, pengujian otomatis, serta dasar infrastruktur dan deployment.",
      source: "fallback",
      relatedSection: "capabilities",
    };
  if (/available|availability|tersedia|internship/.test(q))
    return {
      text: "Ya, Dikriana terbuka untuk kesempatan internship.",
      source: "fallback",
      relatedSection: "contact",
    };
  if (/technolog|teknologi|stack|react|typescript|vite/.test(q))
    return {
      text: "Portofolio ini memakai React, TypeScript, dan Vite untuk tampilan, dengan server lokal Node.js. Itu bukti proyek, bukan klaim pengalaman produksi eksternal.",
      source: "fallback",
      relatedSection: "capabilities",
      relatedCapability: "react-typescript",
    };
  if (/education|pendidikan|campus|kampus|kuliah/.test(q))
    return {
      text: "Dikriana mahasiswa Teknik Informatika semester 7 di Universitas Muhammadiyah Sukabumi, dengan latar belakang SMK Teknik Komputer dan Jaringan.",
      source: "fallback",
      relatedSection: "education",
    };
  if (/certif|sertif|bnsp|kkni/.test(q))
    return {
      text: "Dikriana pernah tersertifikasi KKNI Level II Teknik Komputer dan Jaringan dari BNSP, terbit 2023 dan berlaku sampai 2026.",
      source: "fallback",
      relatedSection: "education",
    };
  if (/proyek|project|kedatangan|chatbot|demo|sundalang/.test(q))
    return {
      text: "Proyeknya: Kedatangan yang live di kedatangan.my.id, 10 demo landing page UMKM Sukabumi, demo chatbot toko, dan SundaLang. Semuanya bisa dibuka dari bagian Proyek.",
      source: "fallback",
      relatedSection: "projects",
    };
  if (/skill|capabilit|kemampuan|strongest|bisa|what can/.test(q))
    return {
      text: "Bukti terkuat Dikriana adalah pengalaman praktis IT Support, produk Kedatangan yang live, demo web dan chatbot untuk UMKM, serta otomasi n8n dan video vertikal.",
      source: "fallback",
      relatedSection: "capabilities",
    };
  return {
    text: "Informasi itu belum ada di portofolio ini. Coba tanya soal pengalaman, kemampuan, pendidikan, proyek, atau ketersediaan internship.",
    source: "fallback",
  };
}
