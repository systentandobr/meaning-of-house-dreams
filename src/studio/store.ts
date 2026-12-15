import { useSyncExternalStore } from 'react';
import type { Sketch } from './model';
export const folderKey = (a: Sketch) => 'casa:engenharia:v1:' + a.id + ':' + a.scenario;
const key = 'casa:maquetes:v1';
type Data = { active: string; projects: Sketch[] };
let prev: string | null | undefined;
let data: Data = { active: '', projects: [] };
function read() {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== prev) {
      const decoded = JSON.parse(raw || 'null');
      data = Array.isArray(decoded?.projects) ? decoded : { active: '', projects: [] };
      prev = raw;
    }
  } catch {
    /* Continue in memory when storage is unavailable. */
  }
  return data;
}
function subscribe(cb: () => void) {
  window.addEventListener('storage', cb);
  window.addEventListener('atelier', cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener('atelier', cb);
  };
}
export function useSketches() {
  const { projects, active } = useSyncExternalStore(subscribe, read);
  return { projects, current: projects.find((p) => p.id === active) };
}
export function selectSketch(id: string, item?: Sketch) {
  const { projects } = read();
  const next = { active: id, projects: item ? [item, ...projects.filter((a) => a.id !== id)] : projects };
  localStorage.setItem(key, JSON.stringify(next));
  window.dispatchEvent(new Event('atelier'));
}
export function saveSketch(item: Sketch) {
  const next = { ...item, id: item.id || 'local-' + crypto.randomUUID() };
  selectSketch(next.id, next);
  return next;
}
