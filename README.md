# CraftCV — Online Resume & CV Generator for Every Profession

CraftCV is a modern, browser-based resume and curriculum vitae (CV) builder engineered for professionals across **all** fields — including healthcare, teaching and academia, business/finance/HR/marketing, law, design and creative arts, skilled trades, students and freshers, technology, government/public service, and independent consulting.

![CraftCV Landing & Hero Screenshot Placeholder](./docs/screenshots/landing-hero.png)
![CraftCV Builder Split-Pane Screenshot Placeholder](./docs/screenshots/builder-workspace.png)
![CraftCV Template Gallery Screenshot Placeholder](./docs/screenshots/template-gallery.png)

---

## Features

- **11 Profession Domain Presets**: Selecting a field (Healthcare, Academia, Trades, Law, Business, Creative, Student/Fresher, Technology, Government, Freelance, General) automatically preselects relevant sections, section order, domain-tailored placeholders, writing tips, action verbs, and a suggested template.
- **Guided 14-Section Form Wizard**: Progress bar, horizontal stepper, inline Zod validation, character counters, and optional profile photo upload across:
  - Personal Information, Summary/Objective, Work Experience, Education, Skills, Projects, Certifications & Licenses, Achievements & Awards, Languages, Volunteering, Publications & Research, References, Interests & Hobbies, and user-defined **Custom Sections**.
- **Resume vs. Multi-Page CV Mode**: Switch between **1-Page Resume Mode** (with automatic overflow alerts if content spills onto page 2) and **Multi-Page CV Mode** for academic, medical, legal, and public-service CVs.
- **8 Pluggable Templates**:
  1. **Modern** — Top accent strip, pill skill badges, clean markers
  2. **Classic** — Centered formal header and crisp rules
  3. **Minimal** — Editorial two-column label rail with generous whitespace
  4. **Executive** — Full-width leadership banner header
  5. **Creative** — Two-column layout with tinted sidebar
  6. **Academic CV** — Scholarly layout with numbered publications
  7. **Fresher / Student** — Soft-tinted header callout highlighting education & capstones
  8. **ATS-Plain** — Pure single-column semantic layout for maximum ATS parser compatibility
- **Deep Customization Panel**: Accent color picker + 8 curated palettes, 7 font pairings (Inter, Poppins, Lato, Merriweather, Roboto, Playfair Display, Source Sans 3, Lora, Plus Jakarta Sans), font size, line spacing, margins, date format, A4 / US Letter paper size, drag-and-drop section reordering (`dnd-kit`), and per-section show/hide toggles.
- **Paginated Live Preview**: True A4/Letter sheet pagination with zoom controls (`Fit`, `+/-`) that stays print-white even when the app UI is in Dark Mode.
- **Selectable-Text PDF, Print View & JSON Backup**: Exports real, selectable, ATS-readable vector PDFs via `react-to-print`, includes a Full-Screen Print View modal, and supports `.json` export/import.
- **Smart Helpers & Multi-Resume Persistence**: Domain-specific action verbs, live Resume Strength checklist meter, one-click `"Load example"` per profession, and multi-resume CRUD (create, duplicate, rename, delete) saved automatically in `localStorage`.

---

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **State & Persistence**: Zustand (`persist` middleware with `localStorage`)
- **Forms & Validation**: `react-hook-form` + `@hookform/resolvers` + `zod`
- **Drag-and-Drop**: `@dnd-kit/core` + `@dnd-kit/sortable`
- **PDF & Print**: `react-to-print` (true selectable-text output)
- **Icons**: `lucide-react`

---

## Folder Structure

```text
src/
├── components/
│   ├── builder/
│   │   ├── forms/              # 14 section forms + ActionVerbHelper + SectionFormWrapper
│   │   ├── BuilderPage.tsx     # Main split workspace, mobile Edit/Preview tabs, Print View modal
│   │   ├── CustomizePanel.tsx  # Palette, fonts, spacing, margins, paper size, DnD section order
│   │   ├── PreviewPane.tsx     # Real-time paginated preview + zoom controls + print root
│   │   ├── ResumeStrengthMeter.tsx
│   │   ├── TemplateGalleryBar.tsx
│   │   ├── TopToolbar.tsx      # Multi-resume switcher, domain preset, mode toggle, JSON/PDF export
│   │   └── WizardStepper.tsx
│   ├── landing/
│   │   └── LandingPage.tsx     # Hero, live template carousel, 3-step strip, domain grid, FAQ, footer
│   └── templates/
│       ├── shared/
│       │   └── SectionRenderers.tsx  # Shared semantic section renderers & typography utilities
│       ├── AcademicTemplate.tsx
│       ├── AtsPlainTemplate.tsx
│       ├── ClassicTemplate.tsx
│       ├── CreativeTemplate.tsx
│       ├── ExecutiveTemplate.tsx
│       ├── FresherTemplate.tsx
│       ├── MinimalTemplate.tsx
│       ├── ModernTemplate.tsx
│       ├── TemplateRenderer.tsx
│       └── registry.ts         # Pluggable template registry
├── data/
│   ├── customizationOptions.ts # Palettes, 7 font pairings, margins, scales, paper sizes
│   ├── domains.ts              # 11 profession presets, placeholders & action verbs
│   └── sampleResumes.ts        # Realistic example data for every domain
├── schemas/
│   └── resumeSchema.ts         # Zod validation schemas for forms & JSON imports
├── store/
│   └── useResumeStore.ts       # Zustand store with multi-resume management & localStorage autosave
├── types/
│   └── resume.ts               # Shared TypeScript data contracts
├── utils/
│   ├── dateFormat.ts           # Date formatting helper
│   ├── exportJson.ts           # JSON export & Zod-validated import
│   └── strengthCalculator.ts   # Completeness score & checklist logic
├── App.tsx
├── index.css
└── main.tsx
```

---

## Setup & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables for MongoDB Atlas & AI Coach
cp .env.example .env
# Edit .env and add:
#   MONGODB_URI=<your MongoDB Atlas connection string>
#   JWT_SECRET=<any long random string>
#   AI_PROVIDER=gemini   (or "openai")
#   AI_API_KEY=<your Gemini or OpenAI API key>

# 3. Start both the frontend (5173) and backend API server (5000)
npm run dev

# 4. Build client + type-check server for production
npm run build

# 5. Preview the production frontend locally
npm run preview
```

### AI Resume Coach & Cloud Sync Endpoints

- `POST /api/auth/register` & `POST /api/auth/login`: JWT-authenticated user accounts backed by MongoDB Atlas (`bcryptjs` password hashing).
- `GET /api/resumes`, `PUT /api/resumes/:clientId`, `POST /api/resumes/sync`, `DELETE /api/resumes/:clientId`: Cloud persistence so users can sign in anytime to edit saved resumes.
- `POST /api/ai/analyze`: Server-side proxy to Gemini (`gemini-2.5-flash`) or OpenAI (`gpt-4o-mini`) returning a readiness score, missing section recommendations, 1-click summary rewrite, bullet upgrades, and missing keywords.

### ATS Compatibility Checker & Job Matcher (100% Client-Side)

CraftCV includes a modular, offline-capable ATS engine (`src/features/ats/`) that evaluates resumes locally in the browser without sending data to external servers:

- **Weighted Scoring & Gauge**: Computes an estimated 0–100 ATS score across 7 weighted categories (Contact Info, Section Structure, Keyword Match, Content Quality, Formatting Safety, Length & Density, and Spelling & Consistency) with prioritized Top 5 fixes and `"Fix it"` links that jump directly to the corresponding editor section.
- **Cross-Domain Job Description Matcher**: Client-side NLP tokenizer, stop-word filter, n-gram extractor, and TF-IDF weighting paired with domain dictionaries across Healthcare, Education, Law, Business, Creative, Skilled Trades, Students, Government, Freelance, Technology, and General professions. Highlights matched terms in live preview (never exported) and offers 1-click keyword insertion.
- **One-Click ATS-Safe Mode & Plain-Text View**: Switches layout, typography, date format (`MM/YYYY`), and photo settings to an ATS-safe single-column configuration (`ats-plain`), flags parser hazards, and previews exact reading-order plain text.
- **Smart Writing Suggestions**: Detects weak verbs with domain-tailored replacements, flags bullets lacking measurable outcomes, catches first-person pronouns/buzzwords/long sentences, and recommends missing standard sections for the selected profession.
- **Export Safeguards & ATS Report**: Warns before PDF export if the estimated ATS score is below 60, sets clean PDF metadata (`Full Name - Resume`), and exports a branded one-page **CraftCV ATS Report** PDF.
- **Local Score History**: Persists per-resume score snapshots in `localStorage` under `craftcv:ats-history`.

Run unit tests with:

```bash
npm test
```

---

## Data Schema Overview

Every resume or CV stored in CraftCV follows a single unified `ResumeDocument` schema (`src/types/resume.ts` and validated by `src/schemas/resumeSchema.ts`), persisted locally under `craftcv:resumes`:

- **`id`, `name`, `domain`, `mode`**: Document identity, chosen profession preset (`DomainId`), and `'resume' | 'cv'` mode.
- **`data` (`ResumeData`)**: Structured content across `personalInfo`, `summary`, `experience[]`, `education[]`, `skills[]`, `projects[]`, `certifications[]`, `awards[]`, `languages[]`, `volunteering[]`, `publications[]`, `references[]`, `referencesOnRequest`, `hobbies[]`, and `customSections[]`.
- **`customization` (`ResumeCustomization`)**: Presentation-only settings (`templateId`, `accentColor`, `fontPairing`, `fontSize`, `lineSpacing`, `margins`, `dateFormat`, `pageSize`, `sectionOrder[]`, `hiddenSections[]`, `showPhoto`).
- **`jobDescription` (optional `string`)**: Target job posting stored alongside the document for live client-side ATS keyword matching.

Because `data` and `customization` are strictly separated, switching templates or domains never loses user content.

---

## How to Add a New ATS Rule

1. Open the relevant category evaluator in `src/features/ats/rules/` (or add a new category file and register it in `src/features/ats/atsEngine.ts`).
2. Return an `AtsRuleResult` object with `{ id, category, label, status, weight, earnedPoints, message, fixTarget }` (`status` is `'pass' | 'warning' | 'fail'`).
3. Adjust category weights in `src/features/ats/config.ts` (`ATS_WEIGHTS_CONFIG`) so weights remain balanced across both `weightWithJd` and `weightWithoutJd` modes.

---

## How to Add a New Template

Templates are pluggable React components registered in `src/components/templates/registry.ts`:

1. **Add the template ID** to `TemplateId` in `src/types/resume.ts` and `resumeCustomizationSchema` in `src/schemas/resumeSchema.ts`.
2. **Create your component** (e.g., `src/components/templates/CompactTwoColTemplate.tsx`) accepting `TemplateProps` (`{ data, customization, mode }`). Use `getTemplateTypographyStyles`, `getVisibleOrderedSections`, and `SharedSectionBody` from `src/components/templates/shared/SectionRenderers.tsx` so your template automatically inherits font pairings, spacing, date formatting, drag-and-drop section ordering, and print page-break safety.
3. **Register it** by adding an entry `{ id, name, badge, description, bestFor, component }` to `TEMPLATE_REGISTRY` in `src/components/templates/registry.ts`. It will automatically appear in the Landing Page carousel, Template Gallery Modal, and live preview switcher.

---

## Time-Saving Features

- **12 Profession Packs (`src/data/packs/*.json`)**: Pick your field in **Choose your field** (`src/components/builder/FieldPickerModal.tsx`) to preview suggested designs and load tailored sample content with one-click **Clear examples**.
- **Smart Suggestions (`src/features/suggest/`)**: Debounced (`150ms`) fuzzy autofill (`fuse.js`) for job titles, companies, degrees, schools, skills, licenses, and languages, plus one-click **Suggested for you** skill chips and local frequency learning.
- **Multi-Format Downloads (`src/features/download/`)**: Download **PDF** (selectable text), **Word (.docx)** via `docx`, **Plain text (.txt)**, **Image (PNG)**, or a **1200×630 Share image**, with paper size, photo toggle, and filename editor.
- **Upload Your Old Resume (`src/features/import/`)**: Client-side PDF (`pdfjs-dist` in a Web Worker, with optional `tesseract.js` scan fallback), Word (`.docx` via `mammoth`), and `.txt` reader feeding into **Check what we found** (`ReviewScreen.tsx`).
- **Bring My LinkedIn (`src/features/import/LinkedInImportModal.tsx`)**: Import via LinkedIn's downloaded **ZIP** (`jszip` reading `Profile.csv`, `Positions.csv`, `Education.csv`, `Skills.csv`, `Certifications.csv`, `Languages.csv`, `Projects.csv`), **Profile PDF**, or **Paste text**.
- **Help Me Write (`src/features/ai/`)**: Sparkle button next to summary, job bullets, projects, and awards offering 3 rewritten options and one-tap **Shorten**, **Add numbers**, **Make stronger**, and **Simpler words**. Uses `VITE_AI_ENDPOINT` / `VITE_AI_API_KEY` when configured (with consent, streaming, retry, and rate limiting) and falls back to the built-in offline helper (`offlineHelper.ts`).

---

## How Saving Works

- **Account-First Online Saving**: Resumes are saved to your Firebase account (`users/{uid}/resumes/{resumeId}` in Cloud Firestore) 1 second after you stop typing, or anytime you click **Save**. Strict security rules (`firestore.rules`) ensure only you can read or edit your resumes.
- **Guest Carry-Over**: You can edit as a guest first; signing in or creating an account automatically saves your guest resume to your account.
- **Offline Queue & Local Copy**: A copy is always kept on your device so you can keep editing offline. Queued changes are saved online automatically when your connection returns.
- **Never Lose Work**: Deleting a resume moves it to **Recently deleted** for 30 days with an **Undo** toast and **Restore** button. Every edit also keeps up to 30 automatic **Past versions** so you can restore an earlier version anytime.


