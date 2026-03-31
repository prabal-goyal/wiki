# Infinite Portfolio

Hi, I'm **Prabal Goyal**.  
This is my interactive AI portfolio - a fast, terminal-style experience where you can explore my work, skills, and projects by asking topics like a mini wiki.

Instead of a static "About Me" page, I wanted something that feels alive:
- streaming responses,
- contextual summaries,
- and dynamic ASCII art per topic.

## What this project is

This app is my personal portfolio interface powered by Gemini.  
It focuses on my frontend engineering journey, especially React, Next.js, TypeScript, GraphQL, and performance-focused product work.

## Why I built it

I wanted my portfolio to reflect how I actually build:
- user-first interactions,
- clean developer experience,
- practical performance improvements,
- and a little creativity.

## Features

- Interactive topic search (skills, work, projects, tools)
- Streaming AI responses for quick feedback
- ASCII art generation for visual personality
- Curated "About Me" and "Skills" quick actions
- Friendly API error handling
- Token-optimized prompts for cost efficiency

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **AI:** Gemini API via `@google/genai`
- **Styling/UI:** Custom minimal terminal-inspired design

## Run Locally

### Prerequisites
- Node.js 18+

### Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
   `API_KEY` is also supported.
3. Start the app:
   ```bash
   npm run dev
   ```

### Build
```bash
npm run build
```

## Environment Variables

- `GEMINI_API_KEY` (preferred)
- `API_KEY` (fallback)

## Example topics to try

- `Prabal Goyal`
- `VoxturrLabs`
- `Next.js`
- `GraphQL`
- `Auto Server Client`
- `Playwright`

## Notes

- If you're on free-tier Gemini limits, you may hit temporary quota/rate limits.
- Model and prompt behavior can be tuned in `services/geminiService.ts`.

---

Built with focus and curiosity by **Prabal Goyal**.
