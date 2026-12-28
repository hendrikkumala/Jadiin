export const hitungKata = (t) => String(t ?? '').trim().split(/\s+/).filter(Boolean).length;
