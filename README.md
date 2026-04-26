# Music Theory Learning Website / 乐理学习网站

[![License: CC BY-NC 4.0](https://img.shields.io/badge/License-CC%20BY--NC%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-nc/4.0/)

A bilingual (Chinese + English) interactive music theory learning website with 5 progressive groups, each containing introduction, demonstration, and quiz pages.

## Architecture

**Static-First Design:** The React frontend is a complete standalone site that works without any backend. All lesson content, audio playback (via Tone.js), and quizzes are embedded in the frontend with pre-computed data. The FastAPI backend is an optional enhancement that adds dynamic features when available.

```
frontend/   → React + Vite + Tailwind CSS (port 3000)
backend/    → FastAPI + pytheory (port 5000, optional)
```

## Curriculum (5 Groups, 15 Pages)

| Group | Theme | Pages |
|-------|-------|-------|
| 1 | Foundations of Sound / 声音基础 | Intro · Demo · Quiz |
| 2 | Scales & Modes / 音阶与调式 | Intro · Demo · Quiz |
| 3 | Intervals & Chords / 音程与和弦 | Intro · Demo · Quiz |
| 4 | Keys & Progressions / 调性与进行 | Intro · Demo · Quiz |
| 5 | Composition & Rhythm / 作曲与节奏 | Intro · Demo · Quiz |

## Prerequisites

- **Node.js** ≥ 18 and **npm** ≥ 9
- **Python** ≥ 3.11 (for the optional backend)
- **uv** (Python package manager) — install via `pip install uv` or see [uv docs](https://docs.astral.sh/uv/)

## Quick Start

### Frontend (required)

```bash
cd frontend
npm install
npm run dev
```

The dev server starts at **http://localhost:3000**.

### Backend (optional)

```bash
# Create/activate the virtual environment
uv venv
uv pip install -r backend/requirements.txt

# Start the backend
cd backend
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```

The API server starts at **http://localhost:5000**. The frontend automatically detects backend availability — when the backend is offline, all features still work using pre-computed data.

## Available Scripts

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (port 3000) |
| `npm run build` | Type-check + production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build |

### Backend

| Command | Description |
|---------|-------------|
| `uvicorn main:app --port 5000` | Start FastAPI server |
| `python -m pytest` | Run backend tests |

## Tech Stack

### Frontend
- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** — utility-first styling with dark mode
- **React Router v7** — client-side routing
- **react-i18next** — bilingual CN/EN with language switcher
- **Tone.js** — Web Audio synthesis (client-side, no backend needed)

### Backend (Optional)
- **FastAPI** — async Python web framework
- **pytheory** — music theory calculations
- **uvicorn** — ASGI server

## Project Structure

```
├── frontend/
│   ├── src/
│   │   ├── pages/          # Page components (15 lesson pages + landing + summary)
│   │   ├── components/     # Shared components (Layout, Sidebar, Breadcrumb, etc.)
│   │   ├── context/        # React Context (Audio, Backend status)
│   │   ├── hooks/          # Custom hooks (useAudio, useBackend, useProgress)
│   │   ├── data/           # Pre-computed JSON data (notes, scales, chords, keys)
│   │   ├── i18n/           # Translation files (zh.json, en.json)
│   │   └── utils/          # Utility functions
│   └── public/
├── backend/
│   ├── main.py             # FastAPI app with health check endpoint
│   ├── scripts/            # Data generation scripts
│   └── requirements.txt
└── README.md
```

## Key Features

- **Bilingual** — Full Chinese/English support with persistent language preference
- **Static-First** — Works completely without backend (pre-computed data + Tone.js audio)
- **Audio Playback** — Client-side synthesis via Tone.js (notes, chords, scales, progressions, drums)
- **Progress Tracking** — Quiz scores and visited pages stored in localStorage
- **Offline Resilient** — Backend-dependent features gracefully degrade with offline notice
- **Responsive** — Desktop and tablet layouts with collapsible sidebar
- **Dark Mode** — Automatic dark mode support via Tailwind CSS

## Deployment

### Frontend → Netlify

1. Push the repository to GitHub
2. Connect the repo to [Netlify](https://app.netlify.com)
3. Set build command: `cd frontend && npm run build`
4. Set publish directory: `frontend/dist`
5. Deploy — no backend configuration needed

### Backend → Render (optional)

1. Create a new Web Service on [Render](https://render.com)
2. Set build command: `pip install -r backend/requirements.txt`
3. Set start command: `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT`
4. The frontend will automatically detect and connect to the backend

## Acknowledgements / 致谢

- **[pytheory](https://github.com/kennethreitz/pytheory)** — Music theory engine powering the backend and data generation / 为后端和数据生成提供乐理计算支持
- **mimo-v2.5-pro** — Large language model driving the development of this project / 驱动本项目开发的大语言模型
- Token usage: ~173M tokens from initialization to first release / 从项目初始化到初版完成约消耗 173M tokens

## License

This project is licensed under the [Creative Commons Attribution-NonCommercial 4.0 International License (CC BY-NC 4.0)](LICENSE).

You are free to share and adapt this material for non-commercial purposes, as long as you provide attribution. See the [LICENSE](LICENSE) file for details.
