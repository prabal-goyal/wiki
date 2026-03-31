<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Prabal Goyal - Infinite Portfolio

An interactive, AI-powered portfolio that feels like a tiny personal wiki.
Ask about skills, projects, and work impact, and get fast, contextual answers with a terminal-inspired UI.

## Why this is interesting

- It turns a static portfolio into a conversational experience.
- It streams responses for a snappy, live feel.
- It generates ASCII art headers per topic for personality.
- It is optimized for lower token usage and graceful API errors.

## Tech Stack

- React + TypeScript + Vite
- Gemini API via `@google/genai`
- Minimal, retro terminal-style UI

## Quick Start

**Prerequisites:**  Node.js

1. Install dependencies
   ```bash
   npm install
   ```
2. Add your API key in `.env`
   ```env
   GEMINI_API_KEY=your_key_here
   ```
   `API_KEY` is also supported.
3. Start development server
   ```bash
   npm run dev
   ```
4. Build for production
   ```bash
   npm run build
   ```

## Environment Variables

- `GEMINI_API_KEY` (recommended)
- `API_KEY` (fallback)

## What it can answer

- "Who is Prabal Goyal?"
- "What did he build at VoxturrLabs?"
- "How does he use GraphQL and Next.js?"
- "Tell me about Auto Server Client"

## Notes

- If you hit Gemini free-tier limits, wait briefly and retry.
- Model names can be changed from `services/geminiService.ts`.
