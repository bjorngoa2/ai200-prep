const KEY = 'ai200-prep:labs:v1';
type LabStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function loadLabProgress(storage: LabStorage = localStorage): string[] {
  try {
    const saved: unknown = JSON.parse(storage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? [...new Set(saved.filter((id): id is string => typeof id === 'string'))] : [];
  } catch {
    return [];
  }
}

export function saveLabProgress(completed: readonly string[], storage: LabStorage = localStorage): boolean {
  try {
    storage.setItem(KEY, JSON.stringify([...new Set(completed)]));
    return true;
  } catch {
    return false;
  }
}
