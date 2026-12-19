export interface EffectiveRuleSnapshot<T> {
  snapshotId: string;
  effectiveFrom: string; // YYYY-MM-DD
  effectiveTo?: string;  // YYYY-MM-DD (inclusive, open-ended if omitted)
  params: T;
}

/**
 * Resolves externalized annual parameter tables by `effectiveFrom`/`effectiveTo`
 * with explicit `pinnedSnapshotId` support for reproducible historical cross-year audits.
 */
export function resolveEffectiveRuleSnapshot<T>(
  snapshots: readonly EffectiveRuleSnapshot<T>[],
  options: { asOfDate: string; pinnedSnapshotId?: string },
): { matched: EffectiveRuleSnapshot<T> | null; reason: string } {
  if (options.pinnedSnapshotId) {
    const pinned = snapshots.find((s) => s.snapshotId === options.pinnedSnapshotId) ?? null;
    return {
      matched: pinned,
      reason: pinned ? 'pinned_snapshot_match' : 'pinned_snapshot_not_found',
    };
  }

  const targetMs = Date.parse(options.asOfDate);
  if (!Number.isFinite(targetMs)) {
    return { matched: null, reason: 'invalid_as_of_date' };
  }

  for (const snap of snapshots) {
    const fromMs = Date.parse(snap.effectiveFrom);
    const toMs = snap.effectiveTo ? Date.parse(snap.effectiveTo) : Infinity;
    if (targetMs >= fromMs && targetMs <= toMs) {
      return { matched: snap, reason: 'effective_range_match' };
    }
  }
  return { matched: null, reason: 'no_snapshot_covering_date' };
}
