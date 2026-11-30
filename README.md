# CraftCV: Online Resume & CV Generator for Every Profession

CraftCV is a modern, browser-based resume and curriculum vitae (CV) builder for professionals in **every** field: healthcare, teaching and academia, business/finance/HR/marketing, law, design and creative arts, skilled trades, students and freshers, technology, government/public service, and freelance consulting.

---

## Features

### Building
- **11 Profession Presets**: Healthcare, Academia, Skilled Trades, Law, Business, Creative, Student/Fresher, Technology, Government, Freelance and General. Each preselects relevant sections, section order, placeholders, writing tips, action verbs and a suggested template.
- **Guided 14-Section Form Wizard**: Progress bar, stepper, inline Zod validation, character counters and optional photo upload. Sections: Personal Info, Summary, Experience, Education, Skills, Projects, Certifications & Licenses, Achievements & Awards, Languages, Volunteering, Publications & Research, References, Interests & Hobbies, and **Custom Sections**.
- **Resume vs. CV Mode**: 1-page Resume mode (with overflow alerts) or multi-page CV mode for academic, medical, legal and public-service documents.
- **8 Pluggable Templates**: Modern, Classic, Minimal, Executive, Creative, Academic CV, Fresher/Student and ATS-Plain.
- **Deep Customization**: Accent colors and curated palettes, font pairings (Inter, Poppins, Lato, Merriweather, Roboto, Playfair Display, Source Sans 3, Lora, Plus Jakarta Sans), font size, line spacing, margins, date format, A4 / US Letter, drag-and-drop section reordering and per-section show/hide.
- **Paginated Live Preview**: True A4/Letter pagination with zoom controls. The sheet stays print-white even in dark mode.

### Smart Assistance
- **Smart Suggestions**: Debounced fuzzy autofill (`fuse.js`) for job titles, companies, degrees, schools, skills, licenses and languages, plus "Suggested for you" skill chips and local frequency learning.
- **Help Me Write**: A sparkle button beside the summary, job bullets, projects and awards offers 3 rewrites and one-tap **Shorten**, **Add numbers**, **Make stronger** and **Simpler words**. It uses your configured AI endpoint and falls back to a built-in offline helper.
- **Resume Strength Meter**: A live completeness checklist.
- **Profession Packs**: Pick your field and load tailored sample content, then remove it with one-click **Clear examples**.

### ATS Compatibility Checker & Job Matcher (100% client-side)
- **Weighted ATS Score (0–100)** across 7 categories: Contact Info, Section Structure, Keyword Match, Content Quality, Formatting Safety, Length & Density, and Spelling & Consistency. It lists the Top 5 fixes with "Fix it" links that jump to the right editor section.
- **Job Description Matcher**: Tokenizer, stop-word filter, n-grams and TF-IDF weighting with domain dictionaries. Matched terms are highlighted in the preview (never exported), with 1-click keyword insertion.
- **ATS-Safe Mode & Plain-Text View**: Switches to a single-column layout with `MM/YYYY` dates and no photo, and previews the exact reading-order text.
- **Smart Writing Suggestions**: Weak-verb replacements, bullets missing measurable outcomes, first-person pronouns, buzzwords and long sentences.
- **Export Safeguards & ATS Report**: Warns before export if the score is below 60, sets clean PDF metadata (`Full Name - Resume`) and exports a one-page **CraftCV ATS Report** PDF.
- **Local Score History**: Per-resume snapshots in `localStorage` (`craftcv:ats-history`).

### Import
- **Upload Your Old Resume**: PDF (`pdfjs-dist` in a Web Worker, with optional `tesseract.js` OCR fallback), Word (`.docx` via `mammoth`) and `.txt`, followed by a **Check what we found** review screen.
- **Bring My LinkedIn**: Import a LinkedIn data ZIP (`jszip` reading `Profile.csv`, `Positions.csv`, `Education.csv`, `Skills.csv`, `Certifications.csv`, `Languages.csv`, `Projects.csv`), a Profile PDF, or pasted text.
- **JSON Backup**: Export and Zod-validated import.

### Export
- **PDF** with real, selectable, ATS-readable text (via `react-to-print`)
- **Word (.docx)** via `docx`
- **Plain text (.txt)**
- **Image (PNG)** and a **1200×630 Share image**
- Options for paper size, photo toggle and filename, plus a full-screen Print View

### Saving & Accounts
- **Account-First Online Saving**: Resumes sync to your Firebase account (`users/{uid}/resumes/{resumeId}` in Cloud Firestore) 1 second after you stop typing, or when you click **Save**. Security rules (`firestore.rules`) ensure only you can read or edit your resumes.
- **Guest Carry-Over**: Edit as a guest first. Signing in or creating an account saves your guest resume automatically.
- **Offline Queue & Local Copy**: A copy always stays on your device, and queued changes sync when you're back online.
- **Never Lose Work**: Deleted resumes go to **Recently deleted** for 30 days with an **Undo** toast and **Restore** button. Up to 30 automatic **Past versions** per resume can be restored at any time.
- **Multi-Resume Management**: Create, duplicate, rename and delete resumes.

---

## Tech Stack

| Area | Tools |
| --- | --- |
| Framework | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| State | Zustand (`persist` with `localStorage`) |
| Forms & Validation | `react-hook-form`, `@hookform/resolvers`, `zod` |
| Drag-and-Drop | `@dnd-kit/core`, `@dnd-kit/sortable` |
| Auth & Cloud Sync | Firebase Authentication, Cloud Firestore |
| PDF & Print | `react-to-print` |
| Word Export | `docx` |
| Import | `pdfjs-dist`, `tesseract.js`, `mammoth`, `jszip` |
| Search / Autofill | `fuse.js` |
| Icons | `lucide-react` |
| AI (optional) | Gemini / OpenAI via configurable endpoint |

---

## Folder Structure

```text
src/
├── components/
│   ├── builder/
│   │   ├── forms/              # 14 section forms + ActionVerbHelper + SectionFormWrapper
│   │   ├── BuilderPage.tsx     # Split workspace, mobile Edit/Preview tabs, Print View modal
│   │   ├── CustomizePanel.tsx  # Palette, fonts, spacing, margins, paper size, DnD order
│   │   ├── FieldPickerModal.tsx
│   │   ├── PreviewPane.tsx     # Paginated live preview + zoom + print root
│   │   ├── ResumeStrengthMeter.tsx
│   │   ├── TemplateGalleryBar.tsx
│   │   ├── TopToolbar.tsx      # Resume switcher, domain preset, mode toggle, export
│   │   └── WizardStepper.tsx
│   ├── landing/
│   │   └── LandingPage.tsx     # Hero, template carousel, 3-step strip, domain grid, FAQ
│   └── templates/
│       ├── shared/SectionRenderers.tsx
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
│   ├── packs/*.json            # Profession packs
│   ├── customizationOptions.ts
│   ├── domains.ts
│   └── sampleResumes.ts
├── features/
│   ├── ai/                     # Help Me Write + offline helper
│   ├── ats/                    # ATS engine, rules, config, job matcher
│   ├── download/               # PDF, DOCX, TXT, PNG, share image
│   ├── import/                 # Resume upload, LinkedIn import, ReviewScreen
│   └── suggest/                # Fuzzy autofill & suggestions
├── schemas/resumeSchema.ts     # Zod schemas for forms & JSON imports
├── store/useResumeStore.ts     # Multi-resume store + autosave
├── types/resume.ts             # Shared TypeScript contracts
├── utils/                      # dateFormat, exportJson, strengthCalculator
├── App.tsx
├── index.css
└── main.tsx
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Start the dev server
npm run dev

# 4. Run unit tests
npm test

# 5. Production build
npm run build

# 6. Preview the production build
npm run preview
```

### Environment Variables

```bash
# Firebase (Authentication + Cloud Firestore)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Optional: AI "Help Me Write" (falls back to the offline helper if unset)
VITE_AI_ENDPOINT=
VITE_AI_API_KEY=
```

Deploy the Firestore security rules from `firestore.rules` so each user can only access their own resumes.

---

## Data Schema Overview

Every resume or CV follows a single `ResumeDocument` schema (`src/types/resume.ts`, validated by `src/schemas/resumeSchema.ts`):

- **`id`, `name`, `domain`, `mode`**: identity, profession preset (`DomainId`) and `'resume' | 'cv'`.
- **`data` (`ResumeData`)**: `personalInfo`, `summary`, `experience[]`, `education[]`, `skills[]`, `projects[]`, `certifications[]`, `awards[]`, `languages[]`, `volunteering[]`, `publications[]`, `references[]`, `referencesOnRequest`, `hobbies[]`, `customSections[]`.
- **`customization` (`ResumeCustomization`)**: `templateId`, `accentColor`, `fontPairing`, `fontSize`, `lineSpacing`, `margins`, `dateFormat`, `pageSize`, `sectionOrder[]`, `hiddenSections[]`, `showPhoto`.
- **`jobDescription` (optional)**: target job posting for live ATS keyword matching.

Content (`data`) and presentation (`customization`) are strictly separated, so switching templates or domains never loses user content.

---

## Extending CraftCV

### Add a New Template
1. Add the ID to `TemplateId` in `src/types/resume.ts` and to `resumeCustomizationSchema` in `src/schemas/resumeSchema.ts`.
2. Create the component (e.g. `CompactTwoColTemplate.tsx`) accepting `TemplateProps` (`{ data, customization, mode }`). Use `getTemplateTypographyStyles`, `getVisibleOrderedSections` and `SharedSectionBody` from `shared/SectionRenderers.tsx` to inherit fonts, spacing, date formats, section ordering and print page-break safety.
3. Register `{ id, name, badge, description, bestFor, component }` in `TEMPLATE_REGISTRY` (`registry.ts`). It appears automatically in the landing carousel, template gallery and live preview switcher.

### Add a New ATS Rule
1. Open the relevant evaluator in `src/features/ats/rules/` (or add a category file and register it in `src/features/ats/atsEngine.ts`).
2. Return an `AtsRuleResult`: `{ id, category, label, status, weight, earnedPoints, message, fixTarget }`, where `status` is `'pass' | 'warning' | 'fail'`.
3. Adjust weights in `src/features/ats/config.ts` (`ATS_WEIGHTS_CONFIG`) so `weightWithJd` and `weightWithoutJd` stay balanced.

---

## Privacy

ATS analysis, resume parsing and suggestions run **entirely in your browser**. Your data is sent to a server only for account sync (Firebase) and, if you configure it, the optional AI writing helper, and only with your consent.

---

## License

Add your license here (e.g. MIT).
