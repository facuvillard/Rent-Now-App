import { Box, Button } from '@mui/material';
import { toDateInput } from 'utils/format';

const addDays = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

function label(date: Date, index: number) {
  if (index === 0) return 'Hoy';
  if (index === 1) return 'Mañana';
  return `${date.toLocaleDateString('es-AR', { weekday: 'short' }).replace('.', '')} ${date.getDate()}`;
}

/** Los próximos 14 días a un toque; el resto se elige con el selector. */
export default function DayStrip({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const days = Array.from({ length: 14 }, (_, i) => ({ date: toDateInput(addDays(i)), text: label(addDays(i), i) }));
  const other = !days.some((d) => d.date === value);
  const chip = (selected: boolean) => ({
    flexShrink: 0,
    minHeight: 44,
    bgcolor: selected ? 'primary.main' : 'background.paper',
    borderColor: selected ? 'primary.main' : 'divider',
    '&:hover': { bgcolor: selected ? 'primary.main' : 'action.hover' },
  });

  // La fecha elegida queda a la vista aunque esté al final de la tira.
  const show = (node: HTMLButtonElement | null) => node?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });

  return (
    <Box role="group" aria-label="Elegir día" sx={{ display: 'flex', gap: 1, overflowX: 'auto', py: 2 }}>
      {days.map((d) => (
        <Button key={d.date} ref={d.date === value ? show : undefined} variant="outlined" color="inherit" aria-pressed={d.date === value} onClick={() => onChange(d.date)} sx={chip(d.date === value)}>
          {d.text}
        </Button>
      ))}
      <Box position="relative" flexShrink={0}>
        <Button variant="outlined" color="inherit" tabIndex={-1} sx={chip(other)}>
          {other ? value.split('-').reverse().join('/') : 'Otra fecha'}
        </Button>
        <Box
          component="input"
          type="date"
          aria-label="Otra fecha"
          min={days[0].date}
          value={value}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          onClick={(e) => e.currentTarget.showPicker?.()}
          sx={{ position: 'absolute', inset: 0, width: '100%', opacity: 0 }}
        />
      </Box>
    </Box>
  );
}
