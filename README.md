# Banafee — Company Website

A premium black · grey · gold website for **Banafee** (Banafee Xpress & Banafee Mart),
built from the official company profile.

**Where Quality Meets Trust** — halal food & retail group, heritage since 1970.

## Highlights

- **Cinematic one-page experience** — smooth momentum scrolling (Lenis), GSAP
  ScrollTrigger reveals, parallax, animated counters, a pinned horizontal
  gallery of all 12 investment/outlet formats, gold-detail card interactions
  and a custom gold cursor.
- **All company-profile content** — about, mission/vision/values, both brands,
  heritage timeline (1970 → today), leadership (founders Sheikh Abu Bakar bin
  Ahmad Banafee & Shakib Abu Bakar Banafee; executive directors Abu Bakar
  Banafee bin Shakib & Davi Banafee bin Shakib), market potential, strategy,
  12 franchise formats + RM300K franchise package, growth & 5-year forecast,
  business model, footprint gallery (Ampang · CIQ · Mart · Saudi Arabia · JPO)
  and contact.
- **Multilingual** — English (default) and hand-written Bahasa Melayu, plus a
  translate menu covering 20+ other languages (machine translation).
- **Blog + Admin dashboard** — `/admin` (password-protected) lets you write,
  edit and delete stories with markdown + live preview, and upload images.
- **SEO-ready** — `sitemap.xml`, `robots.txt`, canonical URLs, Open Graph +
  Twitter cards, JSON-LD structured data (Organization, Restaurant,
  BlogPosting), web manifest.
- **Secure** — CSP + HSTS + frame/clickjacking protection headers, httpOnly
  signed admin sessions, login rate-limiting, strict upload validation.
- **Fast** — static/ISR rendering, self-hosted fonts, WebP assets (~2 MB for
  the whole image library), ~180 kB first-load JS.

## Development

```bash
npm install
cp .env.example .env.local   # set ADMIN_PASSWORD for the admin area
npm run dev                  # http://localhost:3000
```

## Deployment (Vercel — free tier works)

1. Import this repository at vercel.com → *New Project* (defaults are fine).
2. Add environment variables (Project → Settings → Environment Variables):

   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_SITE_URL` | your live URL, e.g. `https://www.banafeemart.com` |
   | `ADMIN_PASSWORD` | a long random password for `/admin` |
   | `AUTH_SECRET` | any long random string |
   | `GITHUB_TOKEN` | fine-grained PAT with **Contents: Read & write** on this repo |
   | `GITHUB_REPO` | `abuzar0021/banafee` |
   | `GITHUB_BRANCH` | the production branch (e.g. `main`) |

3. Deploy. Done.

Why the GitHub variables? Serverless filesystems are read-only, so the admin
dashboard saves blog posts and uploads by **committing them to this repo**
(`content/posts`, `content/uploads`). Every post is version-controlled and
survives redeploys. On a normal Node server (or locally) you can leave them
empty — content is written to disk instead.

## Admin dashboard

Open `/admin`, sign in with `ADMIN_PASSWORD`:

- **Blog Posts** — create/edit/delete; markdown editor with preview; cover
  picker from the media library or site images. Published posts appear on
  `/blog`, the home "News" section and the sitemap within ~5 minutes.
- **Media** — upload JPEG/PNG/WebP/GIF/AVIF (max 5 MB), copy URLs for use as
  covers or inside markdown.

## Content structure

```
content/posts/*.md      blog posts (frontmatter: title, date, excerpt, cover, tags)
content/uploads/        admin-uploaded images (served at /media/<name>)
public/images/          brand/site imagery extracted from the company profile
src/lib/i18n.ts         all site copy — English + Bahasa Melayu
```

## Tech stack

Next.js 15 (App Router) · React 19 · Tailwind CSS 4 · GSAP ScrollTrigger ·
Lenis · TypeScript · marked + gray-matter · jose (JWT sessions)
