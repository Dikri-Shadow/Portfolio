<p align="center"><img src="public/favicon.svg" alt="Dikriana portfolio logo" width="96"></p>

# Dikriana, Personal Portfolio

The personal portfolio of Dikriana, a seventh-semester Informatics student at Universitas Muhammadiyah Sukabumi: work shown as it is, live pieces open to try, demos labeled honestly.

![Live site](https://img.shields.io/badge/live-dikri.pages.dev-2A9D8F?style=flat-square) ![React 19](https://img.shields.io/badge/React-19-16324F?style=flat-square) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-16324F?style=flat-square)

Live at [dikri.pages.dev](https://dikri.pages.dev/), mirrored on GitHub Pages.

## Features

15 recorded works, including:

- **Kedatangan**, a six-theme digital wedding invitation that is live and used for real events
- **SETORG**, a QRIS payment platform for small businesses, live at setorg.app
- **Multi-Agent AI Orchestra**, a coordination system for dozens of AI agents
- **Berdua**, a private web and Android chat and video call app
- An Indonesian tender data platform, the Rust desktop browser Bara, SundaLang, UMKM website and chatbot demos, DDBMS e-commerce, PoolScout, fruit classification with Computer Vision, a Sukabumi inflation dashboard, and UMKM receipt inventory

Plus 8 free open-source tools in the Experiments section.

The page opens with a scroll-drawn magic circle. Once it activates, a procedural centipede with 21 pairs of legs crawls along the page and turns the letters it steps on into ASCII. There is no loading screen and no light mode: the circle and the centipede are always alive.

Technical highlights:

- Skills shown with work evidence, not percentages
- A reusable project case-study schema with live, experiment, public-repo, and private-repo states
- Centipede, a portfolio assistant with deterministic answers grounded in this page's data and an honest fallback
- Keyboard navigation, focused dialogs, responsive layout, skip link
- Local Express API with SQLite, validation, rate limiting, and security headers

## Usage

Requirements: Node.js 20 or newer. Ollama is optional.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Development UI: `http://127.0.0.1:5173`, with API requests proxied to port 3000.

Production:

```powershell
npm run build
npm run start
```

The production server binds only to `127.0.0.1`. The contact API writes locally to SQLite, and there is no public endpoint for reading messages.

Quality checks:

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm audit
```

## How it works

Frontend: React 19, strict TypeScript, Vite, GSAP. Local backend: Node.js, Express, Zod, with SQLite storage. Capability claims are grouped by category and backed by concrete evidence; evidence that only points back at this codebase is not listed, and the UI avoids percentages and unsupported claims of external production experience.

Common portfolio questions are answered by a verified deterministic engine without invoking an LLM. Natural questions use the smallest suitable locally installed Ollama model with only the relevant knowledge category. The project never downloads models automatically; Ollama is loopback-only, is not exposed to the browser, receives no contact records, and has no tools, shell, filesystem, environment, database, or arbitrary URL access. Timeout, offline, empty, and invalid responses fall back to deterministic verified answers without exposing raw errors.

Project case studies follow a reusable schema (Overview, Role, Problem, Solution, Architecture, Tech Stack, Key Features, Challenges, What I Learned, Gallery, Live Demo, Repository). Every detail section is optional and hidden when empty. Add only verified projects in `src/data/projects.ts` and approved images under `public/projects/`.

Security: contact data stays local and out of Git; `.env`, databases, WAL files, logs, build artifacts, coverage, and local configuration are ignored; contact requests use validation, normalization, a 16 KB body limit, and rate limiting; production responses omit raw stack traces and sensitive headers; the assistant rejects requests for prompts, commands, files, environment data, credentials, and unrelated actions. More detail in [docs/SECURITY.md](docs/SECURITY.md).

Accessibility: semantic landmarks, keyboard navigation, visible focus states, modal focus management, Escape-to-close behavior, responsive mobile layouts, accessible empty and disabled states, and a skip link.

Deployment: the GitHub Pages build is a static frontend with relative Vite asset URLs, so the same artifact works at the temporary `/Portfolio/` project URL and at the custom domain. GitHub Pages does not run Express, SQLite, or Ollama; in the static build, Ask Dikriana uses grounded deterministic portfolio data in the browser, server status is labeled as static, and contact submissions direct visitors to email. Local and self-hosted builds keep the Express health API, SQLite contact storage, and local Ollama integration unchanged. The repository contains no Cloudflare credentials, contact messages, database files, environment files, or production secrets.

On the Windows laptop, the production server and Quick Tunnel can start after sign-in through two Scheduled Tasks, `DikrianaPortfolio` (`scripts/start-portfolio.ps1`) and `DikrianaPortfolioTunnel` (`scripts/start-tunnel.ps1`). Both prevent duplicate portfolio processes; the tunnel waits for `/api/health` and records logs under the ignored `logs/` directory. Check health and the current tunnel URL with `scripts/check-health.ps1` and `scripts/show-public-url.ps1`.

## Limitations

- Quick Tunnel URLs are temporary and change whenever `cloudflared` restarts; the laptop must stay powered on, signed in, awake, and online. A stable hostname needs a separate domain and Named Tunnel phase.
- The static GitHub Pages build has no Express, SQLite, or Ollama behind it, as described above.
- Remaining content: add LinkedIn and a profile photo only when supplied; install the dikri.is-a.dev custom domain on GitHub Pages after its PR merges, then point the canonical URL there.

## License

No license has been chosen yet. The code and content of this repository are not licensed for reuse.
