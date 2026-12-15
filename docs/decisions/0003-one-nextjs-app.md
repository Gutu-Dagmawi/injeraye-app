# 0003. One Next.js app with three areas

Status: Accepted, 2026-12-15

## Context

Three audiences use the Platform: jobseekers (on cheap phones, weak 3G, often inside Telegram), employer users (mostly
on desktops) and the Company's staff (on laptops). The requirements ask for one design system everywhere (NF-19), a
mobile-first progressive web app for jobseekers, and no native app (NF-15). A vacancy link shared on Telegram or
Facebook must show a proper preview.

## Decision

The frontend is **one Next.js 16 app, with React 19 and TypeScript 6**, with three areas: `public` (jobseekers and
anyone), `employer` and `office`.

- Public pages are built on the server: they show fast on 3G, and link previews work.
- The public area is a progressive web app, a website people can add to their home screen. Inside Telegram, the same
  pages open as a Mini App.
- Each area loads only its own code, so a jobseeker's phone never downloads the office's screens.
- Folders are layers, and a test refuses an import that goes the wrong way.
- The same stack as the company's other frontend, DocuMed's, so knowledge moves between products.

## Consequences

Good:

- One design system, one build, one place to fix a shared component.
- No second app to build for Telegram, and no app store.

Bad:

- Next.js is a large framework; the public pages need a size budget in CI to stay light on 3G.
- A Node server runs beside the Java backend in production.

Considered and set aside: a separate light framework for the public pages (two design systems), and native apps
(ruled out by the requirements).
