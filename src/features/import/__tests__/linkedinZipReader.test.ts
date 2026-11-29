import { describe, expect, it } from 'vitest';
import { parseCsvRecords, parseLinkedInCsvMap } from '../linkedinZipReader';

describe('linkedinZipReader (CSV parsing & LinkedIn data mapping)', () => {
  it('parses RFC-4180 CSV rows with quoted commas', () => {
    const csv = `First Name,Last Name,Headline,Geo Location
Claire,Thornton,"Operations, Finance & Strategy Manager","Chicago, IL"`;

    const rows = parseCsvRecords(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0]['First Name']).toBe('Claire');
    expect(rows[0]['Headline']).toBe('Operations, Finance & Strategy Manager');
    expect(rows[0]['Geo Location']).toBe('Chicago, IL');
  });

  it('maps LinkedIn CSV files into structured ResumeData', () => {
    const files: Record<string, string> = {
      'Profile.csv': `First Name,Last Name,Headline,Summary,Geo Location,Websites
Elena,Morales,Registered Nurse,6 years of ICU care,"Denver, CO",elenacare.org`,
      'Positions.csv': `Company Name,Title,Description,Location,Started On,Finished On
Pineview Hospital,Charge Nurse,"Led 14-bed unit\nTrained 8 nurses","Denver, CO",Apr 2022,`,
      'Education.csv': `School Name,Degree Name,Start Date,End Date,Activities,Notes
University of Colorado,BSN,2015,2019,Cum Laude,Clinical rotations`,
      'Skills.csv': `Name
Patient Triage
Epic EHR
Medication Safety`,
      'Certifications.csv': `Name,Authority,License Number,Started On,Finished On
RN License,Colorado Board,RN-884120,2019,2027`,
      'Languages.csv': `Name,Proficiency
English,Native or bilingual proficiency
Spanish,Full professional proficiency`,
      'Projects.csv': `Title,Description,Url,Started On,Finished On
Triage Checklist,Cut intake wait time,,2023,2024`,
    };

    const result = parseLinkedInCsvMap(files);
    expect(result.personalInfo?.fullName).toBe('Elena Morales');
    expect(result.personalInfo?.location).toBe('Denver, CO');
    expect(result.summary).toBe('6 years of ICU care');
    expect(result.experience).toHaveLength(1);
    expect(result.experience?.[0].isCurrent).toBe(true);
    expect(result.experience?.[0].bullets).toEqual(['Led 14-bed unit', 'Trained 8 nurses']);
    expect(result.education?.[0].degree).toBe('BSN');
    expect(result.skills?.[0].items).toEqual(['Patient Triage', 'Epic EHR', 'Medication Safety']);
    expect(result.certifications?.[0].credentialId).toBe('RN-884120');
    expect(result.languages?.[1].proficiency).toBe('Fluent');
    expect(result.projects?.[0].title).toBe('Triage Checklist');
  });
});
