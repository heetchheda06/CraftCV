import { describe, expect, it } from 'vitest';
import {
  applyOfflineQuickEdit,
  generateOfflineBulletOptions,
} from '../offlineHelper';

describe('offlineHelper (AI bullet writer offline fallback)', () => {
  it('rewrites plain-word notes into 3 concise, action-verb options without first-person', () => {
    const options = generateOfflineBulletOptions(
      'I looked after patients in the night ward',
      'healthcare',
      'early'
    );

    expect(options).toHaveLength(3);
    for (const opt of options) {
      expect(opt.split(/\s+/).length).toBeLessThanOrEqual(25);
      expect(/\b(I|my|we|our)\b/.test(opt)).toBe(false);
    }
  });

  it('applies shorten, numbers, stronger, and simpler quick edits cleanly', () => {
    const original = 'I utilized various spreadsheets in order to manage weekly store schedules';

    const shorter = applyOfflineQuickEdit(original, 'shorten', 'business');
    expect(shorter.split(/\s+/).length).toBeLessThanOrEqual(16);

    const withNumbers = applyOfflineQuickEdit(
      'Managed weekly store schedules',
      'numbers',
      'business',
      '15 staff members'
    );
    expect(withNumbers).toContain('15 staff members');

    const stronger = applyOfflineQuickEdit('I helped with daily customer calls', 'stronger', 'business');
    expect(stronger.toLowerCase()).not.toContain('helped with');

    const simpler = applyOfflineQuickEdit(
      'Utilized software and collaborated with team',
      'simpler',
      'general'
    );
    expect(simpler.toLowerCase()).toContain('used');
    expect(simpler.toLowerCase()).toContain('worked with');
  });
});
