export function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`campushub_${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`campushub_${key}`, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function exportAllData(): void {
  const payload: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('campushub_')) {
      payload[k] = localStorage.getItem(k) || '';
    }
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `campushub-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function importAllData(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result || '{}')) as Record<string, string>;
        let count = 0;
        Object.entries(obj).forEach(([k, v]) => {
          if (k.startsWith('campushub_') && typeof v === 'string') {
            localStorage.setItem(k, v);
            count++;
          }
        });
        resolve(count);
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
