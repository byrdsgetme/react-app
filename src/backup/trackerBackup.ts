import { isTrackerItem, type TrackerItem } from '../domain/tracker'

export const TRACKER_BACKUP_FORMAT = 'do-and-enjoy-backup'
export const TRACKER_BACKUP_VERSION = 1

export interface TrackerBackupV1 {
  format: typeof TRACKER_BACKUP_FORMAT
  version: typeof TRACKER_BACKUP_VERSION
  exportedAt: string
  items: TrackerItem[]
}

export type BackupParseResult =
  | { ok: true; backup: TrackerBackupV1 }
  | { ok: false; error: string }

export function createTrackerBackup(
  items: TrackerItem[],
  exportedAt = new Date().toISOString(),
): TrackerBackupV1 {
  return {
    format: TRACKER_BACKUP_FORMAT,
    version: TRACKER_BACKUP_VERSION,
    exportedAt,
    items,
  }
}

export function serializeTrackerBackup(backup: TrackerBackupV1): string {
  return JSON.stringify(backup, null, 2)
}

export function getTrackerBackupFilename(exportedAt: string): string {
  const date = exportedAt.slice(0, 10)
  return `do-and-enjoy-backup-${date}.json`
}

export function parseTrackerBackup(text: string): BackupParseResult {
  let parsed: unknown

  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'This file does not contain valid JSON.' }
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'This is not a Do & Enjoy backup.' }
  }

  const candidate = parsed as Record<string, unknown>
  if (candidate.format !== TRACKER_BACKUP_FORMAT) {
    return { ok: false, error: 'This is not a Do & Enjoy backup.' }
  }

  if (candidate.version !== TRACKER_BACKUP_VERSION) {
    return { ok: false, error: 'This backup version is not supported.' }
  }

  if (
    typeof candidate.exportedAt !== 'string' ||
    Number.isNaN(Date.parse(candidate.exportedAt)) ||
    !Array.isArray(candidate.items) ||
    !candidate.items.every(isTrackerItem)
  ) {
    return { ok: false, error: 'This backup contains invalid tracker data.' }
  }

  return { ok: true, backup: candidate as unknown as TrackerBackupV1 }
}
