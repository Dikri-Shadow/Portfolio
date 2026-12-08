# Arah desain portofolio

Dial: ENERGY 3, RHYTHM 3, MOTION 3.

Kombinasi dua referensi pilihan pemilik, diadaptasi bukan disalin:
panel manga cinematic scroll dan artikel hitam serif dengan crawler neon.

- Audiens: perekrut internship dan pembaca yang memeriksa bukti proyek.
- Palet merah, hitam, putih sebagai inti karena kontras panel manga memang
  dari tiga warna itu, aksen cyan, hijau, kuning hanya penanda panel dan
  bounding box crawler, magenta hanya tautan artikel.
- Hero panel manga orisinal CSS dan SVG geometris karena aset ilustrasi
  orang lain tidak boleh dipakai dan geometri cukup memberi rasa panel.
- Scroll hero adalah kamera: driver panjang, stage sticky 100svh, GSAP
  ScrollTrigger scrub meng-zoom panel lalu clip-path membuka panel bukti,
  tanpa pin karena sticky native lebih stabil di HP.
- Glitch CSS burst dan scanline statis karena murah di HP, tanpa WebGL
  dan tanpa filter SVG bergerak yang mahal.
- Proyek satu panel full-screen bertumpuk sticky karena tiap proyek layak
  jadi bab sendiri dan tumpukan memberi rasa pindah ruangan saat scroll.
- Artikel DIKRIOPEDIA hitam serif karena kerangka ensiklopedia membuat
  data diri terbaca sebagai catatan, bukan brosur, dan tab-nya fungsional.
- Crawler canvas 2D kaki IK dua tulang karena teks jadi material hidup
  tanpa library 3D, targetnya garis baca scroll dan sentuhan di HP.
- Kata artikel dipecah per kata dengan salinan utuh untuk screen reader
  karena efek visual tidak boleh merusak akses teks.
- Tipografi sans tebal uppercase untuk panel karena poster manga memang
  berteriak, serif sistem untuk artikel karena rasa ensiklopedianya gratis
  dan tanpa unduhan font.
- Radius nol dan bayangan keras offset karena bahasa komik cetak, bukan
  kartu lunak bawaan template.
- Tombol efek dan cabang prefers-reduced-motion wajib karena zoom scroll
  bisa memicu pusing, konten tetap utuh saat efek mati.
- Bukti: angka yang ditampilkan nyata (1 produk live, 10 demo, 6 tema,
  4 proyek), demo berlabel contoh, tidak ada testimoni atau statistik
  karangan, tidak ada foto profil atau LinkedIn karangan.
- Bahasa halaman: Indonesia. Istilah teknis (React, n8n, deploy) tetap
  apa adanya. Isi non-komersial demi syarat is-a.dev.

Pembaruan 8 Des 2026 (pilihan pemilik, lokal belum deploy):
- Arah manhwa colorful merah pekat, hitam, putih saja. Panel proyek
  cyan/hijau/kuning diganti variasi tiga warna itu.
- Awal intro 4 slide full layar teks sedikit: nama, Website, Otomasi,
  Dicatat prosesnya plus tombol dan bukti angka. Paragraf panjang
  tidak lagi di hero, bio lengkap tetap di artikel.
- Laba-laba diganti kelabang rantai follow-the-leader, belok kepala
  terbatas 2.4 rad/detik, kaki gelombang metachronal, jejak dan kata
  dekat badan pecah jadi glitch ASCII memudar tanpa kotak penutup.
- Perbaikan audit 1-8: nav tablet runtuh di 900px, hero desktop penuh,
  tombol intro tidak tertutup petunjuk gulir, rasio gambar asli,
  tombol chat lebih kecil, paragraf hero ramai dihapus.
