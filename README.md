# Dikriana, Portofolio Pribadi

Portofolio pribadi Dikriana, mahasiswa Teknik Informatika semester 7 di Universitas Muhammadiyah Sukabumi. Halaman ini tempat memamerkan karya dan eksperimen apa adanya: yang live bisa dibuka, yang demo berlabel contoh dengan jujur, yang privat diceritakan tanpa detail sensitif.

Live di [dikri.pages.dev](https://dikri.pages.dev/), cermin di GitHub Pages.

## Isi

15 karya tercatat, antara lain:

- **Kedatangan**, undangan digital 6 tema yang live dan dipakai acara sungguhan
- **SETORG**, platform QRIS DANA untuk usaha kecil, live di setorg.app
- **Orkestra Multi-Agen AI**, sistem koordinasi puluhan agen AI
- **Berdua**, aplikasi chat dan video call pribadi web dan Android
- Platform data tender Indonesia, browser desktop Rust Bara, SundaLang, demo website dan chatbot UMKM, DDBMS e-commerce, PoolScout, klasifikasi buah Computer Vision, dashboard inflasi Sukabumi, dan inventaris bon UMKM

Ditambah 8 alat open source gratis di bagian Eksperimen.

## Pembuka

Halaman dibuka lingkaran mantra yang digambar mengikuti scroll. Sesudah mantra aktif, kelabang prosedural 21 pasang kaki muncul dan merayap mengikuti halaman; huruf yang diinjaknya berubah jadi ASCII. Tidak ada loading screen dan tidak ada mode ringan: mantra dan kelabang selalu hidup.

## Sorotan teknis

- Kemampuan ditampilkan dengan bukti kerja, bukan persentase
- Skema studi kasus proyek yang bisa dipakai ulang, status live, eksperimen, repo publik atau privat
- Centipede, asisten portofolio dengan jawaban deterministik dari data halaman ini dan fallback yang jujur
- Navigasi keyboard, dialog terfokus, layout responsif, skip link
- API Express lokal, SQLite, validasi, rate limit, dan header keamanan

## Teknologi

- Frontend: React 19, TypeScript strict, Vite, GSAP
- Backend lokal: Node.js, Express, Zod
- Penyimpanan: SQLite
- Kualitas: Vitest, ESLint, TypeScript, build produksi

## Local development

Requirements: Node.js 20 or newer. Ollama is optional.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Development UI: `http://127.0.0.1:5173` with API requests proxied to port 3000.

## Production architecture

```text
Browser → Express at 127.0.0.1:3000 → SQLite
                                   └→ Ollama at 127.0.0.1:11434 (optional)
```

```powershell
npm run build
npm run start
```

The production server binds only to `127.0.0.1`. The contact API writes locally to SQLite, and there is no public endpoint for reading messages.

## Capability Explorer

Capabilities are grouped by category and supported by concrete evidence from verified experience or live projects. Evidence that only points back at this codebase is not listed. The UI deliberately avoids percentages and unsupported claims of external production experience.

## Ask Dikriana

Common portfolio questions are answered by a verified deterministic engine without invoking an LLM. Natural questions use the smallest suitable locally installed Ollama model with only the relevant knowledge category. Answers are limited to short recruiter-friendly responses.

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3:1.7b
OLLAMA_TIMEOUT_MS=20000
```

The project never downloads models automatically. Ollama is loopback-only, is not exposed to the browser, receives no contact records, and has no tools, shell, filesystem, environment, database, or arbitrary URL access. Timeout, offline, empty, and invalid responses fall back to deterministic verified answers without exposing raw errors.

## Project case studies

The reusable schema supports Overview, Role, Problem, Solution, Architecture, Tech Stack, Key Features, Challenges, What I Learned, Gallery, Live Demo, and Repository. Every detail section is optional and hidden when empty. Repository visibility accepts `public`, `private`, or `none`; private repositories render a clear non-link state.

Add only verified projects in `src/data/projects.ts` and place approved images under `public/projects/`. Do not remove the placeholder marker until every claim and link is verified.

## Security overview

- Contact data remains local and is excluded from Git
- `.env`, databases, WAL files, logs, build artifacts, coverage, and local configuration are ignored
- Contact requests use validation, normalization, a 16 KB body limit, and rate limiting
- Production responses omit raw stack traces and sensitive headers
- The assistant rejects requests for prompts, commands, files, environment data, credentials, and unrelated actions

More detail is available in `docs/SECURITY.md`.

## Accessibility

The interface includes semantic landmarks, keyboard navigation, visible focus states, modal focus management, Escape-to-close behavior, responsive mobile layouts, accessible empty/disabled states, and a skip link.

## Testing

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm audit
```

The test suite covers API validation, contact handling, assistant grounding and fallback, prompt-injection rejection, capability data, and content integrity.

## Deployment notes

The GitHub Pages deployment is a static frontend build. Relative Vite asset URLs allow the same artifact to work at the temporary `/Portfolio/` project URL and at the custom domain without changing local development.

GitHub Pages does not run Express, SQLite, or Ollama. In the static build, Ask Dikriana uses grounded deterministic portfolio data in the browser, server status is labeled as static, and contact submissions direct visitors to email. Local and self-hosted production builds retain the Express health API, SQLite contact storage, and local Ollama integration unchanged.

The repository does not contain Cloudflare credentials, contact messages, database files, environment files, or production secrets.

## Windows laptop server

The production server and Quick Tunnel can start automatically after Windows sign-in through two separate Scheduled Tasks:

- `DikrianaPortfolio` runs `scripts/start-portfolio.ps1`
- `DikrianaPortfolioTunnel` runs `scripts/start-tunnel.ps1`

Both scripts prevent duplicate portfolio-specific processes. The tunnel waits for `/api/health`, records logs under the ignored `logs/` directory, and stores its current temporary URL in the ignored `runtime/public-url.txt` file.

Check local health and the latest tunnel URL:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-health.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\show-public-url.ps1
```

Quick Tunnel URLs are temporary and normally change whenever `cloudflared` restarts. The laptop must remain powered on, signed in, awake, and connected to the internet. A stable hostname requires a separate future domain and Named Tunnel phase.

## Remaining portfolio content

- Add LinkedIn and a profile photo only when supplied
- Install the dikri.is-a.dev custom domain on GitHub Pages after PR #64546 merges, then point the canonical URL there
