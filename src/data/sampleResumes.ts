import { DEFAULT_SECTION_ORDER } from './customizationOptions';
import { getDomainPreset } from './domains';
import type { DomainId, OrderableSectionKey, ResumeCustomization, ResumeData } from '../types/resume';

export function createEmptyResumeData(): ResumeData {
  return {
    personalInfo: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      photoDataUrl: undefined,
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    awards: [],
    languages: [],
    volunteering: [],
    publications: [],
    references: [],
    referencesOnRequest: true,
    hobbies: [],
    customSections: [],
  };
}

export function createDefaultCustomization(domain: DomainId = 'general'): ResumeCustomization {
  const preset = getDomainPreset(domain);
  const visibleSet = new Set(preset.visibleSections);
  const hiddenSections = DEFAULT_SECTION_ORDER.filter(
    (s) => !visibleSet.has(s)
  ) as OrderableSectionKey[];

  return {
    templateId: preset.suggestedTemplate,
    accentColor: preset.suggestedAccent,
    fontPairing: domain === 'education' || domain === 'law' ? 'merriweather-sourcesans' : 'inter-inter',
    fontSize: 'standard',
    lineSpacing: 'normal',
    margins: 'standard',
    dateFormat: 'MMM YYYY',
    pageSize: 'a4',
    sectionOrder: [...preset.sectionOrder],
    hiddenSections,
    showPhoto: domain === 'creative',
  };
}

export function getSampleResumeData(domain: DomainId): ResumeData {
  const base = createEmptyResumeData();

  switch (domain) {
    case 'healthcare':
      return {
        ...base,
        personalInfo: {
          fullName: 'Dr. Maya Patel, BSN, RN, CCRN',
          headline: 'Critical Care Charge Nurse | Clinical Preceptor',
          email: 'maya.patel@healthmail.org',
          phone: '(555) 234-8910',
          location: 'Boston, MA',
          website: '',
          linkedin: 'linkedin.com/in/mayapatel-rn',
        },
        summary:
          'Board-certified Critical Care Registered Nurse with 7+ years of experience leading high-acuity ICU shifts, mentoring newly licensed nurses, and championing evidence-based infection prevention protocols.',
        certifications: [
          {
            id: 'cert-hc-1',
            name: 'Registered Nurse (RN) — Massachusetts Board of Registration',
            issuer: 'MA Dept. of Public Health',
            issueDate: '2018-06',
            expiryDate: '2028-06',
            credentialId: 'RN-298412',
          },
          {
            id: 'cert-hc-2',
            name: 'CCRN (Adult Critical Care) & ACLS / BLS Provider',
            issuer: 'AACN / American Heart Association',
            issueDate: '2021-04',
            expiryDate: '2027-04',
            credentialId: 'CCRN-90411',
          },
        ],
        experience: [
          {
            id: 'exp-hc-1',
            role: 'Charge Nurse — Surgical & Trauma ICU',
            organization: 'Beacon Hill Regional Medical Center',
            location: 'Boston, MA',
            startDate: '2021-05',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Coordinate daily clinical operations, bed triage, and acuity staffing for a 24-bed Level I Trauma ICU.',
              'Led a multidisciplinary central-line care bundle initiative that cut CLABSI incidents by 44% over 18 months.',
              'Precepted 14 new graduate nurses on hemodynamic monitoring, ventilator weaning, and Epic EHR charting.',
            ],
          },
          {
            id: 'exp-hc-2',
            role: 'Staff Registered Nurse — Medical ICU',
            organization: 'Harborview Community Hospital',
            location: 'Providence, RI',
            startDate: '2018-07',
            endDate: '2021-04',
            isCurrent: false,
            bullets: [
              'Delivered direct bedside care to 1–2 critically ill patients per shift receiving continuous renal replacement therapy and vasopressors.',
              'Maintained 99.6% bar-code medication administration compliance across 3 consecutive annual audits.',
            ],
          },
        ],
        education: [
          {
            id: 'edu-hc-1',
            degree: 'Bachelor of Science in Nursing (BSN)',
            institution: 'Northeastern University',
            location: 'Boston, MA',
            startDate: '2014-09',
            endDate: '2018-05',
            isCurrent: false,
            gpaOrHonors: 'Magna Cum Laude (GPA 3.85/4.0)',
            details: 'Sigma Theta Tau International Honor Society of Nursing',
          },
        ],
        skills: [
          {
            id: 'sk-hc-1',
            category: 'Clinical & ICU Care',
            items: ['Ventilator Management', 'CRRT', 'Arterial Line Monitoring', 'Sepsis Bundles', 'Rapid Response'],
          },
          {
            id: 'sk-hc-2',
            category: 'Systems & Leadership',
            items: ['Epic EHR', 'Charge Staffing', 'Joint Commission Readiness', 'Patient & Family Education'],
          },
        ],
        publications: [
          {
            id: 'pub-hc-1',
            title: 'Nurse-Driven Early Mobility Protocols in Post-Operative ICU Recovery',
            authors: 'Patel, M., Chen, L., & Morales, R.',
            venue: 'Journal of Critical Care Nursing Practice',
            year: '2024',
            linkOrDoi: 'doi:10.1016/jccnp.2024.03.012',
            summary: 'Retrospective cohort review across 310 ICU admissions showing reduced length of stay by 1.4 days.',
          },
        ],
        languages: [
          { id: 'lang-hc-1', language: 'English', proficiency: 'Native / Bilingual' },
          { id: 'lang-hc-2', language: 'Gujarati', proficiency: 'Fluent' },
          { id: 'lang-hc-3', language: 'Spanish', proficiency: 'Intermediate' },
        ],
        volunteering: [
          {
            id: 'vol-hc-1',
            role: 'Volunteer Triage Nurse',
            organization: 'Mobile Community Health Clinic',
            dateRange: '2020 – Present',
            description: 'Provide blood pressure screenings, vaccinations, and preventive care guidance twice monthly.',
          },
        ],
      };

    case 'education':
      return {
        ...base,
        personalInfo: {
          fullName: 'Dr. Julian Mercer',
          headline: 'Associate Professor of Modern History | Curriculum Chair',
          email: 'j.mercer@oaklanduniversity.edu',
          phone: '(555) 612-4490',
          location: 'Ann Arbor, MI',
          website: 'julianmercer.academia.edu',
          linkedin: '',
        },
        summary:
          'Scholar and award-winning university educator with 10+ years of undergraduate and graduate teaching, peer-reviewed archival research, and $380K in competitively awarded humanities grants.',
        education: [
          {
            id: 'edu-ed-1',
            degree: 'Ph.D. in Modern European & Atlantic History',
            institution: 'University of Chicago',
            location: 'Chicago, IL',
            startDate: '2011-09',
            endDate: '2016-06',
            isCurrent: false,
            gpaOrHonors: 'With Distinction',
            details: 'Dissertation: Civic Print Networks and Labor Reform in Industrial Port Cities (1840–1910)',
          },
          {
            id: 'edu-ed-2',
            degree: 'B.A. in History & Political Thought',
            institution: 'University of Michigan',
            location: 'Ann Arbor, MI',
            startDate: '2007-09',
            endDate: '2011-05',
            isCurrent: false,
            gpaOrHonors: 'Phi Beta Kappa, Summa Cum Laude',
            details: '',
          },
        ],
        experience: [
          {
            id: 'exp-ed-1',
            role: 'Associate Professor & Undergraduate Curriculum Chair',
            organization: 'Great Lakes State University — Dept. of History',
            location: 'Ann Arbor, MI',
            startDate: '2021-08',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Teach 4 annual courses ranging from 25-student archival seminars to 180-student introductory surveys (4.85/5.0 teaching evaluation average).',
              'Redesigned the departmental Senior Capstone sequence, improving on-time thesis completion from 78% to 95%.',
              'Supervised 11 M.A. theses and 6 doctoral dissertation committees across transnational history tracks.',
            ],
          },
          {
            id: 'exp-ed-2',
            role: 'Assistant Professor of History',
            organization: 'Great Lakes State University',
            location: 'Ann Arbor, MI',
            startDate: '2016-08',
            endDate: '2021-07',
            isCurrent: false,
            bullets: [
              'Secured $240,000 National Endowment for the Humanities Collaborative Research Grant for digitized port archive.',
              'Created community oral history partnership connecting undergraduates with 22 local civic museums.',
            ],
          },
        ],
        publications: [
          {
            id: 'pub-ed-1',
            title: 'Harbors of Print: Maritime Workers and the Press, 1850–1914',
            authors: 'Mercer, J.',
            venue: 'Oxford University Press (Monograph)',
            year: '2023',
            linkOrDoi: 'ISBN 978-0-19-884120-4',
            summary: 'Winner of the 2024 North American Social History Book Prize.',
          },
          {
            id: 'pub-ed-2',
            title: 'Teaching Archival Empathy Through Digital Broadsides',
            authors: 'Mercer, J., & Okafor, C.',
            venue: 'The History Teacher, Vol. 55(2), pp. 211–234',
            year: '2022',
            linkOrDoi: 'doi:10.2307/histteach.55.2.211',
            summary: '',
          },
        ],
        awards: [
          {
            id: 'aw-ed-1',
            title: 'Provost Award for Excellence in Undergraduate Mentorship',
            issuer: 'Great Lakes State University',
            date: '2024',
            description: 'Recognized top 2% of faculty for student research supervision.',
          },
        ],
        languages: [
          { id: 'lang-ed-1', language: 'English', proficiency: 'Native / Bilingual' },
          { id: 'lang-ed-2', language: 'French', proficiency: 'Professional Working' },
          { id: 'lang-ed-3', language: 'German', proficiency: 'Intermediate' },
        ],
        references: [
          {
            id: 'ref-ed-1',
            name: 'Prof. Eleanor Vance, Ph.D.',
            titleAndOrg: 'Chair of History, University of Chicago',
            relationship: 'Doctoral Advisor',
            contact: 'e.vance@uchicago.edu',
          },
        ],
        referencesOnRequest: false,
      };

    case 'business':
      return {
        ...base,
        personalInfo: {
          fullName: 'Claire Thornton',
          headline: 'Senior Marketing & Brand Growth Lead',
          email: 'claire.thornton@gmail.com',
          phone: '(555) 890-3321',
          location: 'Chicago, IL',
          website: 'clairethornton.co',
          linkedin: 'linkedin.com/in/clairethornton',
        },
        summary:
          'Strategic marketing leader with 8+ years scaling B2B and consumer brands through data-backed demand generation, lifecycle retention, and cross-functional GTM launches totaling $18M+ in influenced revenue.',
        experience: [
          {
            id: 'exp-biz-1',
            role: 'Senior Growth Marketing Manager',
            organization: 'Verdant Home Goods',
            location: 'Chicago, IL',
            startDate: '2022-02',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Manage $2.1M annual omnichannel acquisition budget across paid social, search, partnerships, and lifecycle email.',
              'Rebuilt customer onboarding and retention flows, increasing 90-day repeat purchase rate by 29% and lowering CAC by 19%.',
              'Lead a 5-person team of content strategists and performance analysts alongside 3 external creative agencies.',
            ],
          },
          {
            id: 'exp-biz-2',
            role: 'Marketing Strategist',
            organization: 'Harbor & Co. Advisory',
            location: 'Chicago, IL',
            startDate: '2018-09',
            endDate: '2022-01',
            isCurrent: false,
            bullets: [
              'Executed regional B2B product launches for 12 mid-market clients, averaging 3.4x pipeline return on ad spend.',
              'Established executive KPI dashboards in HubSpot and Tableau to align sales and marketing attribution.',
            ],
          },
        ],
        skills: [
          {
            id: 'sk-biz-1',
            category: 'Strategy & Leadership',
            items: ['Go-To-Market Planning', 'P&L & Budget Ownership', 'Brand Positioning', 'Lifecycle Retention', 'Team Leadership'],
          },
          {
            id: 'sk-biz-2',
            category: 'Analytics & Platforms',
            items: ['HubSpot', 'Salesforce', 'Google Analytics 4', 'Tableau', 'Klaviyo', 'A/B Experimentation'],
          },
        ],
        education: [
          {
            id: 'edu-biz-1',
            degree: 'Master of Business Administration (MBA) — Marketing & Strategy',
            institution: 'Northwestern University, Kellogg School of Management',
            location: 'Evanston, IL',
            startDate: '2016-09',
            endDate: '2018-06',
            isCurrent: false,
            gpaOrHonors: 'Dean’s List',
            details: '',
          },
        ],
        certifications: [
          {
            id: 'cert-biz-1',
            name: 'HubSpot Revenue Operations Certified',
            issuer: 'HubSpot Academy',
            issueDate: '2023-03',
            expiryDate: '',
            credentialId: '',
          },
        ],
        awards: [
          {
            id: 'aw-biz-1',
            title: 'Midwest Digital Marketer of the Year — Finalist',
            issuer: 'AMA Chicago Chapter',
            date: '2024',
            description: 'Recognized for sustainable retail retention campaign.',
          },
        ],
      };

    case 'law':
      return {
        ...base,
        personalInfo: {
          fullName: 'David Alvarez, Esq.',
          headline: 'Corporate & Regulatory Compliance Counsel',
          email: 'david.alvarez@alvarezlegal.org',
          phone: '(555) 391-7740',
          location: 'Washington, D.C.',
          website: '',
          linkedin: 'linkedin.com/in/davidalvarezesq',
        },
        summary:
          'Corporate attorney admitted in D.C. and New York with 6+ years advising healthcare, financial, and enterprise organizations on commercial contracting, data privacy (GDPR/CCPA), and M&A regulatory diligence.',
        certifications: [
          {
            id: 'cert-law-1',
            name: 'Admitted to Practice: District of Columbia Bar & New York State Bar',
            issuer: 'D.C. Court of Appeals / NY Appellate Division',
            issueDate: '2019-11',
            expiryDate: '',
            credentialId: 'DC Bar #1648920',
          },
          {
            id: 'cert-law-2',
            name: 'Certified Information Privacy Professional (CIPP/US)',
            issuer: 'IAPP',
            issueDate: '2022-05',
            expiryDate: '2026-05',
            credentialId: '',
          },
        ],
        experience: [
          {
            id: 'exp-law-1',
            role: 'Senior Corporate Counsel',
            organization: 'Meridian Health & Logistics Corp.',
            location: 'Washington, D.C.',
            startDate: '2022-04',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Draft, negotiate, and close 110+ annual commercial agreements, master service contracts, and vendor DPAs totaling $48M.',
              'Designed company-wide AI & data governance policy and led cross-border privacy impact assessments.',
              'Advise C-suite and procurement teams on risk allocation, indemnification, and federal healthcare compliance.',
            ],
          },
          {
            id: 'exp-law-2',
            role: 'Corporate Associate',
            organization: 'Whitman, Cho & Associates LLP',
            location: 'New York, NY',
            startDate: '2019-09',
            endDate: '2022-03',
            isCurrent: false,
            bullets: [
              'Conducted regulatory and IP due diligence across 9 middle-market acquisitions ($25M–$320M deal value).',
              'Authored client compliance memoranda on SEC disclosure rules and state consumer privacy statutes.',
            ],
          },
        ],
        education: [
          {
            id: 'edu-law-1',
            degree: 'Juris Doctor (J.D.)',
            institution: 'Georgetown University Law Center',
            location: 'Washington, D.C.',
            startDate: '2016-08',
            endDate: '2019-05',
            isCurrent: false,
            gpaOrHonors: 'Cum Laude',
            details: 'Senior Articles Editor, Georgetown Journal of Law & Public Policy',
          },
        ],
        publications: [
          {
            id: 'pub-law-1',
            title: 'Harmonizing State Privacy Frameworks for Multi-Jurisdictional Employers',
            authors: 'Alvarez, D.',
            venue: 'D.C. Bar Corporate Counsel Quarterly',
            year: '2024',
            linkOrDoi: '',
            summary: '',
          },
        ],
        skills: [
          {
            id: 'sk-law-1',
            category: 'Practice Areas & Legal Research',
            items: ['Commercial Contracting', 'M&A Diligence', 'Data Privacy (GDPR/CCPA)', 'Westlaw', 'LexisNexis', 'Ironclad CLM'],
          },
        ],
        languages: [
          { id: 'lang-law-1', language: 'English', proficiency: 'Native / Bilingual' },
          { id: 'lang-law-2', language: 'Spanish', proficiency: 'Fluent' },
        ],
        volunteering: [
          {
            id: 'vol-law-1',
            role: 'Pro Bono Legal Clinic Attorney',
            organization: 'Capital Area Immigrants’ Rights Coalition',
            dateRange: '2020 – Present',
            description: 'Represented 15+ asylum and naturalization applicants in administrative filings.',
          },
        ],
      };

    case 'creative':
      return {
        ...base,
        personalInfo: {
          fullName: 'Sora Takahashi',
          headline: 'Senior Brand & Editorial Designer',
          email: 'hello@soratakahashi.studio',
          phone: '(555) 472-1988',
          location: 'Portland, OR',
          website: 'soratakahashi.studio',
          linkedin: 'linkedin.com/in/soratakahashi',
        },
        summary:
          'Multidisciplinary visual designer with 6+ years shaping cohesive brand identities, print publications, and packaging systems for independent hospitality, arts, and sustainability brands.',
        experience: [
          {
            id: 'exp-cr-1',
            role: 'Senior Brand Designer',
            organization: 'Fieldwork Creative Studio',
            location: 'Portland, OR',
            startDate: '2021-10',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Lead visual identity, typography, and packaging direction for 15+ consumer and cultural clients from concept to press check.',
              'Created modular brand guidelines that reduced client collateral production turnaround by 35%.',
              'Directed seasonal photo shoots and collaborated with illustrators, printers, and web developers.',
            ],
          },
          {
            id: 'exp-cr-2',
            role: 'Editorial & Graphic Designer',
            organization: 'Pacific Northwest Quarterly',
            location: 'Seattle, WA',
            startDate: '2018-06',
            endDate: '2021-09',
            isCurrent: false,
            bullets: [
              'Designed 120-page quarterly print magazine layouts, custom infographics, and digital feature stories.',
              'Partnered with editors to revitalize print grid system, winning 2 Regional Magazine Design Awards.',
            ],
          },
        ],
        projects: [
          {
            id: 'proj-cr-1',
            title: 'Kanso Botanicals — Sustainable Packaging Rebrand',
            roleOrContext: 'Lead Identity & Packaging Designer',
            dateRange: '2024',
            link: 'soratakahashi.studio/kanso',
            description: 'Zero-plastic embossed paper packaging system and retail display kit.',
            highlights: [
              'Featured in Communication Arts Design Annual 2024',
              'Supported retail expansion into 85 specialty stores nationwide',
            ],
          },
        ],
        skills: [
          {
            id: 'sk-cr-1',
            category: 'Design Craft',
            items: ['Brand Identity', 'Editorial Typography', 'Packaging Design', 'Art Direction', 'Print Production'],
          },
          {
            id: 'sk-cr-2',
            category: 'Tools',
            items: ['Figma', 'Adobe InDesign', 'Illustrator', 'Photoshop', 'After Effects'],
          },
        ],
        education: [
          {
            id: 'edu-cr-1',
            degree: 'B.F.A. in Communication Design',
            institution: 'Pacific Northwest College of Art',
            location: 'Portland, OR',
            startDate: '2014-09',
            endDate: '2018-05',
            isCurrent: false,
            gpaOrHonors: 'Dean’s Scholarship Recipient',
            details: '',
          },
        ],
        languages: [
          { id: 'lang-cr-1', language: 'English', proficiency: 'Native / Bilingual' },
          { id: 'lang-cr-2', language: 'Japanese', proficiency: 'Fluent' },
        ],
      };

    case 'trades':
      return {
        ...base,
        personalInfo: {
          fullName: 'Marcus Kowalski',
          headline: 'Licensed Master Electrician & Commercial Foreman',
          email: 'm.kowalski.electric@gmail.com',
          phone: '(555) 743-6012',
          location: 'Columbus, OH',
          website: '',
          linkedin: '',
        },
        summary:
          'Safety-certified Master Electrician with 11+ years leading commercial and light-industrial electrical installations, 3-phase power distribution, and preventative maintenance with a spotless OSHA safety record.',
        certifications: [
          {
            id: 'cert-tr-1',
            name: 'Ohio State Master Electrician License',
            issuer: 'Ohio Construction Industry Licensing Board',
            issueDate: '2020-03',
            expiryDate: '2027-03',
            credentialId: 'EL-48902',
          },
          {
            id: 'cert-tr-2',
            name: 'OSHA 30-Hour Construction Safety & NFPA 70E Arc Flash',
            issuer: 'OSHA / NFPA',
            issueDate: '2023-01',
            expiryDate: '',
            credentialId: '',
          },
        ],
        skills: [
          {
            id: 'sk-tr-1',
            category: 'Electrical & Code Expertise',
            items: ['NEC Code Compliance', '3-Phase Switchgear', 'PLC & Motor Controls', 'Blueprint & Schematic Reading', 'Lockout/Tagout (LOTO)'],
          },
          {
            id: 'sk-tr-2',
            category: 'Site Leadership',
            items: ['Crew Supervision (up to 12)', 'Material Estimation', 'Preventive Infrared Testing', 'Emergency Troubleshooting'],
          },
        ],
        experience: [
          {
            id: 'exp-tr-1',
            role: 'Electrical Foreman',
            organization: 'Buckeye Commercial Contractors',
            location: 'Columbus, OH',
            startDate: '2020-04',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Supervise crews of 6–12 journeymen and apprentices on hospital, warehouse, and school electrical build-outs ($800K–$3.5M scope).',
              'Passed 100% of municipal and fire-marshal inspections on first walkthrough across 19 completed projects.',
              'Conduct daily toolbox safety briefings and Lockout/Tagout audits, maintaining 0 lost-time safety incidents over 4 years.',
            ],
          },
          {
            id: 'exp-tr-2',
            role: 'Journeyman Electrician',
            organization: 'Midwest Industrial Power LLC',
            location: 'Dayton, OH',
            startDate: '2015-06',
            endDate: '2020-03',
            isCurrent: false,
            bullets: [
              'Installed conduit, 480V distribution panels, backup generators, and LED lighting retrofits across manufacturing plants.',
              'Reduced unscheduled conveyor downtime by 27% through thermal diagnostics and proactive breaker maintenance.',
            ],
          },
        ],
        education: [
          {
            id: 'edu-tr-1',
            degree: '5-Year Electrical Apprenticeship Certificate (8,000 Hours)',
            institution: 'IBEW / NECA Joint Apprenticeship Training Center',
            location: 'Columbus, OH',
            startDate: '2011-09',
            endDate: '2015-05',
            isCurrent: false,
            gpaOrHonors: 'Top Apprentice Honor Roll',
            details: '',
          },
        ],
        references: [],
        referencesOnRequest: true,
      };

    case 'student':
      return {
        ...base,
        personalInfo: {
          fullName: 'Amina Hassan',
          headline: 'B.S. Public Health & Data Analytics Graduate (Class of 2026)',
          email: 'amina.hassan@umail.edu',
          phone: '(555) 318-9904',
          location: 'Austin, TX',
          website: '',
          linkedin: 'linkedin.com/in/aminahassan',
        },
        summary:
          'Analytical Public Health graduate with internship experience in community health outreach, survey evaluation, and Excel/Tableau reporting, seeking an entry-level health program coordinator or research analyst role.',
        education: [
          {
            id: 'edu-st-1',
            degree: 'Bachelor of Science in Public Health (Minor in Statistics)',
            institution: 'University of Texas at Austin',
            location: 'Austin, TX',
            startDate: '2022-08',
            endDate: '2026-05',
            isCurrent: false,
            gpaOrHonors: 'GPA: 3.82/4.0 | University Honors (6 Semesters)',
            details: 'Relevant Coursework: Epidemiology, Biostatistics, Health Policy, Program Evaluation',
          },
        ],
        projects: [
          {
            id: 'proj-st-1',
            title: 'Senior Capstone: Neighborhood Clinic Transit Access Study',
            roleOrContext: 'Lead Student Researcher',
            dateRange: 'Jan 2026 – May 2026',
            link: '',
            description: 'Mapped public transit travel times against primary care clinic hours across 14 zip codes.',
            highlights: [
              'Surveyed 320 residents in English and Arabic and presented findings to Austin Public Health advisors.',
              'Identified 3 high-need bus corridors recommended for evening mobile clinic stops.',
            ],
          },
        ],
        experience: [
          {
            id: 'exp-st-1',
            role: 'Health Equity Program Intern',
            organization: 'Central Texas Community Care Network',
            location: 'Austin, TX',
            startDate: '2025-05',
            endDate: '2025-08',
            isCurrent: false,
            bullets: [
              'Coordinated logistics for 9 neighborhood wellness fairs serving over 1,100 uninsured residents.',
              'Built automated Excel intake tracking sheet that cut weekly volunteer reporting time by 40%.',
            ],
          },
          {
            id: 'exp-st-2',
            role: 'Peer Writing & Statistics Tutor',
            organization: 'UT Austin Learning Commons',
            location: 'Austin, TX',
            startDate: '2024-01',
            endDate: '2025-12',
            isCurrent: false,
            bullets: [
              'Tutored 45+ undergraduate students in introductory statistics, academic writing, and citation standards.',
            ],
          },
        ],
        skills: [
          {
            id: 'sk-st-1',
            category: 'Research & Analysis',
            items: ['Survey Design', 'Excel (PivotTables)', 'SPSS / R', 'Tableau', 'Literature Review'],
          },
          {
            id: 'sk-st-2',
            category: 'Communication & Operations',
            items: ['Event Coordination', 'Bilingual Outreach', 'Public Speaking', 'Report Writing'],
          },
        ],
        certifications: [
          {
            id: 'cert-st-1',
            name: 'CITI Human Subjects Research Certification',
            issuer: 'CITI Program',
            issueDate: '2025-02',
            expiryDate: '2028-02',
            credentialId: '',
          },
        ],
        awards: [
          {
            id: 'aw-st-1',
            title: 'Dean’s Undergraduate Research Fellowship',
            issuer: 'College of Natural Sciences, UT Austin',
            date: '2025',
            description: '$2,500 stipend awarded for community health access research.',
          },
        ],
        volunteering: [
          {
            id: 'vol-st-1',
            role: 'President, Pre-Health Student Alliance',
            organization: 'UT Austin',
            dateRange: '2024 – 2026',
            description: 'Organized monthly clinician panels and community blood drives for 180+ student members.',
          },
        ],
        languages: [
          { id: 'lang-st-1', language: 'English', proficiency: 'Native / Bilingual' },
          { id: 'lang-st-2', language: 'Arabic', proficiency: 'Fluent' },
        ],
      };

    case 'technology':
      return {
        ...base,
        personalInfo: {
          fullName: 'Liam O’Connor',
          headline: 'Senior Product & Full-Stack Engineer',
          email: 'liam@oconnor.dev',
          phone: '(555) 604-2281',
          location: 'Seattle, WA',
          website: 'oconnor.dev',
          linkedin: 'linkedin.com/in/liamoconnor-dev',
        },
        summary:
          'Full-stack software engineer with 6+ years building accessible customer-facing web applications, reliable distributed APIs, and automated observability pipelines that scale cleanly.',
        skills: [
          {
            id: 'sk-tech-1',
            category: 'Languages & Frameworks',
            items: ['TypeScript', 'React', 'Node.js', 'Python', 'PostgreSQL', 'GraphQL'],
          },
          {
            id: 'sk-tech-2',
            category: 'Cloud & Reliability',
            items: ['AWS', 'Docker', 'Terraform', 'CI/CD', 'WCAG Accessibility', 'Automated Testing'],
          },
        ],
        experience: [
          {
            id: 'exp-tech-1',
            role: 'Senior Software Engineer',
            organization: 'Cascade Freight Analytics',
            location: 'Seattle, WA',
            startDate: '2022-03',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Architected real-time shipment tracking portal in React and TypeScript used daily by 14,000+ logistics coordinators.',
              'Optimized PostgreSQL query indexing and Redis caching, cutting p95 dashboard load times from 1.9s to 340ms.',
              'Mentored 4 junior engineers through weekly design reviews and accessible UI component standards.',
            ],
          },
          {
            id: 'exp-tech-2',
            role: 'Software Engineer',
            organization: 'Brightline Civic Tech',
            location: 'Portland, OR',
            startDate: '2019-07',
            endDate: '2022-02',
            isCurrent: false,
            bullets: [
              'Built WCAG 2.1 AA compliant permit application workflows for 6 municipal governments, raising completion rate by 33%.',
              'Automated end-to-end Playwright test suites in CI, reducing production hotfixes by 52%.',
            ],
          },
        ],
        projects: [
          {
            id: 'proj-tech-1',
            title: 'OpenTransit GTFS Inspector',
            roleOrContext: 'Creator & Maintainer',
            dateRange: '2023 – Present',
            link: 'github.com/liamoconnor/gtfs-inspector',
            description: 'Open-source browser tool helping transit planners validate bus route schedules and stop accessibility.',
            highlights: ['Adopted by 18 regional transit agencies', '1,400+ GitHub stars'],
          },
        ],
        education: [
          {
            id: 'edu-tech-1',
            degree: 'B.S. in Computer Science',
            institution: 'University of Washington',
            location: 'Seattle, WA',
            startDate: '2015-09',
            endDate: '2019-06',
            isCurrent: false,
            gpaOrHonors: 'Cum Laude',
            details: '',
          },
        ],
        certifications: [
          {
            id: 'cert-tech-1',
            name: 'AWS Certified Solutions Architect — Associate',
            issuer: 'Amazon Web Services',
            issueDate: '2023-08',
            expiryDate: '2026-08',
            credentialId: '',
          },
        ],
      };

    case 'government':
      return {
        ...base,
        personalInfo: {
          fullName: 'Rachel Kim, MPP',
          headline: 'Senior Municipal Policy Analyst & Grant Administrator',
          email: 'rachel.kim@civicpolicy.org',
          phone: '(555) 922-1145',
          location: 'Denver, CO',
          website: '',
          linkedin: 'linkedin.com/in/rachelkim-mpp',
        },
        summary:
          'Public-sector policy analyst with 7+ years designing affordable housing initiatives, administering federal and state grants ($14M+ cumulative), and delivering statutory briefings for city leadership.',
        experience: [
          {
            id: 'exp-gov-1',
            role: 'Senior Policy Analyst — Housing & Urban Stability',
            organization: 'City & County of Denver — Dept. of Community Planning',
            location: 'Denver, CO',
            startDate: '2021-01',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Administer $9.2M HUD Community Development Block Grant portfolio across 21 nonprofit housing partners with 100% audit compliance.',
              'Authored municipal zoning incentive brief adopted unanimously by City Council, unlocking 640 affordable units.',
              'Facilitate monthly interagency working groups with Transit, Public Health, and Budget Office directors.',
            ],
          },
          {
            id: 'exp-gov-2',
            role: 'Program & Budget Analyst',
            organization: 'Colorado Office of State Planning',
            location: 'Denver, CO',
            startDate: '2018-06',
            endDate: '2020-12',
            isCurrent: false,
            bullets: [
              'Evaluated fiscal impact of 35+ legislative bills annually and prepared clear executive summaries under 48-hour deadlines.',
            ],
          },
        ],
        education: [
          {
            id: 'edu-gov-1',
            degree: 'Master of Public Policy (MPP)',
            institution: 'University of Denver — Josef Korbel School',
            location: 'Denver, CO',
            startDate: '2016-09',
            endDate: '2018-05',
            isCurrent: false,
            gpaOrHonors: 'Public Service Fellow',
            details: '',
          },
        ],
        certifications: [
          {
            id: 'cert-gov-1',
            name: 'Certified Public Manager (CPM)',
            issuer: 'National Certified Public Manager Consortium',
            issueDate: '2022-11',
            expiryDate: '',
            credentialId: '',
          },
        ],
        skills: [
          {
            id: 'sk-gov-1',
            category: 'Policy & Governance',
            items: ['HUD Grant Compliance', 'Fiscal Impact Analysis', 'Legislative Briefing', 'Public Consultation', 'ArcGIS'],
          },
        ],
        languages: [
          { id: 'lang-gov-1', language: 'English', proficiency: 'Native / Bilingual' },
          { id: 'lang-gov-2', language: 'Korean', proficiency: 'Fluent' },
        ],
      };

    case 'freelance':
      return {
        ...base,
        personalInfo: {
          fullName: 'Nadia Benali',
          headline: 'Independent Sustainability Consultant & Workshop Facilitator',
          email: 'nadia@benaliadvisory.com',
          phone: '(555) 401-8832',
          location: 'New York, NY (Remote / Global)',
          website: 'benaliadvisory.com',
          linkedin: 'linkedin.com/in/nadiabenali',
        },
        summary:
          'Independent ESG and operational sustainability consultant partnering with hospitality, retail, and food brands to audit supply chains, train leadership teams, and publish credible impact reports.',
        experience: [
          {
            id: 'exp-fr-1',
            role: 'Principal Sustainability Consultant (Independent Practice)',
            organization: 'Benali Advisory',
            location: 'New York, NY',
            startDate: '2020-03',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Advised 22 mid-sized organizations on Scope 1–3 emissions baselines, supplier codes of conduct, and B Corp certification.',
              'Designed and facilitated 35+ executive alignment workshops, achieving a 94% client renewal and referral rate.',
              'Delivered B Corp assessment roadmap for a regional coffee roaster, improving their score by 28 points to earn certification.',
            ],
          },
          {
            id: 'exp-fr-2',
            role: 'Supply Chain Sustainability Specialist',
            organization: 'TerraGoods Cooperative',
            location: 'Brooklyn, NY',
            startDate: '2017-05',
            endDate: '2020-02',
            isCurrent: false,
            bullets: [
              'Audited 40+ packaging and agricultural suppliers across North and South America for waste reduction targets.',
            ],
          },
        ],
        projects: [
          {
            id: 'proj-fr-1',
            title: 'Boutique Hotel Zero-Waste Playbook',
            roleOrContext: 'Client Engagement — 6-Property Hospitality Group',
            dateRange: '2024',
            link: 'benaliadvisory.com/cases/hospitality',
            description: 'Audited kitchen, housekeeping, and procurement workflows across 6 urban properties.',
            highlights: ['Cut landfill waste by 41% within 9 months', 'Saved client $115,000 annually in hauling and single-use costs'],
          },
        ],
        skills: [
          {
            id: 'sk-fr-1',
            category: 'Advisory Services',
            items: ['ESG & B Corp Strategy', 'GHG Accounting', 'Workshop Facilitation', 'Supplier Audits', 'Impact Reporting'],
          },
        ],
        certifications: [
          {
            id: 'cert-fr-1',
            name: 'GRI Certified Sustainability Professional',
            issuer: 'Global Reporting Initiative',
            issueDate: '2021-09',
            expiryDate: '',
            credentialId: '',
          },
        ],
        languages: [
          { id: 'lang-fr-1', language: 'English', proficiency: 'Native / Bilingual' },
          { id: 'lang-fr-2', language: 'French', proficiency: 'Native / Bilingual' },
          { id: 'lang-fr-3', language: 'Arabic', proficiency: 'Professional Working' },
        ],
        references: [
          {
            id: 'ref-fr-1',
            name: 'Elena Rostova',
            titleAndOrg: 'VP of Operations, Hearth & Harbor Hotels',
            relationship: 'Retainer Client (2023–2025)',
            contact: 'elena@hearthharbor.com',
          },
        ],
        referencesOnRequest: false,
      };

    case 'general':
    default:
      return {
        ...base,
        personalInfo: {
          fullName: 'Jordan Taylor',
          headline: 'Operations & Client Success Manager',
          email: 'jordan.taylor@email.com',
          phone: '(555) 512-7834',
          location: 'Austin, TX',
          website: 'jordantaylor.me',
          linkedin: 'linkedin.com/in/jordantaylor',
        },
        summary:
          'Organized, people-first Operations Manager with 6+ years optimizing service delivery, coaching high-performing teams, and turning complex workflows into reliable client experiences.',
        experience: [
          {
            id: 'exp-gen-1',
            role: 'Operations & Client Success Manager',
            organization: 'Crestline Workplace Services',
            location: 'Austin, TX',
            startDate: '2021-06',
            endDate: '',
            isCurrent: true,
            bullets: [
              'Manage day-to-day service operations for 38 enterprise client accounts totaling $4.2M in annual recurring contracts.',
              'Standardized client onboarding checklists and weekly status reporting, boosting 12-month retention from 84% to 95%.',
              'Hire, onboard, and coach a cross-functional team of 9 account coordinators.',
            ],
          },
          {
            id: 'exp-gen-2',
            role: 'Project Coordinator',
            organization: 'Summit Events & Logistics',
            location: 'Dallas, TX',
            startDate: '2018-08',
            endDate: '2021-05',
            isCurrent: false,
            bullets: [
              'Coordinated vendor contracts, travel schedules, and budgets for 25+ regional conferences per year (200–1,500 attendees).',
              'Negotiated preferred venue agreements saving 14% across annual event spend.',
            ],
          },
        ],
        education: [
          {
            id: 'edu-gen-1',
            degree: 'B.A. in Organizational Communication',
            institution: 'Texas State University',
            location: 'San Marcos, TX',
            startDate: '2014-08',
            endDate: '2018-05',
            isCurrent: false,
            gpaOrHonors: 'Cum Laude',
            details: '',
          },
        ],
        skills: [
          {
            id: 'sk-gen-1',
            category: 'Operations & Management',
            items: ['Process Improvement', 'Vendor Negotiation', 'Budget Tracking', 'Team Coaching', 'Client Retention'],
          },
          {
            id: 'sk-gen-2',
            category: 'Software & Tools',
            items: ['Microsoft Excel', 'Asana', 'Salesforce', 'Google Workspace', 'Slack'],
          },
        ],
        certifications: [
          {
            id: 'cert-gen-1',
            name: 'Certified Associate in Project Management (CAPM)',
            issuer: 'Project Management Institute',
            issueDate: '2022-04',
            expiryDate: '',
            credentialId: '',
          },
        ],
        languages: [
          { id: 'lang-gen-1', language: 'English', proficiency: 'Native / Bilingual' },
          { id: 'lang-gen-2', language: 'Spanish', proficiency: 'Professional Working' },
        ],
      };
  }
}
