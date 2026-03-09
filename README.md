# MemoryNet

AI-powered internet memory and semantic search engine. Save, organize, and semantically search anything you've read online.

## Features

- **Semantic Search** — Find memories by meaning, not just keywords
- **Knowledge Graph** — Interactive SVG visualization of memory connections
- **Smart Collections** — Organize memories into themed collections
- **AI Insights** — Discover patterns, trends, and hidden connections
- **Multiple Views** — Grid, list, graph, and cluster views
- **Dark Theme** — Professional zinc/cyan dark interface

## Tech Stack

- Next.js 15 (App Router, TypeScript)
- Tailwind CSS v4
- Zustand (state management)
- Framer Motion (animations)
- Lucide React (icons)
- Recharts (charts)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Docker

```bash
docker-compose up --build
```

## Project Structure

```
src/
  app/            — Pages (landing, memories dashboard)
  components/     — React components (search, grid, graph, etc.)
  lib/            — Types, store, search engine, mock data
```

## Author

Kuldeep Dave — SWE2 @ Meta
