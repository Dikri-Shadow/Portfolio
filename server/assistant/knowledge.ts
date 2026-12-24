export const portfolioKnowledge = {
  profile: {
    name: "Dikriana",
    role: "Mahasiswa Teknik Informatika",
    summary:
      "Mahasiswa Teknik Informatika semester 7 di Universitas Muhammadiyah Sukabumi, latar belakang Teknik Komputer dan Jaringan, pengalaman magang IT Support, dan membangun produk web yang sudah live seperti undangan digital Kedatangan.",
    institution: "Universitas Muhammadiyah Sukabumi",
    availability: "Fokus kuliah sambil membangun dan memamerkan karya dan eksperimen",
    email: "dikriana3@gmail.com",
    github: "https://github.com/Dikri-Shadow",
  },
  experience: [
    {
      role: "Membangun produk dan demo web",
      organization: "Proyek pribadi, Kedatangan dan demo UMKM Sukabumi",
      period: "2026",
      activities: [
        "Kedatangan live di kedatangan.my.id dengan 6 tema, RSVP, dan Google Maps",
        "10 demo landing page usaha lokal Sukabumi berlabel contoh",
        "Demo chatbot toko dengan alur order sampai ringkasan admin",
        "SundaLang, bahasa pemrograman Sunda dengan interpreter sendiri",
      ],
    },
    {
      role: "Magang IT Support",
      organization: "Diskominfo Kota Sukabumi",
      period: "Maret 2022 sampai Mei 2022",
      activities: [
        "troubleshooting komputer",
        "troubleshooting jaringan",
        "instalasi dan konfigurasi software",
        "pengecekan perangkat",
        "membantu kebutuhan teknis pengguna",
      ],
    },
  ],
  education: [
    "Mahasiswa Teknik Informatika semester 7, Universitas Muhammadiyah Sukabumi",
    "SMK Teknik Komputer dan Jaringan, lulus",
  ],
  certifications: [
    "KKNI Level II Teknik Komputer dan Jaringan dari BNSP, terbit 2023, berlaku sampai 2026, pernah tersertifikasi",
  ],
  capabilities: {
    pengembanganWeb: ["React", "TypeScript", "Node.js"],
    otomasiDanKonten: ["Otomasi n8n", "Video vertikal dan konten AI"],
    infrastruktur: ["Deploy Cloudflare dan GitHub Pages"],
    itSupport: [
      "Troubleshooting komputer",
      "Troubleshooting jaringan",
      "Instalasi dan konfigurasi software",
      "Membantu kebutuhan teknis pengguna",
      "Pengecekan perangkat",
    ],
  },
  projects: [
    "Kedatangan, undangan digital pernikahan berbasis website yang live di kedatangan.my.id dengan 6 tema, RSVP, ucapan, dan Google Maps.",
    "Demo Landing Page UMKM Sukabumi, 10 demo landing page usaha lokal berlabel contoh di demo-umkm-sukabumi.ikerunt.workers.dev.",
    "Demo Chatbot Toko, simulasi chatbot katalog dan order untuk UMKM dengan workflow n8n.",
    "SundaLang, bahasa pemrograman Sunda loma Sukabumi dengan interpreter Node.js, repo publik di GitHub.",
  ],
  currentlyLearning: [
    "pola React dan TypeScript",
    "dasar API backend",
    "pengujian otomatis",
    "dasar infrastruktur dan deployment",
  ],
};
export const allowedSections = [
  "home",
  "about",
  "projects",
  "experience",
  "capabilities",
  "education",
  "contact",
] as const;
export type RelatedSection = (typeof allowedSections)[number];

export function selectPortfolioKnowledge(question: string) {
  const q = question.toLowerCase();
  if (/skill|stack|technolog|teknologi|capabilit|kemampuan|bisa/.test(q))
    return { profile: portfolioKnowledge.profile, capabilities: portfolioKnowledge.capabilities };
  if (/experience|pengalaman|intern|magang|diskominfo/.test(q))
    return { profile: portfolioKnowledge.profile, experience: portfolioKnowledge.experience };
  if (/education|pendidikan|kampus|university|school|sekolah/.test(q))
    return { profile: portfolioKnowledge.profile, education: portfolioKnowledge.education };
  if (/certif|sertif|bnsp|kkni/.test(q))
    return { profile: portfolioKnowledge.profile, certifications: portfolioKnowledge.certifications };
  if (/project|proyek|repository|repo/.test(q))
    return { profile: portfolioKnowledge.profile, projects: portfolioKnowledge.projects };
  if (/contact|kontak|email|github|available|tersedia/.test(q))
    return { profile: portfolioKnowledge.profile };
  if (/learn|belajar/.test(q))
    return { profile: portfolioKnowledge.profile, currentlyLearning: portfolioKnowledge.currentlyLearning };
  return { profile: portfolioKnowledge.profile };
}
