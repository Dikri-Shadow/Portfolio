import type { Capability } from "../types/capability";

/* Kemampuan yang buktinya bisa dibuka atau diperiksa, bukan daftar teknologi
   yang pernah disentuh sekali. Bukti yang hanya menunjuk ke kode portofolio
   ini sendiri tidak dimasukkan. */
export const capabilities: Capability[] = [
  {
    id: "react-typescript",
    name: "React dan TypeScript",
    category: "Pengembangan web",
    level: "Pengalaman proyek",
    summary: "Antarmuka berbasis komponen dengan tipe yang ketat.",
    evidence: [
      "Kedatangan live di kedatangan.my.id, dibangun dengan TypeScript",
      "Portofolio ini dibangun dengan React dan TypeScript",
      "Halaman ini sendiri: mantra prosedural, kelabang 21 pasang kaki, tes otomatis sebelum rilis",
    ],
    relatedExperience: [],
    relatedProjects: ["Kedatangan", "Portofolio ini"],
    status: "verified",
  },
  {
    id: "node",
    name: "Node.js",
    category: "Pengembangan web",
    level: "Pengalaman proyek",
    summary: "Program dan server kecil yang ditulis sendiri.",
    evidence: [
      "Interpreter SundaLang ditulis di JavaScript dan jalan di Node.js",
      "Server lokal portofolio ini memakai Node.js dan Express",
    ],
    relatedExperience: [],
    relatedProjects: ["SundaLang"],
    status: "verified",
  },
  {
    id: "n8n",
    name: "Otomasi n8n",
    category: "Otomasi dan konten",
    level: "Pengalaman proyek",
    summary: "Alur chatbot FAQ dan pencatatan order untuk usaha kecil.",
    evidence: [
      "Demo chatbot toko yang live dan bisa dicoba",
      "Workflow n8n yang bisa diimpor tanpa kredensial",
      "Ringkasan order diteruskan ke admin",
    ],
    relatedExperience: [],
    relatedProjects: ["Demo Chatbot Toko"],
    status: "verified",
  },
  {
    id: "video-vertikal",
    name: "Video vertikal dan konten AI",
    category: "Otomasi dan konten",
    level: "Pengalaman proyek",
    summary: "Video pendek vertikal dengan caption kinetik dan voiceover, diproduksi rutin.",
    evidence: [
      "Video vertikal 720x1280 dengan label AI",
      "Produksi Shorts rutin dengan caption kinetik",
    ],
    relatedExperience: [],
    relatedProjects: [],
    status: "verified",
  },
  {
    id: "deploy",
    name: "Deploy Cloudflare dan GitHub Pages",
    category: "Infrastruktur",
    level: "Pengalaman proyek",
    summary: "Publikasi website statis dan produk web dengan domain sendiri.",
    evidence: [
      "Kedatangan live di kedatangan.my.id",
      "Demo UMKM live di Cloudflare Workers",
      "Portofolio ini live di dikri.pages.dev dan GitHub Pages",
    ],
    relatedExperience: [],
    relatedProjects: ["Kedatangan", "Demo Landing Page UMKM Sukabumi"],
    status: "verified",
  },
  {
    id: "orkestra-agen",
    name: "Orkestrasi multi-agen AI",
    category: "Otomasi dan konten",
    level: "Pengalaman proyek",
    summary: "Mengordinasikan puluhan agen AI dengan pembagian tugas berjenjang dan verifikasi bukti.",
    evidence: [
      "Sistem orkestra multi-agen yang berjalan dan terus dikembangkan",
      "Log kerja realtime per pekerja, hasil dicek silang sebelum diterima",
    ],
    relatedExperience: [],
    relatedProjects: ["Orkestra Multi-Agen AI"],
    status: "verified",
  },
  {
    id: "rust",
    name: "Rust untuk aplikasi desktop",
    category: "Pengembangan web",
    level: "Pengalaman proyek",
    summary: "Aplikasi desktop ringan yang hemat memori.",
    evidence: [
      "Bara, browser desktop Rust dan WebView2 yang jalan di laptop sendiri",
      "Shell di bawah 1 MB dengan tab tidur hemat RAM",
    ],
    relatedExperience: [],
    relatedProjects: ["Bara"],
    status: "verified",
  },
  {
    id: "it-support",
    name: "IT Support dan troubleshooting",
    category: "IT Support",
    level: "Pengalaman praktis",
    summary: "Mendiagnosis masalah komputer dan jaringan sampai ketemu penyebabnya, bukan asal ganti.",
    evidence: [
      "Magang IT Support di Diskominfo Kota Sukabumi, Maret sampai Mei 2022",
      "Troubleshooting komputer dan jaringan, instalasi dan konfigurasi software",
      "Sertifikasi KKNI Level II Teknik Komputer dan Jaringan dari BNSP",
    ],
    relatedExperience: ["Magang IT Support, Diskominfo Kota Sukabumi"],
    relatedProjects: [],
    status: "verified",
  },
];

export const capabilityCategories = [
  "Semua",
  "Pengembangan web",
  "Otomasi dan konten",
  "Infrastruktur",
  "IT Support",
] as const;
