# Ronquillo Tech

Personal developer portfolio and content management system built with Next.js, TypeScript, and Tailwind CSS.

## Overview

**Ronquillo Tech** is a dynamic developer portfolio web application designed to showcase software engineering projects, technical skills, certifications, education, and professional experience.

> **Current Status:** Foundational project setup and configuration complete (Next.js 16.5.0 starter application). Portfolio UI sections, backend database, and authentication are planned for upcoming development stages and are not yet implemented.

## Purpose

- Provide a centralized, maintainable web presence for **Carl C. Ronquillo**.
- Present projects, technical capabilities, certifications, and career history in a clean, responsive interface.
- Support future dynamic content management without hardcoding portfolio updates.

## Technology Stack

### Configured & Installed
- **Framework:** [Next.js 16.5.0](https://nextjs.org/) (App Router, `src/` directory, `@/*` import alias)
- **Language:** [TypeScript](https://www.typescriptlang.org/) (`strict` mode enabled)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/turbopack`)
- **Linting:** [ESLint](https://eslint.org/) (`eslint-config-next`)
- **Package Manager:** npm
- **Version Control:** Git & GitHub

### Planned (Not Yet Integrated)
- **Backend / Database / Auth / Storage:** [Supabase](https://supabase.com/) (PostgreSQL, Authentication, and Storage)
- **Deployment:** [Vercel](https://vercel.com/)

## Features

### Currently Implemented
- Next.js App Router project structure (`src/app/`)
- TypeScript strict configuration and `@/*` path alias
- Tailwind CSS v4 integration via `src/app/globals.css`
- ESLint configuration for Next.js and TypeScript
- Environment variable template (`.env.example`) and Git ignore rules

### Planned Features
- Responsive developer portfolio website
- Dynamic project showcase with project video demonstrations
- Technical skills, certifications, education, and experience sections
- Private admin dashboard for managing portfolio content
- Resume download
- Supabase PostgreSQL database, authentication, and media storage integration

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS recommended)
- npm (included with Node.js)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/carl-ronquillo/ronquillo-tech.git
   cd ronquillo-tech
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables (optional at this stage):
   ```bash
   cp .env.example .env.local
   ```
   > See [Environment Variables](#environment-variables) below for details.

4. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Runs the production server (requires `npm run build` first) |
| `npm run lint` | Runs ESLint across the project |

## Environment Variables

Environment variable templates are documented in [`.env.example`](./.env.example).

- Copy `.env.example` to `.env.local` for local development.
- `.env` and `.env.*` files (except `.env.example`) are ignored by Git and must never be committed with real secrets or API keys.
- Backend services (such as Supabase) are not yet connected, so no credentials are required to run the starter app locally.

## Deployment

This project is intended to be deployed on **Vercel** with automatic deployments from GitHub:

1. Connect the `carl-ronquillo/ronquillo-tech` GitHub repository to Vercel.
2. Configure any required environment variables in the Vercel project settings once backend services are integrated.
3. Vercel will run `npm run build` and serve the application automatically.

## License

This project is licensed under the terms specified in the [`LICENSE`](./LICENSE) file.

## Author

**Carl C. Ronquillo**

- GitHub: [https://github.com/carl-ronquillo](https://github.com/carl-ronquillo)
- LinkedIn: [https://www.linkedin.com/in/carl-ronquillo-4491a8365/](https://www.linkedin.com/in/carl-ronquillo-4491a8365/)
