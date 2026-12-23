import { Box, Button } from '@mui/material';
import { toDateInput } from 'utils/format';

const addDays = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const dayName = (date: Date, index: number) =>
  ['Hoy', 'Mañana'][index] ?? date.toLocaleDateString('es-AR', { weekday: 'short' }).replace('.', '');

/** Los próximos 14 días a un toque; el resto se elige con el selector. */
export default function DayStrip({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const days = Array.from({ length: 14 }, (_, i) => ({ date: toDateInput(addDays(i)), name: dayName(addDays(i), i), number: addDays(i).getDate() }));
  const other = !days.some((d) => d.date === value);
  const [, month, day] = value.split('-');
  const tile = (selected: boolean) => ({
    flexShrink: 0,
    flexDirection: 'column',
    minWidth: 64,
    px: 1,
    py: 0.75,
    lineHeight: 1.25,
    textTransform: 'capitalize',
    ...(selected && { bgcolor: 'secondary.main', borderColor: 'secondary.main', '&:hover': { bgcolor: 'secondary.main' } }),
  });
  const content = (top: string, bottom: string | number) => (
    <>
      <Box component="span" sx={{ fontSize: '0.8125rem', fontWeight: 500 }}>{top}</Box>{' '}
      <Box component="span" sx={{ fontSize: '1.125rem', fontWeight: 700 }}>{bottom}</Box>
    </>
  );

  // La fecha elegida queda a la vista aunque esté al final de la tira.
  const show = (node: HTMLButtonElement | null) => node?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });

  return (
    <Box role="group" aria-label="Elegir día" sx={{ display: 'flex', gap: 1, overflowX: 'auto', mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 }, py: 2, scrollPaddingInline: 16, scrollbarWidth: 'none' }}>
      {days.map((d) => (
        <Button key={d.date} ref={d.date === value ? show : undefined} variant="outlined" aria-pressed={d.date === value} onClick={() => onChange(d.date)} sx={tile(d.date === value)}>
          {content(d.name, d.number)}
        </Button>
      ))}
      <Box sx={{ position: 'relative', flexShrink: 0 }}>
        <Button variant="outlined" tabIndex={-1} sx={{ ...tile(other), minWidth: 88, height: '100%', textTransform: 'none' }}>
          {content('Otra fecha', other ? `${day}/${month}` : '…')}
        </Button>
        <Box
          component="input"
          type="date"
          aria-label="Otra fecha"
          min={days[0].date}
          value={value}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          onClick={(e) => e.currentTarget.showPicker?.()}
          sx={{ position: 'absolute', inset: 0, width: '100%', opacity: 0, cursor: 'pointer' }}
        />
      </Box>
    </Box>
  );
}
