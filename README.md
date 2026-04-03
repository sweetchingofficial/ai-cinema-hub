# AI Cinema Hub

A Next.js 14 platform for AI-generated video content, built with TypeScript, Prisma, SQLite, and Tailwind CSS.

## Features

- **User Authentication**: Email/password and Google OAuth
- **Creator Studio**: Upload videos or generate with AI (mock integration)
- **Viewer Feed**: TikTok-style infinite scroll, search, filters
- **Admin Dashboard**: User management, content moderation, analytics
- **AI Video Generator**: Modal interface with prompt-based generation (mock by default)
- **Content Warnings**: Adult content, violence, language toggles
- **Series Support**: Multi-episode content

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS, custom UI components
- **Backend**: Next.js API routes
- **Database**: SQLite (Prisma ORM) - easily switch to PostgreSQL
- **Auth**: NextAuth.js
- **Storage**: Cloudinary (configure required)
- **UI**: Radix UI primitives (slot), class-variance-authority
- **Deployment**: Vercel recommended

## Quick Start

### 1. Install dependencies
```bash
cd ai-cinema-hub
npm install
```

### 2. Set up environment
Copy `.env.example` to `.env` and fill in:
- `DATABASE_URL="file:./dev.db"`
- `NEXTAUTH_SECRET` (generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL="http://localhost:3000"`
- (Optional) Google OAuth credentials: `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- (Optional) Cloudinary credentials for uploads: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- (Optional) AI: `RUNWAY_API_KEY` (currently unused), `AI_GENERATOR_ENABLED=true`

### 3. Database
```bash
npx prisma db push
npm run db:seed  # creates admin@aicinema.com / admin123
```

### 4. Run development server
```bash
npm run dev
```
Open http://localhost:3000

## Admin Access

- Email: `admin@aicinema.com`
- Password: `admin123`

## AI Generator

The AI generator is mocked by default. It shows a progress bar and returns a placeholder video URL. To integrate a real AI video service (e.g., RunwayML), modify `/api/ai/generate` to call their API using the provided `RUNWAY_API_KEY`.

## Cloudinary Upload

Uploads are handled via `/api/upload`. It requires Cloudinary credentials. If not set, the upload will fail.

## Project Structure

- `app/` - Next.js app directory (pages, layouts, API routes)
- `components/` - Reusable UI components
- `lib/` - Utilities (prisma client, utils)
- `prisma/` - Schema and migrations
- `public/` - Static assets
- `types/` - TypeScript type extensions

## Customization

- **Theme colors**: edit `tailwind.config.ts` (primary, dark colors)
- **Switch database**: update `prisma/schema.prisma` provider and `DATABASE_URL`
- **Add more genres**: edit the `genres` array in `app/creator-studio/page.tsx`

## Known Limitations

- Upload endpoint is basic; production needs validation, progress tracking, and error handling.
- AI generation is a mock; real integration requires external API.
- No email verification or password reset flows yet.
- Infinite scroll in Feed is not implemented (needs pagination).
- Video playback is not implemented (placeholder only).

## License

Proprietary - All rights reserved.
