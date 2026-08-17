# YouMusic — 3D Motion-Graphic Music Search Platform

## Overview
High-definition 3D motion-graphic company website for "YouMusic". Users search for a song/video name, the platform finds and streams it directly (audio + video, pre-muxed formats only).

## Deployment
- **Frontend**: Next.js on Vercel (serverless)
- **Backend**: Python FastAPI on Vercel serverless functions (`api/` directory)
- **Database**: Neon PostgreSQL (pooled via PgBouncer, async via asyncpg)
- **No ffmpeg, no background tasks, no local disk writes** — content streams directly through StreamingResponse

## Architecture
- Frontend (Next.js) → API rewrites → FastAPI on Vercel
- Auth: bcrypt password hashing, JWT in httpOnly cookies (cross-device persistence)
- yt-dlp Python API extracts stream URLs; FastAPI proxies via StreamingResponse
- Downloads logged per user in `downloads` table

## Key Decisions
- Pre-muxed formats only: avoids ffmpeg dependency entirely
- No disk writes: yt-dlp extracts URLs in-memory, aiohttp streams content through
- Serverless-compatible: all handlers are short-lived, stateless request/response
- Neon pooled connection for serverless (no persistent connections)
