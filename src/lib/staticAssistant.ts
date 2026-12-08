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
export function staticAssistantAnswer(question: string, history: string[] = []): StaticAnswer {
  const prev = history.join(" ").toLowerCase();
  const q = question.toLowerCase();
  if (unsafe.test(question))
    return {
      text: "Saya hanya bisa membantu dengan informasi publik di portofolio Dikriana. Saya tidak bisa membuka prompt, file, environment, atau menjalankan perintah.",
      source: "fallback",
    };

  if (/^(halo|hai|hei|hello|hi|pagi|siang|malam)\b/.test(q))
    return { text: "Halo, aku Centipede, AI penjaga portofolio ini. Aku bisa menjelaskan proyek, layanan, kemampuan, dan pengalaman Dikriana, lalu mengantarmu ke bagian yang relevan. Mau mulai dari mana?", source: "fallback" };
  if (/centipede|kelabang|mantra|lingkaran/.test(q))
    return { text: "Aku Centipede, AI di portofolio ini, dinamai dari kelabang scolopendra yang berjalan di halaman ini. Lingkaran mantra di pembuka digambar mengikuti scroll sampai aktif, lalu kelabangnya muncul. Kelabangnya sendiri dibuat prosedural: 21 pasang kaki, sendi berlimit, dan huruf yang diinjak berubah ASCII.", source: "fallback", relatedSection: "projects" };
  if (/harga|biaya|tarif|berapa/.test(q))
    return { text: "Harga final dibahas setelah kebutuhan jelas, supaya tidak asal tembak. Untuk UMKM, demo atau draf dibuat dulu, bayar setelah cocok. Ceritakan kebutuhanmu lewat bagian Kontak, nanti dibalas langsung.", source: "fallback", relatedSection: "contact" };
  if (/layanan|jasa|bisa buat|bisa bikin|order|pesan/.test(q))
    return { text: "Layanannya: landing page dan website UMKM, chatbot FAQ dan pencatatan order, undangan digital enam tema, dan video produk vertikal. Demo dulu, baru bayar.", source: "fallback", relatedSection: "layanan" };
  if (/open source|gratis|github|repo/.test(q))
    return { text: "Ada empat alat open source yang bisa dicoba: chatbot FAQ UMKM, template landing page UMKM, kalkulator harga jasa, dan workflow n8n UMKM. Tautannya di bagian Layanan.", source: "fallback", relatedSection: "layanan" };
  if (/kontak|hubungi|email|whatsapp/.test(q))
    return { text: "Kontaknya ada di bagian Kontak, ada tombol salin email dan formulir pesan. Balasannya dari Dikriana sendiri, bukan bot.", source: "fallback", relatedSection: "contact" };
  if (/^(lanjut|terus|detail|jelaskan|contoh)/.test(q) && prev)
    return { text: "Detailnya bisa dibuka langsung di bagian terkait di halaman ini, semua proyeknya live dan bisa diklik. Kalau mau, tanya spesifik: harga, layanan, pengalaman, atau kemampuan.", source: "fallback", relatedSection: "projects" };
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
    text: "Itu belum ada di data portofolio ini, jadi aku tidak mau mengarang. Coba tanya soal proyek, layanan, harga, pengalaman, kemampuan, pendidikan, atau internship.",
    source: "fallback",
  };
}
