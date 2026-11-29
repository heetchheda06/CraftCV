import { describe, expect, it } from 'vitest';
import { resumeTextToData } from '../resumeTextToData';

describe('resumeTextToData (multi-field resume text parser)', () => {
  it('parses a healthcare (nursing) resume with Work History and Licenses headings', () => {
    const sample = `
Elena Morales, BSN, RN
Registered Nurse — Emergency Care
elena.morales@example.com | (555) 384-9201 | Denver, CO | linkedin.com/in/elenamoralesrn

Professional Summary
Compassionate Registered Nurse with 6 years of hospital experience.

Work History
Charge Nurse | Pineview Regional Hospital | Apr 2022 - Present
• Coordinated care for 16 acute patients per shift.
• Cut average triage wait time by 19%.

Academic Background
Bachelor of Science in Nursing (BSN) - University of Colorado (2015 - 2019)

Skills
Patient Triage, IV Therapy, Epic EHR, Medication Safety

Licenses & Certifications
Registered Nurse License (RN) - Colorado Board of Nursing - 2019
BLS Certification - American Heart Association - 2024
`;

    const res = resumeTextToData(sample);
    expect(res.personalInfo?.fullName).toBe('Elena Morales, BSN, RN');
    expect(res.personalInfo?.email).toBe('elena.morales@example.com');
    expect(res.personalInfo?.location).toBe('Denver, CO');
    expect(res.personalInfo?.linkedin).toContain('linkedin.com/in/elenamoralesrn');
    expect(res.summary).toContain('6 years of hospital experience');
    expect(res.experience?.length).toBe(1);
    expect(res.experience?.[0].role).toBe('Charge Nurse');
    expect(res.experience?.[0].isCurrent).toBe(true);
    expect(res.experience?.[0].bullets).toHaveLength(2);
    expect(res.education?.[0].degree).toContain('Bachelor of Science in Nursing');
    expect(res.skills?.[0].items).toContain('Epic EHR');
    expect(res.certifications?.length).toBe(2);
  });

  it('parses a teaching resume with Employment and Qualifications headings', () => {
    const sample = `
Samuel Okafor
High School Science Teacher
samuel.okafor@example.com | (555) 472-1934 | Columbus, OH

Objective
Dedicated educator focused on hands-on science labs.

Employment
Science Teacher - Oakridge High School
Aug 2021 - Present
- Taught 5 daily biology classes for 135 students.
- Raised exam pass rates from 74% to 89%.

Qualifications
Master of Education (M.Ed.) - Ohio State University (2018)

Core Competencies
Lesson Planning, Classroom Management, Google Classroom
`;

    const res = resumeTextToData(sample);
    expect(res.personalInfo?.fullName).toBe('Samuel Okafor');
    expect(res.summary).toContain('hands-on science labs');
    expect(res.experience?.[0].role).toBe('Science Teacher');
    expect(res.experience?.[0].organization).toBe('Oakridge High School');
    expect(res.education?.[0].degree).toContain('Master of Education');
    expect(res.skills?.[0].items).toContain('Lesson Planning');
  });

  it('parses a skilled trades resume', () => {
    const sample = `
Carlos Mendez
Licensed Commercial Electrician
carlos.mendez@example.com | (555) 749-2013 | Phoenix, AZ

Experience
Lead Electrician | Sunbelt Electrical Services | 2021 - Present
• Installed 480V panels across 16 commercial buildings.

Education & Training
Electrical Apprenticeship - Arizona JATC (2013 - 2017)

Skills
Panel Wiring, Conduit Bending, Blueprint Reading, NEC Code

Languages
English (Native), Spanish (Fluent)
`;

    const res = resumeTextToData(sample);
    expect(res.personalInfo?.fullName).toBe('Carlos Mendez');
    expect(res.experience?.[0].organization).toBe('Sunbelt Electrical Services');
    expect(res.education?.[0].degree).toContain('Electrical Apprenticeship');
    expect(res.skills?.[0].items).toContain('Conduit Bending');
    expect(res.languages).toHaveLength(2);
    expect(res.languages?.[1].proficiency).toBe('Fluent');
  });

  it('parses a software/IT resume with Projects and GitHub', () => {
    const sample = `
Nadia Patel
Web Developer
nadia.patel@example.com | Austin, TX | github.com/nadiapatel

Summary
Web developer building fast customer portals.

Professional Experience
Software Developer | Northstar Cloud Tools | Mar 2023 - Present
* Built a billing portal used by 18,000 accounts.

Projects
CraftCV: Open resume builder for all careers

Skills
TypeScript, React, SQL, Tailwind CSS
`;

    const res = resumeTextToData(sample);
    expect(res.personalInfo?.github).toContain('github.com/nadiapatel');
    expect(res.projects?.[0].title).toBe('CraftCV');
    expect(res.skills?.[0].items).toContain('TypeScript');
  });
});
