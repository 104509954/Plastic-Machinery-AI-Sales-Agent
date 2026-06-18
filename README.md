# Plastic Machinery AI Sales Agent

Production-ready Next.js demo for a plastic auxiliary machinery company. The app runs on Vercel, uses OpenAI for chat and embeddings, and stores documents, vector chunks, conversations, and sales leads in Supabase.

## Current Architecture

User browser -> Vercel-hosted Next.js app -> Next.js API routes -> OpenAI API -> Supabase PostgreSQL + pgvector

Optional document storage uses Supabase Storage bucket `documents`. If the bucket is not created, the upload API still saves document metadata and embedded chunks in Supabase.

## Project Inspection Summary

- Router: Next.js App Router, using `app/`.
- API routes: `app/api/chat/route.ts`, `app/api/upload/route.ts`, `app/api/leads/route.ts`.
- Previous local storage: SQLite and local JSON vector store.
- Production storage now: Supabase tables and pgvector.
- Upload parsing: PDF, DOCX, TXT, and MD through `lib/documents.ts`.
- Vector search: `lib/vector-search.ts` calls Supabase RPC `match_document_chunks`.
- Server-only secrets: `OPENAI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.

## Environment Variables

Create `.env.local` locally and add these values:

```bash
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=documents
NEXT_PUBLIC_APP_NAME="Plastic Machinery AI Sales Agent"
```

Never expose `OPENAI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in client components. This project only reads them in server-side API/data modules.

## Supabase Setup

1. Go to [supabase.com](https://supabase.com).
2. Create a new project.
3. Open the project dashboard.
4. Copy the Project URL.
5. Copy the anon/public key.
6. Copy the service role key and keep it private.
7. Open SQL Editor.
8. Paste and run `supabase/schema.sql`.
9. Confirm the `vector` extension is enabled.
10. Optional: create a public Storage bucket named `documents`.

The schema creates:

- `leads`
- `documents`
- `document_chunks`
- `conversations`
- `match_document_chunks(query_embedding vector(1536), match_count int)`

## Install And Run Locally

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

## Build Check

```bash
npm run build
```

The build should pass before pushing to GitHub or deploying to Vercel.

## GitHub Deployment Commands

```bash
git init
git add .
git commit -m "Prepare production deployment with Supabase"
git branch -M main
git remote add origin <MY_GITHUB_REPO_URL>
git push -u origin main
```

Make sure `.env`, `.env.local`, `database/*.sqlite`, and `vectorstore/*.json` are not committed.

## Vercel Browser Steps

1. Go to [vercel.com](https://vercel.com).
2. Click **Add New...** / **New Project**.
3. Import your GitHub repository.
4. Select the project.
5. Keep Framework Preset as **Next.js**.
6. Add environment variables:
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL`
   - `OPENAI_EMBEDDING_MODEL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_APP_NAME`
7. Click **Deploy**.
8. Open the public Vercel URL after deployment finishes.

## Production Testing Checklist

- Home page loads on the Vercel public URL.
- Chat page sends messages.
- OpenAI answer returns correctly.
- Upload document works.
- `documents` table receives document metadata.
- `document_chunks` receives chunks with 1536-dimension embeddings.
- Chat answer uses uploaded document context and shows source references.
- Lead is extracted and appears in `/leads`.
- `/admin` shows document count, chunk count, lead count, and recent conversations.
- Browser page source and console do not show `OPENAI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY`.

## Major Files

- `supabase/schema.sql`: PostgreSQL schema, pgvector extension, tables, indexes, and RPC search function.
- `lib/supabase/admin.ts`: server-only Supabase admin client using service role key.
- `lib/supabase/server.ts`: public Supabase client factory for non-secret use.
- `lib/vector-search.ts`: document chunking, embedding storage, pgvector retrieval, and RAG context builder.
- `lib/supabase-data.ts`: leads, conversations, documents, and admin stats.
- `lib/ai.ts`: OpenAI chat flow, RAG prompt, lead extraction, and conversation persistence.
- `app/api/upload/route.ts`: production upload/indexing API.
- `app/api/chat/route.ts`: production RAG chat API.
- `app/leads/page.tsx`: Supabase leads view with filters.
- `app/admin/page.tsx`: Supabase admin dashboard.

## Notes

- `text-embedding-3-small` produces 1536-dimensional embeddings, so `document_chunks.embedding` uses `vector(1536)`.
- The app no longer depends on local SQLite, local uploaded document paths, or a local JSON vector store for production behavior.
- Existing sample files in `docs/` are reference/demo content. Production uploads go through Supabase-backed APIs.
