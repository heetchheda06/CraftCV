# CraftCV – Online Resume & CV Generator for Every Profession

**CraftCV** is a modern, browser-based resume and CV builder designed for professionals, students, freshers, academics, and individuals across every industry. It combines profession-specific guidance, customizable templates, AI-powered writing assistance, ATS compatibility analysis, document import/export, and cloud synchronization to help users create professional resumes with ease.

🌐 **Live Demo:** [https://craftcv.web.app/](https://craftcv.web.app/)

---

## ✨ Features

### 📝 Resume Building & Customization

- **11 Profession Presets:** Healthcare, Academia, Skilled Trades, Law, Business, Creative, Student/Fresher, Technology, Government, Freelance and General.
- **14-Section Guided Wizard:** Personal Information, Summary, Experience, Education, Skills, Projects, Certifications, Achievements, Languages, Volunteering, Publications, References, Interests and Custom Sections.
- **Resume & CV Modes:** Create concise, one-page resumes or detailed, multi-page CVs.
- **8 Professional Templates:** Modern, Classic, Minimal, Executive, Creative, Academic CV, Fresher/Student and ATS-Plain.
- **Advanced Customization:** Fonts, accent colors, spacing, margins, page sizes, date formats and section visibility.
- **Drag-and-Drop Section Ordering:** Arrange resume sections according to your preferences.
- **Live Paginated Preview:** Preview resumes with real A4 or US Letter pagination and zoom controls.

### 🤖 Smart Writing Assistance

- **Help Me Write:** Generate three alternative versions of summaries, experience bullets, projects and achievements.
- **Writing Actions:** Shorten, add numbers, make stronger or simplify content.
- **Offline Writing Helper:** Built-in writing assistance when the AI endpoint is unavailable.
- **Smart Suggestions:** Fuzzy autofill suggestions for job titles, companies, degrees, schools, skills, licenses and languages.
- **Suggested Skills:** Profession-specific skill suggestions and locally learned preferences.
- **Resume Strength Meter:** Real-time checklist to track resume completeness.
- **Profession Packs:** Load tailored example content for different industries.

### 🎯 ATS Compatibility Checker & Job Matcher

- **Weighted ATS Score (0–100):** Evaluates resumes across seven categories:
  - Contact Information
  - Section Structure
  - Keyword Match
  - Content Quality
  - Formatting Safety
  - Length & Density
  - Spelling & Consistency
- **Top 5 Improvement Suggestions:** Actionable recommendations with direct navigation to relevant editor sections.
- **Job Description Matching:** Uses tokenization, stop-word filtering, n-grams and TF-IDF weighting to identify relevant keywords.
- **Keyword Highlighting:** Highlights matched terms in the live preview without affecting exported documents.
- **One-Click Keyword Insertion:** Add missing relevant keywords directly into your resume.
- **ATS-Safe Mode:** Single-column layout, standardized dates and no profile photo.
- **Plain-Text Preview:** Inspect the exact reading order of your resume.
- **Smart Writing Analysis:** Detects weak verbs, missing measurable results, first-person pronouns, buzzwords and long sentences.
- **ATS Report Export:** Generate a dedicated ATS analysis PDF.
- **Local Score History:** Track previous ATS scores for each resume.

### 📥 Resume & LinkedIn Import

- **PDF Import:** Extract text using PDF.js with optional OCR support.
- **Word Import:** Import `.docx` documents using Mammoth.
- **Text Import:** Import plain-text resumes.
- **OCR Support:** Extract text from scanned documents using Tesseract.js.
- **LinkedIn Import:** Import LinkedIn profile data from a ZIP archive, profile PDF or pasted text.
- **Import Review Screen:** Review and verify extracted information before adding it to your resume.
- **JSON Backup:** Export and import validated resume data.

### 📤 Export & Download

Export your resumes in multiple formats:

- PDF with selectable, ATS-readable text.
- Microsoft Word (`.docx`).
- Plain Text (`.txt`).
- PNG image.
- 1200 × 630 social sharing image.
- Full-screen Print View.

Additional export options include paper size, photo visibility and custom filenames.

### ☁️ Saving, Accounts & Data Recovery

- **Firebase Authentication:** Secure account-based access.
- **Cloud Synchronization:** Automatically sync resumes to Cloud Firestore.
- **Autosave:** Automatically save changes after typing stops.
- **Guest Mode:** Start creating resumes without an account.
- **Guest Carry-Over:** Automatically save guest resumes after signing in.
- **Offline Queue:** Queue changes when offline and sync when connectivity returns.
- **Local Copy:** Keep a copy of resume data on your device.
- **Recently Deleted:** Recover deleted resumes within 30 days.
- **Version History:** Restore up to 30 previous versions per resume.
- **Multi-Resume Management:** Create, duplicate, rename and delete resumes.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Framework | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4 |
| State Management | Zustand, Zustand Persist |
| Forms | React Hook Form |
| Validation | Zod |
| Drag & Drop | @dnd-kit/core, @dnd-kit/sortable |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| PDF & Printing | react-to-print |
| Word Export | docx |
| PDF Import | pdfjs-dist |
| OCR | tesseract.js |
| Word Import | mammoth |
| ZIP Parsing | jszip |
| Search & Suggestions | fuse.js |
| Icons | lucide-react |
| AI Integration | Gemini / OpenAI via configurable endpoint |

---

## 📂 Project Structure

```text
src/
├── components/
│   ├── builder/
│   │   ├── forms/
│   │   │   ├── PersonalInfoForm
│   │   │   ├── SummaryForm
│   │   │   ├── ExperienceForm
│   │   │   ├── EducationForm
│   │   │   ├── SkillsForm
│   │   │   ├── ProjectsForm
│   │   │   └── OtherSectionForms
│   │   ├── BuilderPage.tsx
│   │   ├── CustomizePanel.tsx
│   │   ├── FieldPickerModal.tsx
│   │   ├── PreviewPane.tsx
│   │   ├── ResumeStrengthMeter.tsx
│   │   ├── TemplateGalleryBar.tsx
│   │   ├── TopToolbar.tsx
│   │   └── WizardStepper.tsx
│   ├── landing/
│   │   └── LandingPage.tsx
│   └── templates/
│       ├── shared/
│       │   └── SectionRenderers.tsx
│       ├── AcademicTemplate.tsx
│       ├── AtsPlainTemplate.tsx
│       ├── ClassicTemplate.tsx
│       ├── CreativeTemplate.tsx
│       ├── ExecutiveTemplate.tsx
│       ├── FresherTemplate.tsx
│       ├── MinimalTemplate.tsx
│       ├── ModernTemplate.tsx
│       ├── TemplateRenderer.tsx
│       └── registry.ts
├── data/
│   ├── packs/
│   ├── customizationOptions.ts
│   ├── domains.ts
│   └── sampleResumes.ts
├── features/
│   ├── ai/
│   ├── ats/
│   ├── download/
│   ├── import/
│   └── suggest/
├── schemas/
│   └── resumeSchema.ts
├── store/
│   └── useResumeStore.ts
├── types/
│   └── resume.ts
├── utils/
├── App.tsx
├── index.css
└── main.tsx
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Firebase project (for authentication and cloud synchronization)

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/CraftCV.git
cd CraftCV
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Create a `.env` file in the root directory using the `.env.example` template.

**4. Start the development server**

```bash
npm run dev
```

**5. Run tests**

```bash
npm test
```

**6. Build for production**

```bash
npm run build
```

**7. Preview the production build**

```bash
npm run preview
```

---

## 🔐 Environment Variables

Create a `.env` file and configure the following variables:

```env
# Firebase Authentication & Cloud Firestore
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Optional AI Writing Assistant
VITE_AI_ENDPOINT=
VITE_AI_API_KEY=
```

> AI writing assistance is optional. CraftCV includes a built-in offline helper when the AI endpoint is not configured.

Deploy the Firestore security rules from `firestore.rules` to ensure users can only access their own resumes.

---

## 📊 Resume Data Architecture

CraftCV uses a unified `ResumeDocument` schema, validated with Zod.

| Property | Description |
|---|---|
| `id` | Unique resume identifier |
| `name` | Resume document name |
| `domain` | Selected profession preset |
| `mode` | Resume or CV mode |
| `data` | Personal information, experience, education, skills, projects and other resume sections |
| `customization` | Template, typography, colors, margins, page size and section ordering |
| `jobDescription` | Optional target job description for ATS keyword matching |

The application separates **resume content** from **presentation settings**, allowing users to change templates, professions and layouts without losing their information.

---

## 🔧 Extending CraftCV

### Adding a New Template

1. Add the template ID to `TemplateId` in `src/types/resume.ts`.
2. Update the resume customization schema in `src/schemas/resumeSchema.ts`.
3. Create a template component implementing `TemplateProps`.
4. Reuse shared rendering utilities from `shared/SectionRenderers.tsx`.
5. Register the template in `TEMPLATE_REGISTRY` inside `registry.ts`.

### Adding a New ATS Rule

1. Create or update an evaluator inside `src/features/ats/rules/`.
2. Return an `AtsRuleResult` containing the rule status, weight, score and recommended fix.
3. Register the evaluator in `src/features/ats/atsEngine.ts`.
4. Adjust category weights in `src/features/ats/config.ts`.

---

## 🔒 Privacy

CraftCV prioritizes privacy by processing resume parsing, ATS analysis and keyword matching entirely within the browser.

- Resume analysis and parsing run locally.
- Resume data is sent to Firebase only for account synchronization.
- AI writing assistance uses the configured endpoint only when enabled.
- Users can create resumes without signing in.
- Firestore security rules restrict access to individual users' resume data.

---

## 🌐 Live Application

Try CraftCV here:

**[https://craftcv.web.app/](https://craftcv.web.app/)**

---

<p align="center">
  Built to help everyone create better resumes.
</p>
