import { describe, expect, it } from 'vitest';
import { resolveEffectiveRuleSnapshot } from '../src/v2-effective-rules.js';

describe('dsh-warranty-calc v2 effective-date rules and snapshot pinning', () => {
  const snapshots = [
    { snapshotId: 'rules-2025', effectiveFrom: '2025-01-01', effectiveTo: '2025-12-31', params: { months: 24 } },
    { snapshotId: 'rules-2026', effectiveFrom: '2026-01-01', params: { months: 36 } },
  ];

  it('selects matching date range or honors pinnedSnapshotId for historical audits', () => {
    expect(resolveEffectiveRuleSnapshot(snapshots, { asOfDate: '2025-06-15' }).matched?.snapshotId).toBe(
      'rules-2025',
    );
    expect(resolveEffectiveRuleSnapshot(snapshots, { asOfDate: '2026-08-01' }).matched?.snapshotId).toBe(
      'rules-2026',
    );
    expect(
      resolveEffectiveRuleSnapshot(snapshots, { asOfDate: '2026-08-01', pinnedSnapshotId: 'rules-2025' }).matched
        ?.snapshotId,
    ).toBe('rules-2025');
  });
});
