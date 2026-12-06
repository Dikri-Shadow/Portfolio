import type { Project } from "../types/content";
// Proyek nyata dengan tautan live yang terverifikasi pada 7 Desember 2026.
export const projects: Project[] = [
  {
    id: "kedatangan",
    slug: "kedatangan-undangan-digital",
    name: "Kedatangan",
    category: "Web Application",
    status: "LIVE",
    year: 2026,
    summary:
      "Undangan digital pernikahan berbasis website yang sudah live dan dijual, dengan 6 tema, RSVP, ucapan, dan Google Maps.",
    description:
      "Produk undangan digital untuk pernikahan, khitanan, dan aqiqah. Tamu membuka undangan dari satu tautan, melihat countdown, galeri, dan lokasi acara, lalu mengonfirmasi kehadiran lewat RSVP. Nama tamu bisa dipersonalisasi per tautan, dan ada amplop digital untuk titip hadiah.",
    role: "Builder dan pengelola produk",
    stack: ["TypeScript", "Next.js", "Cloudflare"],
    challenges: [
      "Undangan harus ringan dibuka di HP tamu dengan koneksi yang beragam.",
      "Setiap tema perlu terasa beda tanpa menggandakan logika RSVP dan data tamu.",
    ],
    solutions: [
      "Satu mesin undangan dipakai semua tema, tema hanya mengganti tampilan.",
      "Halaman demo dan contoh publik disediakan supaya calon pembeli bisa mencoba sebelum pesan.",
    ],
    highlights: [
      "6 tema undangan",
      "RSVP dan ucapan tamu",
      "Nama tamu personal",
      "Google Maps, galeri, musik, amplop digital",
    ],
    screenshots: [
      {
        src: "projects/kedatangan.jpg",
        alt: "Enam tema undangan digital Kedatangan",
      },
    ],
    liveUrl: "https://kedatangan.my.id/",
    repositoryUrl: null,
    repositoryVisibility: "private",
    featured: true,
    placeholder: false,
  },
  {
    id: "demo-landing-umkm",
    slug: "demo-landing-page-umkm-sukabumi",
    name: "Demo Landing Page UMKM Sukabumi",
    category: "Web Application",
    status: "LIVE",
    year: 2026,
    summary:
      "10 demo landing page usaha lokal Sukabumi, dari kedai kopi sampai klinik gigi, semuanya berlabel contoh demo.",
    description:
      "Kumpulan demo yang dibuat untuk menunjukkan ke pemilik usaha lokal seperti apa tampilan website usaha mereka. Setiap demo diberi label contoh dan belum merupakan situs resmi usaha tersebut. Isinya katalog singkat, jam buka, lokasi, dan tombol kontak WhatsApp.",
    role: "Builder",
    stack: ["HTML", "CSS", "JavaScript", "Cloudflare Workers"],
    challenges: [
      "Pemilik usaha kecil sulit membayangkan hasil website dari penjelasan saja.",
    ],
    solutions: [
      "Demo jadi dibuat duluan per usaha, lalu ditunjukkan sebagai contoh nyata yang bisa dibuka di HP.",
    ],
    highlights: [
      "10 demo usaha lokal",
      "Katalog, jam buka, dan lokasi",
      "Tombol kontak WhatsApp",
      "Label contoh demo yang jelas",
    ],
    screenshots: [
      {
        src: "projects/demo-umkm.jpg",
        alt: "Halaman kumpulan 10 demo landing page UMKM Sukabumi",
      },
    ],
    liveUrl: "https://demo-umkm-sukabumi.ikerunt.workers.dev/",
    repositoryUrl: null,
    repositoryVisibility: "none",
    featured: true,
    placeholder: false,
  },
  {
    id: "demo-chatbot-toko",
    slug: "demo-chatbot-toko-umkm",
    name: "Demo Chatbot Toko",
    category: "Automation",
    status: "LIVE",
    year: 2026,
    summary:
      "Simulasi chatbot toko yang menjawab katalog, harga, dan jam buka, lalu menyusun ringkasan order untuk admin.",
    description:
      "Demo chatbot untuk usaha kecil dengan toko contoh fiktif. Pengunjung bisa klik tombol cepat atau mengetik pertanyaan seperti pelanggan, mengikuti alur order sampai ringkasan, dan melihat bagaimana pesanan diteruskan ke admin. Versi demo ini rule-based dan jujur dilabeli contoh, bukan chatbot AI bebas.",
    role: "Builder",
    stack: ["n8n", "JavaScript", "Cloudflare Workers"],
    challenges: [
      "Pertanyaan berulang soal harga dan jam buka menyita waktu admin toko.",
    ],
    solutions: [
      "Jawaban katalog dan harga diotomatiskan, order diringkas rapi sebelum diteruskan ke admin.",
      "Workflow n8n disiapkan supaya pola yang sama bisa dipasang untuk toko asli.",
    ],
    highlights: [
      "Quick reply katalog, harga, lokasi, promo",
      "Alur order sampai ringkasan",
      "Handoff ke admin",
      "Workflow n8n yang bisa diimpor",
    ],
    screenshots: [],
    liveUrl: "https://demo-umkm-sukabumi.ikerunt.workers.dev/chatbot-toko/",
    repositoryUrl: null,
    repositoryVisibility: "none",
    featured: false,
    placeholder: false,
  },
  {
    id: "sundalang",
    slug: "sundalang-bahasa-pemrograman-sunda",
    name: "SundaLang",
    category: "Developer Tools",
    status: "EXPERIMENT",
    year: 2026,
    summary:
      "Bahasa pemrograman berbahasa Sunda loma Sukabumi, lengkap dengan interpreter asli dan REPL.",
    description:
      "Eksperimen bahasa pemrograman yang kata kuncinya memakai basa Sunda loma, bahasa akrab sehari-hari di Sukabumi. Interpreter-nya ditulis sendiri di JavaScript dengan alur Lexer, Parser, lalu Interpreter, tanpa transpiler ke bahasa lain. Program ditulis di file .snd dan dijalankan dengan perintah sunda.",
    role: "Builder",
    stack: ["Node.js", "JavaScript"],
    challenges: [
      "Kata kunci harus terasa alami bagi penutur loma, bukan sekadar terjemahan kata per kata.",
    ],
    solutions: [
      "Kata kunci utama memakai loma, kata lama dan ragam lemes tetap diterima sebagai alias.",
      "Delapan contoh program .snd disertakan dan semuanya diuji jalan.",
    ],
    highlights: [
      "Lexer, Parser, Interpreter asli",
      "REPL dengan prompt euy",
      "8 contoh program .snd",
      "Lisensi MIT, repo publik",
    ],
    screenshots: [],
    liveUrl: null,
    repositoryUrl: "https://github.com/Dikri-Shadow/SundaLang",
    repositoryVisibility: "public",
    featured: false,
    placeholder: false,
  },
];
