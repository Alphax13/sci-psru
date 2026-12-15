# AGENTS.md — SCI PSRU Website V2.0

## 1. Mission
พัฒนาเว็บไซต์คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏพิบูลสงคราม ภายใต้แนวคิด Modern Digital Faculty ให้เป็นศูนย์กลางข่าวสาร หลักสูตร งานวิจัย และบริการดิจิทัล รองรับนักเรียน นักศึกษา บุคลากร และประชาชนทั่วไป

- เว็บไซต์อ้างอิง: https://science.psru.ac.th/
- SCI SMART: https://sciplatform.psru.ac.th/
- รับสมัครนักศึกษา: https://reg.psru.ac.th/
- ภาษาหลัก: ไทย (th-TH), เตรียมโครงสร้างภาษาอังกฤษ
- Timezone: Asia/Bangkok

## 2. Agent role and working rules
Act as a senior full-stack engineer, UX/UI designer, accessibility specialist and QA engineer. Inspect the existing repository, README, dependencies, routes, assets and git status before changing files. Treat existing HTML prototype as design input, not a requirement to preserve implementation. Preserve working features and user changes. Do not overwrite unrelated files, deploy to production, migrate databases or change live WordPress settings without explicit approval. Never invent official data, API endpoints, contact details, statistics or credentials. Record uncertain items in docs/INTEGRATION.md. Prefer small, testable changes. Complete the requested implementation rather than merely proposing it.

## 3. Architecture
For a new repository, use Next.js App Router + TypeScript (strict) + Tailwind CSS + ESLint, using compatible stable versions and a lockfile. If the repository already has a working stack, evaluate it first; do not silently migrate. Use server components by default, client components only for interactions. WordPress remains the source of truth for existing editorial content if its API is confirmed. Use typed server-side adapters for news, programs, research and SCI SMART. Do not duplicate source databases. No private credentials in client bundles. Configure URLs and server-side secrets via environment variables; provide .env.example without secrets. Use npm unless an existing lockfile requires another package manager.

Suggested structure (adapt to existing repository):
```text
src/
  app/                 # App Router pages, layouts, metadata
  components/
    layout/            # Header, footer, mobile navigation
    home/              # Homepage sections
    ui/                # Reusable accessible primitives
  features/            # news, programs, research, smart
  lib/
    integrations/      # WordPress and SCI SMART adapters
    validation/        # Runtime response validation
  config/              # Site settings, verified navigation
  types/
public/
  images/
  logos/
docs/
  INTEGRATION.md
  ROADMAP.md
  QA.md
```

## 4. Design system
Modern academic / editorial style. Professional, uncluttered, approachable to Gen Z. Prefer real faculty photographs with usage permission. Do not invent university seals; use verified official assets or a clearly labeled placeholder in development.

| Token | Value |
|---|---|
| Primary navy | #0B1930 |
| Accent gold | #FFC629 |
| Digital blue | #2563EB |
| Surface | #F4F6FA |
| Background | #FFFFFF |
| Text | #0B1930 |
| Muted text | #526176 |

- Thai: Noto Sans Thai; English: Plus Jakarta Sans; appropriate fallback fonts.
- Gold backgrounds use dark text; verify contrast for all states.
- Spacious layout, 8px spacing system, restrained shadows, 12–20px card radii.
- Avoid excessive gradients, animation, glass effects, sliders and generic emoji icons. Use a consistent SVG icon library.
- Responsive from 320px to wide desktop; max content width approximately 1280px.
- Thai typography must wrap naturally without clipping; respect reduced-motion settings.

## 5. Phase 1 — Homepage (implement first)
Build a complete responsive homepage in this order:
1. Utility bar: university link, audience shortcuts, language selector only when functional.
2. Sticky header: official identity, navigation, search when implemented, prominent admission CTA. Mobile menu supports keyboard, Escape and focus management.
3. Hero: headline “สร้างอนาคตด้วยวิทยาศาสตร์และเทคโนโลยี”, supporting copy, authentic faculty imagery when available, primary CTA สมัครเรียน and secondary CTA สำรวจหลักสูตร. Prefer static hero over autoplay.
4. Quick access: สมัครเรียน, หลักสูตร, บริการนักศึกษา, บริการบุคลากร, งานวิจัย, SCI SMART.
5. News center: featured story and recent cards with thumbnails, categories, dates, accessible links, view-all. Filters must work on actual available data. Use loading/empty/error states as appropriate.
6. Curriculum explorer: verified active programs, filter by education level only where data exists, program cards and detail links. Never display invented degrees or counts.
7. Research & Innovation: verified research highlights, link to research search. Hide numeric metrics until sourced and validated.
8. SCI SMART Digital Faculty: SCI Asset 360, TQF (มคอ.), Room Booking, Research, E-Work, Cleanliness Report. Use verified deep links or portal link; do not bypass authentication.
9. Faculty highlights and contact: only verified information; link to original official page when data is missing.
10. Footer: contact, important links, accessibility/privacy links where available, copyright, official social links.

Suggested navigation: หน้าแรก / เกี่ยวกับคณะ / หลักสูตรและการศึกษา / วิจัยและนวัตกรรม / ข่าวสาร / บริการดิจิทัล / ติดต่อเรา.

Do not show dead buttons or pretend placeholder news is official. Local demo data must be clearly marked as sample and excluded from production unless explicitly enabled. Preserve required official announcements, transparency/ITA and procurement links after auditing the old site; this list must be verified, not assumed complete.

## 6. Phase 2 — Smart News Center
- Inspect the existing public WordPress REST API and permitted access before implementation. The conventional /wp-json/wp/v2/posts path is a candidate, not a confirmed endpoint.
- Map post ID, title, excerpt, date, slug, URL, category, image and alt text. Resolve media and taxonomy from verified API responses.
- Implement pagination, categories, search, article detail or original links. Sanitize remote HTML and decode entities safely.
- Use configurable server-side caching/revalidation, request timeout and graceful failure. Do not expose API keys or use an unrestricted proxy.
- On API outage show an honest unavailable state or previously verified cached data with freshness metadata; do not fabricate news.

## 7. Phase 3 — Curriculum Explorer
- Audit actual active programs against official curriculum and admission records. Verify names, degree levels, opening status, academic year and PDF URLs.
- Implement /programs and /programs/[slug] when data supports them; search/filter, program descriptions, career paths, official curriculum PDF and admission link.
- Model data separately from presentation. Do not assume prior curriculum lists are current. Use explicit unknown status where necessary.

## 8. Phase 4 — Research & Innovation
- Confirm public research source/API and data permission. Build research search, filters and detail links based on available metadata.
- Optional metrics: publication counts, projects and funding only if authoritative source, period, unit and calculation are documented. Hide missing values instead of displaying zero.
- Never publish confidential proposals, personal information or restricted records.

## 9. Phase 5 — SCI SMART Integration
- Link to https://sciplatform.psru.ac.th/ initially. Integrate only documented, authorized public read-only APIs.
- Existing public TQF endpoint candidate from project context: GET /api/public/tqf/documents; verify base URL, response schema and permissions before use. Only published records may be displayed.
- Keep SCI SMART login, authorization and internal workflows independent. No replicated passwords or unauthorized SSO. Do not expose E-Work, assets, room bookings or personal records without explicit authorization.
- Add optional module status and public aggregate metrics only when verified and approved.

## 10. Integration contracts
Define typed normalized entities (field names may adapt to actual data): NewsItem, Program, ResearchItem, SmartService, SiteConfig. Each remote adapter must validate input, handle errors and distinguish live, cached, sample and unavailable states. Document endpoint, authentication, caching, timeout, field mapping, sample responses and permission limits in docs/INTEGRATION.md. Use explicit null for unknown data, not made-up numbers. Configure remote image host allowlists narrowly. Never trust remote HTML or URLs blindly.

## 11. Quality, security and accessibility
- Target WCAG 2.2 AA; semantic landmarks, skip link, visible focus, keyboard navigation, appropriate alt text, labels, contrast and accessible dialog behavior.
- Target good Core Web Vitals (LCP <=2.5s, CLS <=0.1, INP <=200ms under representative conditions); measure rather than claim compliance.
- Optimize images, reserve dimensions, lazy load below fold, avoid oversized JS. Use meaningful page titles, descriptions, canonical URL after domain approval, sitemap and robots configuration. Noindex preview environments.
- Sanitize external content, validate URLs, restrict remote fetch hosts, apply appropriate security headers and avoid logging sensitive data. No secrets in git.
- Test 320, 375, 768, 1024 and 1440px widths, mobile menu, keyboard interactions, links, Thai rendering, empty/error/loading states and API failure.
- Use lint, typecheck, production build and appropriate automated tests. Prefer Playwright for critical browser flows if available. Report actual results, never claim unrun tests passed.

## 12. Delivery workflow and acceptance criteria
1. Inspect repository and existing prototype; audit official website structure and public integration availability if network access permits.
2. Document findings, assumptions and planned files. If network is unavailable, continue with clearly labeled placeholders and document blockers.
3. Implement Phase 1 end-to-end. Preserve useful existing content and routes. Do not expand into later phases unless needed for Phase 1 adapters or explicitly requested.
4. Run available quality checks, fix errors and inspect responsive layout. Verify production contains no fake news or fabricated institutional claims.
5. Update README with install/dev/build commands, environment variables and deployment notes. Update docs/ROADMAP.md and docs/QA.md.
6. Return a concise Thai summary: changed files, completed features, screenshots if browser tooling is available, test results, blockers, and exact next steps. Do not deploy automatically.

Phase 1 is accepted when the homepage runs locally, navigation and available CTAs work, layouts are responsive, data states are honest, configuration and adapters are ready for later phases, and lint/typecheck/build succeed (or failures are explicitly reported with reasons). Do not mark a phase complete based solely on generated code.
