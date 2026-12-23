import type { Slot } from 'api';

/** Agrupa por momento del día. Lo que empieza pasada la medianoche sigue siendo la noche del día elegido. */
export function groupSlots(date: string, slots: Slot[]) {
  const group = (s: Slot) => {
    const hour = new Date(s.startTime).getHours();
    if (s.startTime.slice(0, 10) > date || hour >= 19) return 'Noche';
    return hour < 12 ? 'Mañana' : 'Tarde';
  };
  const sorted = [...slots].sort((a, b) => a.startTime.localeCompare(b.startTime));
  return ['Mañana', 'Tarde', 'Noche']
    .map((name) => ({ name, slots: sorted.filter((s) => group(s) === name) }))
    .filter((g) => g.slots.length);
}
