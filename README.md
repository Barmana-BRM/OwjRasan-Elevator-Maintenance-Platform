<div align="center">
  <img src="assets/cover.svg" alt="OwjRasan Elevator Maintenance Platform cover" width="100%" />

  # OwjRasan Elevator Maintenance Platform

  **Role-based service operations for office teams, technicians, and customers.**

  [English](README.md) · [فارسی](README.fa.md) · [العربية](README.ar.md)

  ![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge) ![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge) ![Status](https://img.shields.io/badge/Status-Portfolio%20implementation-0F766E?style=for-the-badge)
</div>

## ✨ Overview

Role-based service-management platform for office staff, technicians, and customers, with maintenance workflows, diagnostics, analytics, and handoff documentation.

This repository is presented as a **full-stack service prototype** for a company engineering portfolio. The documentation separates implemented behavior from production recommendations so reviewers can quickly understand the scope.

## 🚀 Key capabilities

- Dedicated office operations panel
- Technician service and maintenance workflows
- Customer status and service visibility
- Diagnostic sandbox with AI-assisted analysis
- Operational analytics and charts
- Technical handoff and implementation documentation

## 🧭 Architecture

<img src="assets/architecture.svg" alt="Conceptual architecture" width="100%" />

## 🧰 Technology stack

**React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion, Lucide Icons, Express, Recharts, Google Gemini SDK**

## 📁 Repository structure

```text
├── assets/
├── src/
├── .env.example
├── .gitignore
├── index.html
├── metadata.json
├── package-lock.json
├── package.json
├── README.md
├── server.ts
├── tsconfig.json
└── vite.config.ts
```

## ▶️ Run locally

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer

```bash
git clone <repository-url>
cd owjrasan-elevator-maintenance-platform
npm install
cp .env.example .env
npm run dev
```

> For frontend-only demonstrations, the environment file can remain unused. Never commit real secrets.

## 🔐 Environment variables

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Server-side Gemini API access |
| `APP_URL` | Public application URL |

## 📜 Available scripts

| Command | Action |
|---|---|
| `npm run dev` | `tsx server.ts` |
| `npm run build` | `vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs` |
| `npm run preview` | `vite preview` |
| `npm run clean` | `rm -rf dist server.js` |
| `npm run lint` | `tsc --noEmit` |
| `npm run start` | `node dist/server.cjs` |

## 🔌 API surface

- `POST /api/diagnose`

## 🧪 Current repository profile

| Item | Value |
|---|---|
| Source files | 22 |
| Code files | 13 |
| Approximate code lines | 6,110 |
| Application type | Full-stack service prototype |
| Documentation languages | English, Persian, Arabic |

## 🛡️ Security and production note

Most operational records are demonstration data. Add offline-first mobile storage, secure authentication, persistent work orders, media uploads, signatures, notification delivery, and synchronization conflict handling for field deployment.

Sensitive values have been removed or replaced with safe placeholders in this GitHub-ready package. Review `SECURITY.md` before publication.

## 🗺️ Recommended next steps

1. Add automated unit, integration, and end-to-end tests.
2. Add CI for type checking, build verification, and dependency review.
3. Document deployment, monitoring, backup, and rollback procedures.
4. Replace demo data and simulated integrations with governed services.
5. Add the organization’s approved license and branding information.

## 📄 License

No open-source license has been selected in this package. See `LICENSE-NOTICE.md` before making the repository public.
